from pymongo.errors import DuplicateKeyError

from database import db
from models import SiteSettings, Talent, NewsItem, Product, Track

IMG = {
    "hero": "https://images.unsplash.com/photo-1536901766856-5d45744cd180?crop=entropy&cs=srgb&fm=jpg&q=85",
    "alley": "https://images.pexels.com/photos/31002100/pexels-photo-31002100.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
    "fanart": "https://images.unsplash.com/photo-1777730039560-fcf332c7f756?crop=entropy&cs=srgb&fm=jpg&q=85",
    "kiyomi": "https://images.pexels.com/photos/18076558/pexels-photo-18076558.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
    "moriko": "https://images.unsplash.com/photo-1677143016687-8dbb7e71db08?crop=entropy&cs=srgb&fm=jpg&q=85",
    "rei": "https://images.unsplash.com/photo-1574388628724-c8319d449336?crop=entropy&cs=srgb&fm=jpg&q=85",
    "astraea": "https://images.pexels.com/photos/8108305/pexels-photo-8108305.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
    "sora": "https://images.unsplash.com/photo-1587930734782-4fe289d9ea8f?crop=entropy&cs=srgb&fm=jpg&q=85",
    "vinyl": "https://images.unsplash.com/photo-1556856425-366d6618905d?crop=entropy&cs=srgb&fm=jpg&q=85",
}

TALENTS = [
    dict(name="Kiyomi Chrono", jp_name="清見クロノ", title="Time Rift Hacker & Lead Vocalist",
         generation="GENESIS: 01", theme_color="#00F0FF", avatar_url=IMG["kiyomi"],
         bio="Hacker penjelajah garis waktu masa depan yang terdampar di Jakarta cyber era 2099. Dikenal dengan vokal berdaya ledak tinggi dan gameplay FPS kelas predator.",
         subscribers="845K", debut="2024.03.15", signature_track="Chrono Resonance",
         hashtags=["#KiyoLive", "#ChronoResonance", "#KiyomiArt"],
         schedule=["Senin 20:00 WIB — FPS Game Night", "Kamis 21:00 WIB — Zatsudan + Request Vocal", "Sabtu 19:00 WIB — Kolaborasi / Variety"],
         order=1, featured=True),
    dict(name="Moriko Scarlet", jp_name="森子スカーレット", title="Crimson Kitsune Shrine Priestess",
         generation="GENESIS: 01", theme_color="#FF1744", avatar_url=IMG["moriko"],
         bio="Rubah penjaga kuil shinto neon Shinjuku yang gemar ASMR, horror gaming, dan cover lagu rock tradisional Jepang.",
         subscribers="620K", debut="2024.03.20", signature_track="Ayakashi Dance",
         hashtags=["#MoriArt", "#AyakashiDance", "#KitsuneNight"],
         schedule=["Selasa 21:00 WIB — Horror Gaming", "Jumat 22:00 WIB — ASMR Late Night", "Minggu 20:00 WIB — Cover Rock Jepang"],
         order=2, featured=True),
    dict(name="Rei Vespera", jp_name="零・ヴェスペラ", title="Abyssal Android Operatic Diva",
         generation="GENESIS: 01", theme_color="#A855F7", avatar_url=IMG["rei"],
         bio="Android purwarupa militer yang menemukan jiwa melalui nada piano dan melodi melankolis. Spesialis talkshow larut malam dan piano zatsudan.",
         subscribers="512K", debut="2024.04.01", signature_track="Sub-Zero Lullaby",
         hashtags=["#ReiNight", "#VesperaPiano", "#AbyssalTalk"],
         schedule=["Rabu 22:00 WIB — Piano Zatsudan", "Minggu 23:00 WIB — Midnight Talkshow"],
         order=3, featured=True),
    dict(name="Astraea Nova", jp_name="アストレア・ノヴァ", title="Stellar Navigator & EDM Producer",
         generation="NEO: 02", theme_color="#FFB300", avatar_url=IMG["astraea"],
         bio="Gadis kosmik energik pencipta ketukan synthesizer cepat. Raja live karaoke maraton 12 jam dengan stamina tanpa batas.",
         subscribers="410K", debut="2024.10.12", signature_track="Galactic Overdrive",
         hashtags=["#NovaBeat", "#AstroKaraoke", "#GalacticOverdrive"],
         schedule=["Rabu 20:00 WIB — Producer Stream", "Sabtu 14:00 WIB — Karaoke Maraton"],
         order=4, featured=True),
    dict(name="Sora Kagehiko", jp_name="空 影彦", title="Cyber Ninja Detective",
         generation="NEO: 02", theme_color="#00E676", avatar_url=IMG["sora"],
         bio="Detektif bayangan yang membongkar konspirasi korporat mega di internet. Ahli game strategi, teka-teki, dan kolaborasi heboh.",
         subscribers="385K", debut="2024.11.01", signature_track="Shadow Daggers",
         hashtags=["#SoraCase", "#ShadowDaggers", "#KageSolve"],
         schedule=["Senin 21:00 WIB — Strategi & Puzzle", "Jumat 20:00 WIB — Kolaborasi Heboh"],
         order=5, featured=True),
]

