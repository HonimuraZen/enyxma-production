import os
import uuid
from datetime import datetime, timezone

import requests
from fastapi import APIRouter, Depends, File, HTTPException, UploadFile
from starlette.concurrency import run_in_threadpool

from database import db
from models import FanMessage, NewsItem, Product, SiteSettings, Talent, Track
from roles import ROLES, ENV, IN_ENV, current_member, require_role
from storage import MIME_TYPES, put_object

admin_router = APIRouter(prefix="/api")
MAX_BYTES = 10 * 1024 * 1024

SOCIAL_FIELDS = {"youtube", "twitter", "tiktok", "instagram", "discord", "email"}


def _whitelist(payload: dict, model_cls):
    fields = set(model_cls.model_fields.keys())
    return {k: v for k, v in payload.items() if k in fields and k != "id"}


def _collection_crud(coll_name: str, model_cls):
    async def create(payload: dict, member: dict = Depends(require_role("admin"))):
        doc = model_cls(**_whitelist(payload, model_cls)).to_mongo()
        await db[coll_name].insert_one(doc)
        return model_cls.from_mongo(doc)

    async def update(item_id: str, payload: dict, member: dict = Depends(require_role("admin"))):
        updates = _whitelist(payload, model_cls)
        updates["id"] = item_id
        doc = await db[coll_name].find_one_and_update(
            {"id": item_id}, {"$set": updates}, return_document=True)
        if not doc:
            raise HTTPException(404, "Not found")
        return model_cls.from_mongo(doc)

    async def delete(item_id: str, member: dict = Depends(require_role("admin"))):
        res = await db[coll_name].delete_one({"id": item_id})
        if res.deleted_count == 0:
            raise HTTPException(404, "Not found")
        return {"ok": True}

    return create, update, delete


for resource, coll, cls in [("talents", "talents", Talent), ("news", "news", NewsItem),
                            ("products", "products", Product), ("tracks", "tracks", Track)]:
    c, u, d = _collection_crud(coll, cls)
    admin_router.post(f"/{resource}")(c)
    admin_router.patch(f"/{resource}/{{item_id}}")(u)
    admin_router.delete(f"/{resource}/{{item_id}}")(d)


@admin_router.patch("/settings")
async def update_settings(payload: dict, member: dict = Depends(require_role("admin"))):
    allowed = _whitelist(payload, SiteSettings)
    if "socials" in payload and isinstance(payload["socials"], dict):
        allowed["socials"] = {k: v for k, v in payload["socials"].items() if k in SOCIAL_FIELDS}
    allowed["updated_at"] = datetime.now(timezone.utc).isoformat()
    doc = await db.site_settings.find_one_and_update(
        {}, {"$set": allowed}, return_document=True)
    if not doc:
        raise HTTPException(404, "Settings not found")
    return SiteSettings.from_mongo(doc)


@admin_router.get("/audition-apps")
async def list_apps(status: str = "", member: dict = Depends(require_role("admin"))):
    q = {"status": status} if status else {}
    docs = await db.audition_apps.find(q, {"_id": 0}).sort("created_at", -1).to_list(500)
    return docs


@admin_router.patch("/audition-apps/{item_id}")
async def update_app(item_id: str, payload: dict, member: dict = Depends(require_role("admin"))):
    status = payload.get("status", "")
    if status not in {"pending", "reviewed", "accepted", "rejected"}:
        raise HTTPException(400, "Invalid status")
    res = await db.audition_apps.update_one({"id": item_id}, {"$set": {"status": status}})
    if res.matched_count == 0:
        raise HTTPException(404, "Not found")
    return {"ok": True}


@admin_router.get("/fan-messages")
async def all_fan_messages(member: dict = Depends(require_role("admin"))):
    return await db.fan_messages.find({}, {"_id": 0}).sort("created_at", -1).to_list(500)


@admin_router.patch("/fan-messages/{item_id}")
async def moderate_message(item_id: str, payload: dict, member: dict = Depends(require_role("admin"))):
    hidden = bool(payload.get("hidden", False))
    res = await db.fan_messages.update_one({"id": item_id}, {"$set": {"hidden": hidden}})
    if res.matched_count == 0:
        raise HTTPException(404, "Not found")
    return {"ok": True}


@admin_router.delete("/fan-messages/{item_id}")
async def delete_message(item_id: str, member: dict = Depends(require_role("admin"))):
    res = await db.fan_messages.delete_one({"id": item_id})
    if res.deleted_count == 0:
        raise HTTPException(404, "Not found")
    return {"ok": True}


@admin_router.post("/upload")
async def upload(file: UploadFile = File(...), member: dict = Depends(require_role("admin"))):
    data = await file.read()
    if len(data) > MAX_BYTES:
        raise HTTPException(413, "File terlalu besar (maks 10MB)")
    ext = file.filename.rsplit(".", 1)[-1].lower() if "." in (file.filename or "") else ""
    ext = ext if ext in MIME_TYPES else "bin"
    content_type = file.content_type or MIME_TYPES.get(ext, "application/octet-stream")
    path = f"vtuber-agency/uploads/{member['user_id'][:20]}/{uuid.uuid4()}.{ext}"
    try:
        result = await run_in_threadpool(put_object, path, data, content_type)
    except HTTPException:
        raise
    except Exception as exc:
        code = getattr(exc, "response", None)
        status = getattr(code, "status_code", 502) if code is not None else 502
        if status in (402, 403, 439):
            raise HTTPException(status, "Layanan penyimpanan sedang tidak tersedia")
        if status == 503:
            raise HTTPException(503, "Penyimpanan sibuk, coba lagi")
        raise HTTPException(502, "Upload gagal, coba lagi")
    record = {"id": str(uuid.uuid4()), "owner_id": member["user_id"], "storage_path": result["path"],
              "original_filename": file.filename, "content_type": content_type,
              "size": result.get("size", len(data)), "is_deleted": False,
              "created_at": datetime.now(timezone.utc).isoformat()}
    await db.files.insert_one(record.copy())
    return record


@admin_router.get("/users")
async def list_users(member: dict = Depends(require_role("admin"))):
    r = requests.get("https://api.clerk.com/v1/users?limit=100", timeout=10,
                     headers={"Authorization": f"Bearer {os.environ['CLERK_SECRET_KEY']}",
                              "User-Agent": "emergent-app"})
    r.raise_for_status()
    clerk_users = {u["id"]: u for u in r.json()}
    docs = await db.users.find(dict(IN_ENV), {"_id": 0}).to_list(500)
    out = []
    for d in docs:
        cu = clerk_users.get(d.get("user_id"), {})
        email = next((e["email_address"] for e in cu.get("email_addresses", [])
                      if (e.get("verification") or {}).get("status") == "verified"), "")
        out.append({"user_id": d.get("user_id"), "role": d.get("role"), "name": cu.get("first_name") or cu.get("username") or "",
                    "email": email, "created_at": d.get("created_at", ""), "env": d.get("env", ENV)})
    return out


@admin_router.patch("/users/{user_id}/role")
async def set_user_role(user_id: str, payload: dict, member: dict = Depends(require_role("admin"))):
    role = payload.get("role", "")
    if role not in ROLES:
        raise HTTPException(400, "Invalid role")
    if member["user_id"] == user_id:
        others = await db.users.count_documents({"user_id": {"$ne": user_id}, "role": "admin", **IN_ENV})
        if role != "admin" and others == 0:
            raise HTTPException(400, "Minimal harus ada satu admin")
    await db.users.update_one({"user_id": user_id}, {"$set": {"role": role, "env": ENV}}, upsert=True)
    return {"ok": True}
