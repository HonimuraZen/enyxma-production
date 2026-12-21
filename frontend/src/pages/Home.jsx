import { useRef } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { motion, useScroll, useTransform } from "framer-motion";
import { ArrowRight, Play, Radio, CalendarDays, Clock } from "lucide-react";
import { useSite } from "@/context/SiteContext";
import { api, fileUrl, fmtDate } from "@/lib/api";
import { KineticTitle, Reveal, SectionHeading } from "@/components/ui/Reveal";
import TalentCard from "@/components/ui/TalentCard";
import MarqueeRibbon from "@/components/ui/MarqueenRibbon";

export default function Home() {
  const site = useSite();
  const { data: talents = [] } = useQuery({ queryKey: ["talents"], queryFn: async () => (await api.get("/talents")).data });
  const { data: news = [] } = useQuery({ queryKey: ["news"], queryFn: async () => (await api.get("/news")).data });
  const { data: tracks = [] } = useQuery({ queryKey: ["tracks"], queryFn: async () => (await api.get("/tracks")).data });
  const { data: fans = [] } = useQuery({ queryKey: ["fans", 3], queryFn: async () => (await api.get("/fan-messages?limit=3")).data });

  return (
    <main data-testid="home-page">
      <Hero site={site} />
      <MarqueeRibbon />
      <TalentPreview talents={talents} />
      <AboutBand site={site} />
      <NewsPreview news={news} />
      <MusicPreview tracks={tracks} />
      <AuditionBanner site={site} />
      <CommunityPreview fans={fans} talents={talents} site={site} />
    </main>
  );
}

function Hero({ site }) {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const bgY = useTransform(scrollYProgress, [0, 1], ["0%", "20%"]);
  const fade = useTransform(scrollYProgress, [0, 0.75], [1, 0]);
  const lines = site.hero_title_lines?.length ? site.hero_title_lines : ["Membawa Dimensi", "Maya Menembus", "Cakrawala Nyata."];

  return (
    <section ref={ref} className="relative min-h-[100svh] flex items-center overflow-hidden noise" data-testid="hero">
      <motion.div style={{ y: bgY }} className="absolute inset-0 scale-110">
        <img
          src={fileUrl(site.hero_bg_url) || "https://images.unsplash.com/photo-1536901766856-5d45744cd180?crop=entropy&cs=srgb&fm=jpg&q=85"}
          alt="Neo Tokyo backdrop"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#06070B]/80 via-[#06070B]/60 to-[#06070B]" />
        <div className="absolute inset-0 scanlines opacity-60" />
        <div className="absolute inset-0 halftone opacity-50" />
      </motion.div>

      <motion.div style={{ opacity: fade }} className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full pt-28 pb-16">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full border border-[var(--brand2)]/60 bg-[var(--brand2)]/10 mb-7"
          data-testid="hero-live-badge"
        >
          <span className="live-dot w-2 h-2 rounded-full bg-[var(--brand2)]" />
          <span className="font-tech text-[10px] tracking-[0.3em] uppercase text-[var(--brand2)]">Live on Air 24/7</span>
        </motion.div>

        <KineticTitle
          lines={lines}
          className="font-display font-black uppercase tracking-tighter leading-[0.95] text-4xl sm:text-6xl lg:text-7xl max-w-4xl text-zinc-50"
        />

        <motion.p
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.85 }}
          className="mt-6 max-w-xl text-sm sm:text-base text-zinc-300 leading-relaxed"
          data-testid="hero-sub"
        >
          {site.hero_sub || site.sub_tagline}
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 1 }}
          className="mt-9 flex flex-wrap items-center gap-4"
        >
          <Link
            to="/talents"
            data-testid="hero-cta-talents"
            className="group inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-[var(--brand)] text-black font-bold text-sm uppercase tracking-wider hover:brightness-110 hover:shadow-[0_0_36px_rgba(0,240,255,0.4)] transition-all"
          >
            Jelajahi Talenta
            <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
          </Link>
          <Link
            to="/music"
            data-testid="hero-cta-music"
            className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full border border-white/25 text-zinc-100 font-semibold text-sm uppercase tracking-wider hover:border-[var(--brand)] hover:text-[var(--brand)] transition-colors"
          >
            <Play size={15} /> Dengarkan Single Terbaru
          </Link>
        </motion.div>

        {(site.stats || []).length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 1.2 }}
            className="mt-14 grid grid-cols-2 md:grid-cols-4 gap-px bg-white/10 border border-white/10 rounded-xl overflow-hidden max-w-3xl backdrop-blur-sm"
            data-testid="hero-stats"
          >
            {site.stats.map((s, i) => (
              <div key={i} className="bg-[#06070B]/85 px-5 py-4">
                <div className="font-display font-extrabold text-xl sm:text-2xl text-[var(--brand)]">{s.value}</div>
                <div className="font-tech text-[9px] tracking-[0.22em] uppercase text-zinc-500 mt-1">{s.label}</div>
              </div>
            ))}
          </motion.div>
        )}
      </motion.div>

      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 font-jp text-[10px] tracking-[0.4em] text-zinc-500 animate-pulse z-10">
        SCROLL ↓
      </div>
    </section>
  );
}

