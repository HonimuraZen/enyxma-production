import uuid
from datetime import datetime, timezone
from typing import Annotated, List, Optional

from pydantic import BaseModel, ConfigDict, EmailStr, Field, BeforeValidator

PyObjectId = Annotated[str, BeforeValidator(lambda v: str(v))]
now_iso = lambda: datetime.now(timezone.utc).isoformat()


class BaseDocument(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))

    @classmethod
    def from_mongo(cls, doc):
        if not doc:
            return None
        data = dict(doc)
        data.pop("_id", None)
        return cls(**data)

    def to_mongo(self):
        return self.model_dump(exclude_none=True)


class Socials(BaseModel):
    youtube: str = ""
    twitter: str = ""
    tiktok: str = ""
    instagram: str = ""
    discord: str = ""
    email: str = ""


class Stat(BaseModel):
    label: str = ""
    value: str = ""


class SiteSettings(BaseDocument):
    agency_name: str = "VALKYRIE.ID"
    jp_name: str = "ヴァルキリー・アイディー プロダクション"
    tagline: str = "Membawa Dimensi Maya Menembus Cakrawala Nyata."
    sub_tagline: str = "Agensi VTuber Virtual Idol Generasi Baru Indonesia x Jepang dengan estetika cyber noir berkelas dunia."
    logo_url: str = ""
    hero_bg_url: str = ""
    hero_kicker: str = "VIRTUAL TALENT AGENCY — INDONESIA × JAPAN"
    hero_title_lines: List[str] = []
    hero_sub: str = ""
    primary_color: str = "#00F0FF"
    secondary_color: str = "#FF1744"
    marquee_text: str = ""
    about_title: str = "Tentang Agensi"
    about_text: str = ""
    audition_open: bool = True
    audition_batch: str = ""
    audition_note: str = ""
    socials: Socials = Socials()
    stats: List[Stat] = []
    footer_note: str = ""
    updated_at: str = Field(default_factory=now_iso)


class Talent(BaseDocument):
    name: str
    jp_name: str = ""
    title: str = ""
    generation: str = "GENESIS: 01"
    theme_color: str = "#00F0FF"
    avatar_url: str = ""
    bio: str = ""
    subscribers: str = ""
    debut: str = ""
    signature_track: str = ""
    youtube_url: str = ""
    twitter_url: str = ""
    tiktok_url: str = ""
    hashtags: List[str] = []
    schedule: List[str] = []
    voice_sample_url: str = ""
    featured: bool = True
    order: int = 99
    active: bool = True


class NewsItem(BaseDocument):
    title: str
    category: str = "Pengumuman"
    excerpt: str = ""
    body: str = ""
    image_url: str = ""
    date: str = Field(default_factory=lambda: datetime.now(timezone.utc).strftime("%Y-%m-%d"))
    read_time: str = "2 menit"
    featured: bool = False


class Product(BaseDocument):
    name: str
    jp_name: str = ""
    price: int = 0
    category: str = "Goods"
    badge: str = ""
    image_url: str = ""
    description: str = ""
    stock: int = 99
    sizes: List[str] = []
    featured: bool = True


class Track(BaseDocument):
    title: str
    artist: str = "VALKYRIE.ID"
    release_date: str = ""
    ttype: str = "Single"
    youtube_url: str = ""
    spotify_url: str = ""
    apple_url: str = ""
    cover_url: str = ""
    duration: str = "3:30"


class AuditionApp(BaseDocument):
    nickname: str
    email: EmailStr
    age: int = 18
    talents: List[str] = []
    portfolio_url: str = ""
    voice_url: str = ""
    motivation: str = ""
    status: str = "pending"
    created_at: str = Field(default_factory=now_iso)


class FanMessage(BaseDocument):
    name: str
    message: str
    talent_id: str = ""
    talent_name: str = ""
    likes: int = 0
    hidden: bool = False
    created_at: str = Field(default_factory=now_iso)