NEWS = [
    dict(title="GENESIS: 01 Resmi Debut — Era Baru Virtual Idol Indonesia Dimulai",
         category="Debut", excerpt="Tiga talenta pertama VALKYRIE.ID — Kiyomi Chrono, Moriko Scarlet, dan Rei Vespera — resmi meluncur dengan debut showcase bertema Eclipse Dimension.",
         body="Setelah berbulan-bulan persiapan rahasia, generasi pertama VALKYRIE.ID akhirnya memulai aktivitasnya.\n\nShowcase debut 'Eclipse Dimension' ditonton lebih dari 250.000 penonton secara langsung dan menampilkan single orisinal pertama dari masing-masing talenta.\n\nKetiga talenta kini telah memulai jadwal streaming mingguan rutin di kanal YouTube masing-masing. Jangan lewatkan momen pertama perjalanan mereka menembus cakrawala nyata.",
         image_url=IMG["hero"], date="2024-03-15", read_time="3 menit", featured=True),
    dict(title="Single Kolaborasi 'DIMENSION BREAKER' Rilis di Semua Platform",
         category="Musik", excerpt="Lima talenta VALKYRIE.ID bersatu dalam single ansambel pertama yang menggabungkan cyber rock dan EDM Jepang.",
         body="Single ansambel pertama 'DIMENSION BREAKER' kini tersedia di Spotify, Apple Music, dan YouTube Music.\n\nMV resminya dianimasikan dengan gaya cyber noir khas Neo-Shinjuku dan telah ditonton lebih dari 5 juta kali dalam seminggu pertama.\n\nTerima kasih atas dukungan luar biasa dari seluruh penggemar — ini baru awal dari diskografi kami.",
         image_url=IMG["vinyl"], date="2024-08-30", read_time="2 menit", featured=False),
    dict(title="Audisi Batch 03 'THE ECHO OF STARS' Resmi Dibuka",
         category="Audisi", excerpt="Kami mencari bintang virtual berikutnya! Persyaratan lengkap, jalur pendaftaran, dan tenggat waktu dapat dilihat di halaman Audisi.",
         body="VALKYRIE.ID membuka audisi VTuber Batch 03 dengan tema 'THE ECHO OF STARS'.\n\nKami mencari talenta dengan bakat vokal, gaming, atau komedi yang siap streaming minimal 3 kali seminggu. Pendaftaran dibuka hingga akhir bulan ini.\n\nPersiapkan portofolio dan contoh suara terbaikmu — dimensi menanti bintang baru.",
         image_url=IMG["alley"], date="2025-01-10", read_time="2 menit", featured=False),
    dict(title="Sukajan Moriko Scarlet Terjual Habis dalam 6 Jam",
         category="Merchandise", excerpt="Jaket sukajan ayakashi edisi terbatas habis terjual dalam enam jam sejak pre-order dibuka.",
         body="Terima kasih atas antusiasme luar biasa! Jaket sukajan 'Ayakashi' milik Moriko Scarlet habis terjual hanya dalam 6 jam.\n\nKabar baik: karena permintaan sangat tinggi, restock gelombang kedua sedang dipersiapkan. Pantau halaman Official Goods untuk jadwal restock berikutnya.",
         image_url=IMG["moriko"], date="2025-01-22", read_time="1 menit", featured=False),
    dict(title="Konser Pertama 'VALKYRIE LIVE: NEO TOKYO HORIZON' Diumumkan",
         category="Live Concert", excerpt="Konser virtual pertama agensi akan diselenggarakan dengan teknologi motion capture 3D penuh pada kuartal depan.",
         body="Kami dengan bangga mengumumkan konser virtual pertama VALKYRIE.ID: 'NEO TOKYO HORIZON'.\n\nSeluruh lima talenta akan tampil dengan model 3D dan panggung motion capture penuh, lengkap dengan orkestra virtual.\n\nTiket digital dan paket merchandise eksklusif konser akan diumumkan melalui halaman Berita.",
         image_url=IMG["fanart"], date="2025-02-05", read_time="2 menit", featured=False),
    dict(title="Pembaruan Panduan Komunitas & Kebijakan Fan Content",
         category="Pembaruan Kebijakan", excerpt="Panduan terbaru mengenai fan art, klip streaming, dan konten turunan resmi dirilis untuk melindungi kreator dan penggemar.",
         body="Seiring pertumbuhan komunitas, kami merilis pembaruan panduan komunitas.\n\nFan art tetap diperbolehkan dan kami senang melihatnya — gunakan hashtag resmi agar dapat ditampilkan di Fan Hub. Klip streaming mengikuti ketentuan izin per kanal.\n\nTerima kasih telah membantu menjaga komunitas tetap sehat dan menyenangkan.",
         image_url=IMG["sora"], date="2025-02-18", read_time="3 menit", featured=False),
]