function TalentPreview({ talents }) {
  const list = talents.filter((t) => t.featured).slice(0, 3);
  return (
    <section className="py-20 sm:py-28 relative" data-testid="home-talents">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeading
          kicker="Talent Roster"
          kanji="タレント"
          title="Para Penjaga Dimensi"
          right={
            <Link to="/talents" className="font-tech text-xs uppercase tracking-[0.2em] text-[var(--brand)] hover:underline" data-testid="home-talents-viewall">
              Lihat Semua →
            </Link>
          }
        />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
          {list.map((t, i) => (
            <TalentCard key={t.id} talent={t} index={i} />
          ))}
        </div>
      </div>
    </section>
  );
}

function AboutBand({ site }) {
  return (
    <section className="py-20 sm:py-28 bg-obsidian/60 border-y border-white/5" data-testid="home-about">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-2 gap-10 lg:gap-16 items-center">
        <Reveal>
          <div className="relative overflow-hidden rounded-xl border border-white/10">
            <img
              src="https://images.pexels.com/photos/31002100/pexels-photo-31002100.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940"
              alt="Neo alley"
              loading="lazy"
              className="w-full h-[320px] sm:h-[420px] object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#06070B] via-transparent to-transparent" />
            <div className="absolute bottom-4 left-5 font-jp text-2xl font-black text-white/90">次世代バーチャルアイドル</div>
          </div>
        </Reveal>
        <Reveal delay={0.12}>
          <div className="flex items-center gap-3 mb-3">
            <span className="h-px w-8 bg-[var(--brand)]" />
            <span className="font-mono text-[11px] tracking-[0.3em] text-[var(--brand)] uppercase">{site.jp_name}</span>
          </div>
          <h2 className="font-display text-2xl sm:text-3xl lg:text-4xl font-extrabold uppercase tracking-tight text-zinc-50">
            {site.about_title || "Tentang Agensi"}
          </h2>
          <p className="mt-5 text-sm sm:text-base text-zinc-300 leading-relaxed">{site.about_text}</p>
          <Link
            to="/audition"
            data-testid="home-about-cta"
            className="mt-7 inline-flex items-center gap-2 font-tech text-xs uppercase tracking-[0.25em] text-[var(--brand2)] hover:gap-3.5 transition-all"
          >
            Gabung Audisi <ArrowRight size={14} />
          </Link>
        </Reveal>
      </div>
    </section>
  );
}

