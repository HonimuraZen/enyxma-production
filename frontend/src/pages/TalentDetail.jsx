import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { ArrowLeft, Youtube, Twitter, Music2, CalendarDays, Hash, Clock, Sparkles } from "lucide-react";
import { api, fileUrl, rupiah, fmtDate } from "@/lib/api";
import { Reveal } from "@/components/ui/Reveal";

function Waveform({ color, playing }) {
  return (
    <div className="flex items-end gap-[3px] h-8" data-testid="voice-waveform">
      {[0.5, 0.9, 0.6, 1, 0.45, 0.8, 0.35, 0.95, 0.55, 0.7, 0.4, 0.85].map((h, i) => (
        <span
          key={i}
          className={`w-[3px] rounded-full ${playing ? "eq-bar" : ""}`}
          style={{ height: `${h * 100}%`, background: color, animationDelay: `${i * 0.08}s`, opacity: playing ? 1 : 0.45 }}
        />
      ))}
    </div>
  );
}

export default function TalentDetail() {
  const { id } = useParams();
  const { data: talents = [] } = useQuery({ queryKey: ["talents"], queryFn: async () => (await api.get("/talents")).data });
  const { data: tracks = [] } = useQuery({ queryKey: ["tracks"], queryFn: async () => (await api.get("/tracks")).data });
  const [playing, setPlaying] = useState(false);
  const talent = talents.find((t) => t.id === id);
  const myTracks = tracks.filter((t) => t.artist === talent?.name);

  if (!talents.length) {
    return <main className="pt-40 pb-24 text-center text-zinc-500">Memuat profil talenta…</main>;
  }
  if (!talent) {
    return (
      <main className="pt-40 pb-24 text-center">
        <p className="text-zinc-300">Talenta tidak ditemukan.</p>
        <Link to="/talents" className="text-[var(--brand)] text-sm mt-3 inline-block">← Kembali ke daftar talenta</Link>
      </main>
    );
  }

  const c = talent.theme_color || "#00F0FF";
  const socials = [
    ["youtube_url", Youtube, "YouTube"],
    ["twitter_url", Twitter, "X"],
    ["tiktok_url", Music2, "TikTok"],
  ].filter(([k]) => talent[k]);

  return (
    <main className="pt-28 pb-24 min-h-screen" data-testid="talent-detail-page">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Link to="/talents" className="inline-flex items-center gap-2 font-tech text-xs uppercase tracking-[0.2em] text-zinc-400 hover:text-[var(--brand)] mb-8" data-testid="talent-back-link">
          <ArrowLeft size={14} /> Semua Talenta
        </Link>

        <div className="grid lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] gap-10 lg:gap-14 items-start">
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            className="relative lg:sticky lg:top-28"
          >
            <div className="relative overflow-hidden rounded-2xl border border-white/10" style={{ boxShadow: `0 0 80px ${c}22` }}>
              <img src={fileUrl(talent.avatar_url)} alt={talent.name} className="w-full aspect-[3/4] object-cover" data-testid="talent-detail-photo" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#06070B]/90 via-transparent to-transparent" />
              <div className="absolute top-4 left-4 px-3 py-1 rounded border font-tech text-[10px] tracking-[0.22em] uppercase backdrop-blur-sm" style={{ borderColor: c + "80", color: c, background: "rgba(6,7,11,0.55)" }}>
                {talent.generation}
              </div>
              <div className="absolute bottom-4 inset-x-4 flex items-center justify-between gap-3">
                <button
                  onClick={() => setPlaying(!playing)}
                  data-testid="talent-voice-button"
                  className="flex items-center gap-3 px-4 py-2.5 rounded-full glass border border-white/15 hover:border-[var(--tcolor)] transition-colors"
                  style={{ "--tcolor": c }}
                >
                  {playing ? <span className="text-xs font-bold uppercase tracking-wider" style={{ color: c }}>Stop</span> : <Sparkles size={14} style={{ color: c }} />}
                  {!playing && <span className="text-xs font-bold uppercase tracking-wider text-zinc-200">Voice Sample</span>}
                  <Waveform color={c} playing={playing} />
                </button>
                <div className="flex gap-2">
                  {socials.map(([k, Icon, label]) => (
                    <a key={k} href={talent[k]} target="_blank" rel="noreferrer" aria-label={label} data-testid={`talent-social-${label.toLowerCase()}`}
                      className="p-2.5 rounded-full glass border border-white/15 text-zinc-200 hover:text-[var(--tcolor)] hover:border-[var(--tcolor)] transition-colors" style={{ "--tcolor": c }}>
                      <Icon size={15} />
                    </a>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>

          <div>
            <Reveal>
              <div className="font-jp text-sm tracking-[0.3em]" style={{ color: c }}>{talent.jp_name}</div>
              <h1 className="font-display font-black uppercase tracking-tighter text-4xl sm:text-5xl text-zinc-50 mt-2 leading-[0.98]" data-testid="talent-detail-name">
                {talent.name}
              </h1>
              <p className="mt-3 text-sm sm:text-base text-zinc-400">{talent.title}</p>
            </Reveal>

            <Reveal delay={0.1} className="grid grid-cols-3 gap-px bg-white/10 border border-white/10 rounded-xl overflow-hidden mt-8">
              {[
                [talent.subscribers || "—", "Subscriber"],
                [talent.debut || "—", "Debut"],
                [talent.signature_track || "—", "Signature Track"],
              ].map(([v, l]) => (
                <div key={l} className="bg-panel px-4 py-4">
                  <div className="font-display font-bold text-base sm:text-lg text-zinc-50 truncate">{v}</div>
                  <div className="font-tech text-[9px] tracking-[0.2em] uppercase text-zinc-500 mt-1">{l}</div>
                </div>
              ))}
            </Reveal>

            <Reveal delay={0.15}>
              <p className="mt-7 text-sm sm:text-base text-zinc-300 leading-relaxed" data-testid="talent-detail-bio">{talent.bio}</p>
            </Reveal>

            {talent.hashtags?.length > 0 && (
              <Reveal delay={0.2} className="mt-7 flex flex-wrap gap-2.5">
                {talent.hashtags.map((h) => (
                  <span key={h} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-white/15 font-tech text-[11px] text-zinc-300" data-testid="talent-hashtag">
                    <Hash size={11} style={{ color: c }} /> {h.replace("#", "")}
                  </span>
                ))}
              </Reveal>
            )}

            {talent.schedule?.length > 0 && (
              <Reveal delay={0.25} className="mt-9">
                <h3 className="font-tech text-[11px] tracking-[0.3em] uppercase text-zinc-500 mb-4 flex items-center gap-2">
                  <Clock size={13} /> Jadwal Streaming Mingguan
                </h3>
                <div className="flex flex-col gap-2.5" data-testid="talent-schedule">
                  {talent.schedule.map((s, i) => (
                    <div key={i} className="flex items-center gap-3 px-4 py-3 rounded-lg border border-white/10 bg-panel/70 text-sm text-zinc-200">
                      <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ background: c }} />
                      {s}
                    </div>
                  ))}
                </div>
              </Reveal>
            )}

            {myTracks.length > 0 && (
              <Reveal delay={0.3} className="mt-9">
                <h3 className="font-tech text-[11px] tracking-[0.3em] uppercase text-zinc-500 mb-4">Diskografi</h3>
                <div className="flex flex-col gap-2.5" data-testid="talent-tracks">
                  {myTracks.map((t) => (
                    <div key={t.id} className="flex items-center gap-4 px-4 py-3 rounded-lg border border-white/10 bg-panel/70">
                      <img src={fileUrl(t.cover_url)} alt={t.title} className="w-11 h-11 rounded object-cover" />
                      <div className="min-w-0 flex-1">
                        <div className="text-sm font-semibold text-zinc-100 truncate">{t.title}</div>
                        <div className="font-tech text-[10px] text-zinc-500 mt-0.5">{t.ttype} · {t.duration} · {fmtDate(t.release_date)}</div>
                      </div>
                      {t.youtube_url && (
                        <a href={t.youtube_url} target="_blank" rel="noreferrer" className="p-2 rounded-full border border-white/15 text-zinc-300 hover:text-[var(--brand)] hover:border-[var(--brand)]">
                          <Youtube size={14} />
                        </a>
                      )}
                    </div>
                  ))}
                </div>
              </Reveal>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