PRODUCTS = [
    dict(name="Kiyomi Chrono 1st Solo Live 'TIMELAPSE' Acrylic Stand Set", jp_name="清見クロノ 1stライブ アクリルスタンド",
         price=249000, category="Acrylic / Goods", badge="LIMITED PRE-ORDER", image_url=IMG["kiyomi"],
         description="Set acrylic stand edisi terbatas perayaan solo live pertama Kiyomi Chrono. Termasuk standar utama, mini charm, dan kartu pesan vokal berkode QR.", sizes=[], stock=150),
    dict(name="Moriko Scarlet Ayakashi Sukajan Embroidered Jacket (Obsidian Black)", jp_name="森子 妖刺繍スカジャン",
         price=899000, category="Apparel", badge="HOT ITEM", image_url=IMG["moriko"],
         description="Sukajan premium bordir ayakashi kitsune dengan lapisan satin obsidian. Desain orisinal kolaborasi dengan ilustrator resmi agensi.", sizes=["S", "M", "L", "XL"], stock=80),
    dict(name="GENESIS:01 Original Soundtrack 'DIMENSION BREAKER' Vinyl Boxset", jp_name="1期生 オリジナルアナログ盤BOX",
         price=549000, category="Music & Audio", badge="EXCLUSIVE", image_url=IMG["vinyl"],
         description="Boxset vinyl piringan hitam berisi OST lengkap showcase debut GENESIS: 01, dilengkapi buku lirik 24 halaman dan kartu spesial.", sizes=[], stock=60),
    dict(name="VALKYRIE.ID Official Cyberpunk Deskmat XXL (900x400mm)", jp_name="公式サイバーパンク特大デスクマット",
         price=189000, category="Accessories", badge="READY STOCK", image_url=IMG["hero"],
         description="Deskmat gaming ukuran XXL dengan ilustrasi kota Neo-Shinjuku dan logo agensi. Tepi jahit tahan lama, basis anti-slip.", sizes=[], stock=300),
]

