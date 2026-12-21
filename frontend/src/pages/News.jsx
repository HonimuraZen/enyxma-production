import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, CalendarDays, Clock } from "lucide-react";
import { api, fileUrl, fmtDate } from "@/lib/api";
import { Reveal, KineticTitle } from "@/components/ui/Reveal";

export function NewsList() {
  const { data: news = [] } = useQuery({ queryKey: ["news"], queryFn: async () => (await api.get("/news")).data });
  const categories = ["Semua", ...Array.from(new Set(news.map((n) => n.category)))];
  const [cat, setCat] = useState("Semua");
  const filtered = cat === "Semua" ? news : news.filter((n) => n.category === cat);
  const [featured, ...rest] = filtered;

  return (
    <main className="pt-28 pb-24 min-h-screen" data-testid="news-page">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="relative mb-10">
          <div className="flex items-center gap-3 mb-4">
            <span className="h-px w-8 bg-[var(--brand)]" />
            <span className="font-mono text-[11px] tracking-[0.3em] text-[var(--brand)] uppercase">News & Announcement</span>
          </div>
          <KineticTitle lines={["Berita & Pengumuman"]} className="font-display font-black uppercase tracking-tighter text-4xl sm:text-5xl lg:text-6xl text-zinc-50" />
          <span aria-hidden className="pointer-events-none select-none absolute -top-6 right-0 font-jp text-[6rem] sm:text-[9rem] font-black leading-none text-white/[0.04]">ニュース</span>
        </div>

        <Reveal className="flex flex-wrap gap-2.5 mb-10">
          {categories.map((c) => (
            <button
              key={c}
              data-testid={`news-filter-${c.replace(/\s+/g, "-").toLowerCase()}`}
              onClick={() => setCat(c)}
              className={`px-4 py-2 rounded-full border font-tech text-[11px] tracking-[0.18em] uppercase transition-all ${
                cat === c ? "border-[var(--brand)] text-[var(--brand)] bg-[var(--brand)]/10" : "border-white/15 text-zinc-400 hover:text-zinc-100"
              }`}
            >
              {c}
            </button>
          ))}
        </Reveal>

        {featured && (
          <Reveal>
            <Link to={`/news/${featured.id}`} data-testid="news-featured" className="hud-corners group relative block overflow-hidden rounded-xl border border-white/10 mb-8">
              <img src={fileUrl(featured.image_url)} alt={featured.title} className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
              <div className="relative h-[380px] sm:h-[440px] bg-gradient-to-t from-[#06070B] via-[#06070B]/50 to-transparent flex flex-col justify-end p-6 sm:p-10">
                <span className="w-fit px-2.5 py-1 rounded border border-[var(--brand)]/60 text-[var(--brand)] font-tech text-[9px] tracking-[0.25em] uppercase">Spotlight — {featured.category}</span>
                <h2 className="mt-4 font-display font-extrabold text-2xl sm:text-3xl text-zinc-50 max-w-2xl leading-snug">{featured.title}</h2>
                <div className="flex items-center gap-4 mt-4 text-xs text-zinc-400">
                  <span className="flex items-center gap-1.5"><CalendarDays size={12} /> {fmtDate(featured.date)}</span>
                  <span className="flex items-center gap-1.5"><Clock size={12} /> {featured.read_time}</span>
                </div>
              </div>
            </Link>
          </Reveal>
        )}

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8" data-testid="news-grid">
          {rest.map((n, i) => (
            <Reveal key={n.id} delay={(i % 3) * 0.08}>
              <Link to={`/news/${n.id}`} data-testid={`news-card-${i}`} className="group panel-card h-full flex flex-col overflow-hidden p-0">
                <div className="relative aspect-[16/10] overflow-hidden">
                  <img src={fileUrl(n.image_url)} alt={n.title} loading="lazy" className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
                  <span className="absolute top-3 left-3 px-2.5 py-1 rounded bg-black/70 border border-white/10 font-tech text-[9px] tracking-[0.2em] uppercase text-[var(--brand)]">{n.category}</span>
                </div>
                <div className="p-5 flex flex-col flex-1">
                  <h3 className="font-semibold text-base text-zinc-100 leading-snug group-hover:text-[var(--brand)] transition-colors line-clamp-2">{n.title}</h3>
                  <p className="mt-2 text-xs text-zinc-400 leading-relaxed line-clamp-2 flex-1">{n.excerpt}</p>
                  <div className="flex items-center gap-4 mt-4 font-tech text-[10px] text-zinc-500">
                    <span className="flex items-center gap-1.5"><CalendarDays size={11} /> {fmtDate(n.date)}</span>
                    <span className="flex items-center gap-1.5"><Clock size={11} /> {n.read_time}</span>
                  </div>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
        {filtered.length === 0 && <p className="text-sm text-zinc-500">Belum ada berita pada kategori ini.</p>}
      </div>
    </main>
  );
}

export function NewsDetail() {
  const { id } = useParams();
  const { data: news = [] } = useQuery({ queryKey: ["news"], queryFn: async () => (await api.get("/news")).data });
  const item = news.find((n) => n.id === id);

  if (!news.length) return <main className="pt-40 pb-24 text-center text-zinc-500">Memuat berita…</main>;
  if (!item)
    return (
      <main className="pt-40 pb-24 text-center">
        <p className="text-zinc-300">Berita tidak ditemukan.</p>
        <Link to="/news" className="text-[var(--brand)] text-sm mt-3 inline-block">← Kembali ke berita</Link>
      </main>
    );

  return (
    <main className="pt-28 pb-24 min-h-screen" data-testid="news-detail-page">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <Link to="/news" className="inline-flex items-center gap-2 font-tech text-xs uppercase tracking-[0.2em] text-zinc-400 hover:text-[var(--brand)] mb-8">
          <ArrowLeft size={14} /> Semua Berita
        </Link>
        <Reveal>
          <span className="px-2.5 py-1 rounded border border-[var(--brand)]/60 text-[var(--brand)] font-tech text-[9px] tracking-[0.25em] uppercase">{item.category}</span>
          <h1 className="mt-4 font-display font-extrabold text-3xl sm:text-4xl tracking-tight text-zinc-50 leading-tight" data-testid="news-detail-title">{item.title}</h1>
          <div className="flex items-center gap-4 mt-4 text-xs text-zinc-500">
            <span className="flex items-center gap-1.5"><CalendarDays size={12} /> {fmtDate(item.date)}</span>
            <span className="flex items-center gap-1.5"><Clock size={12} /> {item.read_time}</span>
          </div>
          <img src={fileUrl(item.image_url)} alt={item.title} className="mt-8 w-full aspect-[16/8] object-cover rounded-xl border border-white/10" data-testid="news-detail-image" />
          <div className="mt-8 flex flex-col gap-5" data-testid="news-detail-body">
            {String(item.body || "").split("\n").filter(Boolean).map((p, i) => (
              <p key={i} className="text-sm sm:text-base text-zinc-300 leading-relaxed">{p}</p>
            ))}
          </div>
        </Reveal>
      </div>
    </main>
  );
}
