import asyncio
import logging
import os
import re
from contextlib import suppress
from pathlib import Path

from fastapi import FastAPI, APIRouter, Depends, HTTPException, Query, Response
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from starlette.concurrency import run_in_threadpool
from pymongo import ASCENDING, DESCENDING, IndexModel

from database import client, db
from clerk_auth import clerk_router
from roles import current_member, require_role
from models import (AuditionApp, FanMessage, NewsItem, Product, SiteSettings, Talent, Track)
from seed import seed_database
from storage import MIME_TYPES, get_object
from admin_routes import admin_router

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / ".env")

INDEXES: dict[str, list[IndexModel]] = {
    "talents": [IndexModel([("order", ASCENDING)], name="order_asc")],
    "news": [IndexModel([("date", DESCENDING)], name="date_desc")],
    "fan_messages": [IndexModel([("created_at", DESCENDING)], name="fan_created_desc")],
}


async def ensure_indexes() -> None:
    for collection, models in INDEXES.items():
        for model in models:
            try:
                await db[collection].create_indexes([model])
            except Exception as exc:
                import logging
                logging.getLogger(__name__).error("ensure_indexes(%s): %s", collection, exc)


app = FastAPI()
api_router = APIRouter(prefix="/api")
app.include_router(admin_router)
app.include_router(clerk_router)

EMAIL_RE = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")


def clean(doc):
    doc.pop("_id", None)
    return doc


# ---------- Public: settings ----------
@api_router.get("/settings", response_model=SiteSettings)
async def get_settings():
    doc = await db.site_settings.find_one({})
    if not doc:
        await seed_database()
        doc = await db.site_settings.find_one({})
    return SiteSettings.from_mongo(doc)


# ---------- Public: talents ----------
@api_router.get("/talents")
async def list_talents(generation: str = ""):
    q = {"active": True}
    if generation:
        q["generation"] = generation
    docs = await db.talents.find(q, {"_id": 0}).sort([("order", ASCENDING), ("debut", ASCENDING)]).to_list(100)
    return docs


@api_router.get("/talents/{talent_id}")
async def get_talent(talent_id: str):
    doc = await db.talents.find_one({"id": talent_id, "active": True}, {"_id": 0})
    if not doc:
        raise HTTPException(404, "Talenta tidak ditemukan")
    return doc


# ---------- Public: news ----------
@api_router.get("/news")
async def list_news(category: str = ""):
    q = {}
    if category:
        q["category"] = category
    docs = await db.news.find(q, {"_id": 0}).sort([("featured", DESCENDING), ("date", DESCENDING)]).to_list(200)
    return docs


@api_router.get("/news/{news_id}")
async def get_news(news_id: str):
    doc = await db.news.find_one({"id": news_id}, {"_id": 0})
    if not doc:
        raise HTTPException(404, "Berita tidak ditemukan")
    return doc


# ---------- Public: products & tracks ----------
@api_router.get("/products")
async def list_products(category: str = ""):
    q = {}
    if category:
        q["category"] = category
    return await db.products.find(q, {"_id": 0}).sort("name", ASCENDING).to_list(200)


@api_router.get("/tracks")
async def list_tracks():
    return await db.tracks.find({}, {"_id": 0}).sort("release_date", DESCENDING).to_list(200)


# ---------- Public: fan wall ----------
@api_router.get("/fan-messages")
async def list_fan_messages(limit: int = Query(30, ge=1, le=100)):
    docs = await db.fan_messages.find({"hidden": {"$ne": True}}, {"_id": 0}) \
        .sort([("created_at", DESCENDING)]).to_list(limit)
    return docs


@api_router.post("/fan-messages")
async def post_fan_message(payload: dict):
    name = str(payload.get("name", "")).strip()[:40]
    message = str(payload.get("message", "")).strip()[:300]
    if len(name) < 2 or len(message) < 3:
        raise HTTPException(400, "Nama minimal 2 karakter dan pesan minimal 3 karakter")
    talent_id = str(payload.get("talent_id", ""))[:60]
    talent_name = ""
    if talent_id:
        t = await db.talents.find_one({"id": talent_id}, {"_id": 0, "name": 1})
        talent_name = (t or {}).get("name", "")
    doc = FanMessage(name=name, message=message, talent_id=talent_id, talent_name=talent_name).to_mongo()
    await db.fan_messages.insert_one(doc)
    return clean(doc)


@api_router.post("/fan-messages/{item_id}/like")
async def like_fan_message(item_id: str):
    doc = await db.fan_messages.find_one_and_update(
        {"id": item_id, "hidden": {"$ne": True}}, {"$inc": {"likes": 1}}, return_document=True)
    if not doc:
        raise HTTPException(404, "Pesan tidak ditemukan")
    return {"id": item_id, "likes": doc.get("likes", 0)}


# ---------- Public: audition ----------
@api_router.post("/audition/apply")
async def audition_apply(payload: dict):
    try:
        app_doc = AuditionApp(
            nickname=str(payload.get("nickname", "")).strip(),
            email=str(payload.get("email", "")).strip(),
            age=int(payload.get("age", 0)),
            talents=[str(t)[:40] for t in (payload.get("talents") or [])][:10],
            portfolio_url=str(payload.get("portfolio_url", "")).strip()[:500],
            voice_url=str(payload.get("voice_url", "")).strip()[:500],
            motivation=str(payload.get("motivation", "")).strip()[:2000],
        )
    except (ValueError, TypeError):
        raise HTTPException(400, "Data tidak valid")
    if len(app_doc.nickname) < 2:
        raise HTTPException(400, "Nama panggangan minimal 2 karakter")
    if not EMAIL_RE.match(app_doc.email):
        raise HTTPException(400, "Email tidak valid")
    if app_doc.age < 18 or app_doc.age > 99:
        raise HTTPException(400, "Usia minimal 18 tahun")
    if not app_doc.talents:
        raise HTTPException(400, "Pilih minimal satu bidang bakat")
    if len(app_doc.motivation) < 20:
        raise HTTPException(400, "Ceritakan motivasimu minimal 20 karakter")
    doc = app_doc.to_mongo()
    await db.audition_apps.insert_one(doc)
    return {"ok": True, "id": doc["id"]}


# ---------- Public: file download (site images served by the backend) ----------
@api_router.get("/files/{path:path}")
async def download(path: str):
    if not path.startswith("vtuber-agency/"):
        raise HTTPException(404, "File not found")
    try:
        data, content_type = await run_in_threadpool(get_object, path)
    except Exception:
        raise HTTPException(404, "File not found")
    return Response(content=data, media_type=content_type)


# ---------- Me ----------
@api_router.get("/me")
async def me(member: dict = Depends(current_member)):
    return {"user_id": member["user_id"], "role": member["role"], "env": member["env"]}


@api_router.get("/")
async def root():
    return {"message": "VALKYRIE.ID API is live"}


app.include_router(api_router)
app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get("CORS_ORIGINS", "*").split(","),
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(level=logging.INFO, format="%(asctime)s - %(name)s - %(levelname)s - %(message)s")
logger = logging.getLogger(__name__)


@app.on_event("startup")
async def startup():
    app.state.index_task = asyncio.create_task(ensure_indexes())
    asyncio.create_task(seed_database())


@app.on_event("shutdown")
async def shutdown_db_client():
    app.state.index_task.cancel()
    with suppress(asyncio.CancelledError):
        await app.state.index_task
    client.close()