TRACKS = [
    dict(title="Chrono Resonance", artist="Kiyomi Chrono", release_date="2024-03-15", ttype="MV",
         youtube_url="https://youtube.com/valkyrieid", spotify_url="https://spotify.com", apple_url="",
         cover_url=IMG["kiyomi"], duration="4:02"),
    dict(title="Ayakashi Dance", artist="Moriko Scarlet", release_date="2024-03-20", ttype="MV",
         youtube_url="https://youtube.com/valkyrieid", spotify_url="", apple_url="https://music.apple.com",
         cover_url=IMG["moriko"], duration="3:38"),
    dict(title="Sub-Zero Lullaby", artist="Rei Vespera", release_date="2024-04-01", ttype="Single",
         youtube_url="", spotify_url="https://spotify.com", apple_url="",
         cover_url=IMG["rei"], duration="4:15"),
    dict(title="Galactic Overdrive", artist="Astraea Nova", release_date="2024-10-12", ttype="MV",
         youtube_url="https://youtube.com/valkyrieid", spotify_url="", apple_url="",
         cover_url=IMG["astraea"], duration="3:22"),
    dict(title="DIMENSION BREAKER", artist="VALKYRIE.ID", release_date="2024-08-30", ttype="Album",
         youtube_url="https://youtube.com/valkyrieid", spotify_url="https://spotify.com", apple_url="",
         cover_url=IMG["vinyl"], duration="4:45"),
]

SETTINGS = SiteSettings(
    hero_bg_url=IMG["hero"],
    hero_title_lines=["Membawa Dimensi", "Maya Menembus", "Cakrawala Nyata."],
    hero_sub="Agensi VTuber Virtual Idol Generasi Baru Indonesia x Jepang dengan estetika cyber noir berkelas dunia.",
    marquee_text="ヴァルキリープロダクション 次世代バーチャルアイドル // VIRTUAL TALENT AGENCY INDONESIA // ON AIR 24/7 //",
    about_text="VALKYRIE.ID adalah agensi produksi virtual idol yang menaungi talenta VTuber Indonesia dengan standar produksi kelas Jepang — mulai dari karakter design, musik orisinal, 3D live, hingga manajemen komunitas global.",
    audition_batch="BATCH 03 OPEN: 'THE ECHO OF STARS'",
    audition_note="Pendaftaran dibuka hingga akhir bulan. Persiapkan portofolio terbaikmu.",
    socials={"youtube": "https://youtube.com/valkyrieid", "twitter": "https://x.com/valkyrieid",
             "tiktok": "https://tiktok.com/@valkyrieid", "instagram": "https://instagram.com/valkyrieid",
             "discord": "https://discord.gg/valkyrieid", "email": "management@valkyrie.id"},
    stats=[{"label": "Total Fans", "value": "1.2M+"}, {"label": "VTuber Aktif", "value": "5"},
           {"label": "Original Singles", "value": "45+"}, {"label": "YouTube Views", "value": "150M+"}],
    footer_note="© 2025 VALKYRIE.ID — Virtual Talent Agency. Semua karakter adalah fiksi.",
)


async def seed_database():
    try:
        # claim the seed first so concurrent startups / hot reloads never duplicate it
        await db.seed_meta.insert_one({"_id": "seed_v1"})
    except DuplicateKeyError:
        return
    await db.site_settings.insert_one({**SETTINGS.to_mongo()})
    await db.talents.insert_many([Talent(**t).to_mongo() for t in TALENTS])
    await db.news.insert_many([NewsItem(**n).to_mongo() for n in NEWS])
    await db.products.insert_many([Product(**p).to_mongo() for p in PRODUCTS])
    await db.tracks.insert_many([Track(**t).to_mongo() for t in TRACKS])