function NewsPreview({ news }) {
  const [featured, ...rest] = news;
  if (!featured) return null;
  return (
    <section className="py-20 sm:py-28" data-testid="home-news">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeading
          kicker="News & Update"
          kanji="ニュース"
          title="Berita Terkini"
          right={
            <Link to="/news" className="font-tech text-xs uppercase tracking-[0.2em] text-[var(--brand)] hover:underline">
              Semua Berita →
            </Link>
          }
        />
        <div className="grid lg:grid-cols-2 gap-6 lg:gap-8">
          <Reveal>
            <Link to={`/news/${featured.id}`} data-testid="home-news-featured" className="hud-corners group relative block overflow-hidden rounded-xl border border-white/10 h-full min-h-[340px]">
              <img src={fileUrl(featured.image_url)} alt={featured.title} loading="lazy" className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#06070B] via-[#06070B]/40 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-6 sm:p-8">
                <span className="font-tech text-[9px] tracking-[0.25em] uppercase px-2.5 py-1 rounded border border-[var(--brand)]/60 text-[var(--brand)]">{featured.category}</span>
                <h3 className="mt-3 font-display font-bold text-xl sm:text-2xl text-zinc-50 leading-snug">{featured.title}</h3>
                <div className="flex items-center gap-4 mt-3 text-xs text-zinc-400">
                  <span className="flex items-center gap-1.5"><CalendarDays size={12} /> {fmtDate(featured.date)}</span>
                  <span className="flex items-center gap-1.5"><Clock size={12} /> {featured.read_time}</span>
                </div>
              </div>
            </Link>
          </Reveal>
          <div className="flex flex-col gap-4">
            {rest.slice(0, 3).map((n, i) => (
              <Reveal key={n.id} delay={i * 0.08} className="flex-1">
                <Link to={`/news/${n.id}`} data-testid={`home-news-item-${i}`} className="group flex gap-4 panel-card h-full items-center">
                  <img src={fileUrl(n.image_url)} alt={n.title} loading="lazy" className="w-24 h-24 sm:w-28 sm:h-28 rounded-lg object-cover shrink-0" />
                  <div className="min-w-0 py-2 pr-3">
                    <span className="font-tech text-[9px] tracking-[0.25em] uppercase text-[var(--brand)]">{n.category}</span>
                    <h4 className="mt-1.5 font-semibold text-sm sm:text-base text-zinc-100 leading-snug line-clamp-2 group-hover:text-[var(--brand)] transition-colors">{n.title}</h4>
                    <div className="mt-2 font-tech text-[10px] text-zinc-500">{fmtDate(n.date)}</div>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function MusicPreview({ tracks }) {
  if (!tracks.length) return null;
  const list = tracks.slice(0, 4);
  return (
    <section className="py-20 sm:py-28 bg-obsidian/60 border-y border-white/5" data-testid="home-music">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeading
          kicker="Discography"
          kanji="ミュージック"
          title="Rilisan Terbaru"
          right={
            <Link to="/music" className="font-tech text-xs uppercase tracking-[0.2em] text-[var(--brand)] hover:underline">
              Semua Musik →
            </Link>
          }
        />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 lg:gap-7">
          {list.map((t, i) => (
            <Reveal key={t.id} delay={i * 0.08}>
              <Link to="/music" data-testid={`home-track-${i}`} className="group block">
                <div className="relative overflow-hidden rounded-xl border border-white/10 aspect-square">
                  <img src={fileUrl(t.cover_url)} alt={t.title} loading="lazy" className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
                  <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <span className="p-4 rounded-full bg-[var(--brand)] text-black"><Play size={20} /></span>
                  </div>
                  <span className="absolute top-3 right-3 px-2 py-0.5 rounded bg-black/70 font-tech text-[9px] tracking-[0.2em] text-[var(--brand)]">{t.ttype}</span>
                </div>
                <h4 className="mt-3 font-semibold text-sm text-zinc-100 truncate">{t.title}</h4>
                <p className="text-xs text-zinc-500 mt-0.5">{t.artist}</p>
              </Link>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

function AuditionBanner({ site }) {
  const open = site.audition_open !== false;
  return (
    <section className="py-20 sm:py-28" data-testid="home-audition">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Reveal>
          <div className="relative overflow-hidden rounded-2xl border border-[var(--brand2)]/30 noise" style={{ background: "linear-gradient(120deg, rgba(255,23,68,0.14), rgba(10,13,20,0.9) 55%)" }}>
            <div className="absolute inset-0 halftone opacity-40" />
            <div className="relative z-10 px-6 sm:px-12 py-14 sm:py-20 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
              <div>
                <div className="flex items-center gap-2.5 mb-4">
                  <Radio size={14} className="text-[var(--brand2)]" />
                  <span className={`font-tech text-[10px] tracking-[0.3em] uppercase ${open ? "text-[var(--brand2)]" : "text-zinc-500"}`}>
                    {open ? "Pendaftaran Dibuka" : "Pendaftaran Ditutup"}
                  </span>
                </div>
                <h2 className="font-display font-black uppercase tracking-tight text-3xl sm:text-4xl lg:text-5xl text-zinc-50 leading-[1.02]">
                  {site.audition_batch || "Audisi VTuber"}
                </h2>
                <p className="mt-4 max-w-lg text-sm sm:text-base text-zinc-300">{site.audition_note}</p>
              </div>
              {open && (
                <Link
                  to="/audition"
                  data-testid="home-audition-cta"
                  className="shrink-0 inline-flex items-center gap-2 px-8 py-4 rounded-full bg-[var(--brand2)] text-white font-bold text-sm uppercase tracking-wider hover:shadow-[0_0_36px_rgba(255,23,68,0.45)] transition-all"
                >
                  Daftar Sekarang <ArrowRight size={16} />
                </Link>
              )}
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

function CommunityPreview({ fans, talents, site }) {
  const nameOf = (id) => (talents.find((t) => t.id === id) || {}).name;
  return (
    <section className="pb-20 sm:pb-28 pt-4" data-testid="home-community">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeading
          kicker="Fan Hub"
          kanji="ファンハブ"
          title="Suara Para Penggemar"
          right={
            <Link to="/community" className="font-tech text-xs uppercase tracking-[0.2em] text-[var(--brand)] hover:underline">
              Buka Komunitas →
            </Link>
          }
        />
        <div className="grid lg:grid-cols-2 gap-8 items-center">
          <Reveal>
            <div className="relative overflow-hidden rounded-xl border border-white/10">
              <img
                src="https://images.unsplash.com/photo-1777730039560-fcf332c7f756?crop=entropy&cs=srgb&fm=jpg&q=85"
                alt="Fan art"
                loading="lazy"
                className="w-full h-[300px] sm:h-[380px] object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#06070B]/90 to-transparent" />
              <div className="absolute bottom-4 left-5 right-5 flex items-end justify-between">
                <span className="font-jp text-lg font-bold text-white/90">ファンアート展示中</span>
                <span className="font-tech text-[10px] text-zinc-400">#VALKYRIE_FANHUB</span>
              </div>
            </div>
          </Reveal>
          <div className="flex flex-col gap-4">
            {fans.length === 0 && (
              <p className="text-sm text-zinc-500">Belum ada pesan penggemar. Jadilah yang pertama menyapa!</p>
            )}
            {fans.map((f, i) => (
              <Reveal key={f.id} delay={i * 0.08}>
                <div className="panel-card" data-testid={`home-fan-${i}`}>
                  <div className="flex items-center gap-3 mb-2.5">
                    <span className="w-8 h-8 rounded-full bg-[var(--brand)]/15 border border-[var(--brand)]/40 text-[var(--brand)] flex items-center justify-center font-display font-bold text-sm">
                      {(f.name || "?")[0].toUpperCase()}
                    </span>
                    <div>
                      <div className="text-sm font-semibold text-zinc-100">{f.name}</div>
                      {f.talent_name && <div className="font-tech text-[9px] tracking-[0.2em] uppercase text-[var(--brand)]">untuk {f.talent_name}</div>}
                    </div>
                  </div>
                  <p className="text-sm text-zinc-300">{f.message}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
