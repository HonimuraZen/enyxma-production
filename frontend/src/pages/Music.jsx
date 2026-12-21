import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { Play, Pause, Youtube, Music2, Apple } from "lucide-react";
import { api, fileUrl } from "@/lib/api";
import { Reveal, KineticTitle } from "@/components/ui/Reveal";

export default function Music() {
  const { data: tracks = [] } = useQuery({ queryKey: ["tracks"], queryFn: async () => (await api.get("/tracks")).data });
  const [current, setCurrent] = useState(null);

  return (
    <main className="pt-28 pb-24 min-h-screen" data-testid="music-page">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="relative mb-12">
          <div className="flex items-center gap-3 mb-4">
            <span className="h-px w-8 bg-[var(--brand)]" />
            <span className="font-mono text-[11px] tracking-[0.3em] text-[var(--brand)] uppercase">Discography & MV</span>
          </div>
          <KineticTitle lines={["Music"]} className="font-display font-black uppercase tracking-tighter text-4xl sm:text-5xl lg:text-6xl text-zinc-50" />
          <span aria-hidden className="pointer-events-none select-none absolute -top-6 right-0 font-jp text-[6rem] sm:text-[9rem] font-black leading-none text-white/[0.04]">ミュージック</span>
        </div>

        <div className="flex flex-col gap-4 max-w-4xl" data-testid="music-track-list">
          {tracks.map((t, i) => {
            const active = current === t.id;
            return (
              <Reveal key={t.id} delay={Math.min(i * 0.05, 0.3)}>
                <div className={`relative overflow-hidden rounded-xl border transition-colors duration-300 ${active ? "border-[var(--brand)]/60 bg-panel" : "border-white/10 bg-panel/70 hover:border-white/25"}`}>
                  <div className="flex items-center gap-4 sm:gap-5 p-4">
                    <button
                      onClick={() => setCurrent(active ? null : t.id)}
                      data-testid={`music-play-${t.title.replace(/\s+/g, "-").toLowerCase()}`}
                      className="relative w-14 h-14 sm:w-16 sm:h-16 rounded-lg overflow-hidden shrink-0 group"
                      aria-label={active ? "Pause" : "Play"}
                    >
                      <img src={fileUrl(t.cover_url)} alt={t.title} className="w-full h-full object-cover" />
                      <span className={`absolute inset-0 bg-black/50 flex items-center justify-center ${active ? "opacity-100" : "opacity-0 group-hover:opacity-100"} transition-opacity`}>
                        {active ? <Pause size={18} className="text-[var(--brand)]" /> : <Play size={18} className="text-[var(--brand)]" />}
                      </span>
                    </button>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2.5">
                        <h3 className="font-semibold text-sm sm:text-base text-zinc-100 truncate">{t.title}</h3>
                        <span className="shrink-0 px-2 py-0.5 rounded bg-white/5 border border-white/10 font-tech text-[9px] tracking-[0.2em] uppercase text-[var(--brand)]">{t.ttype}</span>
                      </div>
                      <p className="text-xs text-zinc-500 mt-1">{t.artist} · {t.duration}</p>
                      {active && (
                        <div className="mt-2.5 flex items-center gap-3" data-testid="music-progress">
                          <div className="h-1 flex-1 rounded-full bg-white/10 overflow-hidden">
                            <motion.div
                              initial={{ width: "0%" }}
                              animate={{ width: "100%" }}
                              transition={{ duration: 30, ease: "linear" }}
                              className="h-full bg-[var(--brand)]"
                            />
                          </div>
                          <span className="font-tech text-[9px] tracking-[0.2em] uppercase text-[var(--brand)]">Now Playing (Preview)</span>
                        </div>
                      )}
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      {t.youtube_url && (
                        <a href={t.youtube_url} target="_blank" rel="noreferrer" data-testid={`music-link-youtube-${i}`} className="p-2.5 rounded-full border border-white/15 text-zinc-300 hover:text-[var(--brand2)] hover:border-[var(--brand2)]/60 transition-colors" aria-label="YouTube MV">
                          <Youtube size={15} />
                        </a>
                      )}
                      {t.spotify_url && (
                        <a href={t.spotify_url} target="_blank" rel="noreferrer" data-testid={`music-link-spotify-${i}`} className="p-2.5 rounded-full border border-white/15 text-zinc-300 hover:text-[var(--brand)] hover:border-[var(--brand)]/60 transition-colors" aria-label="Spotify">
                          <Music2 size={15} />
                        </a>
                      )}
                      {t.apple_url && (
                        <a href={t.apple_url} target="_blank" rel="noreferrer" data-testid={`music-link-apple-${i}`} className="p-2.5 rounded-full border border-white/15 text-zinc-300 hover:text-zinc-100 hover:border-white/40 transition-colors" aria-label="Apple Music">
                          <Apple size={15} />
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              </Reveal>
            );
          })}
        </div>
        <p className="mt-8 font-tech text-[10px] tracking-[0.2em] uppercase text-zinc-600">
          * Preview player adalah simulasi — gunakan tautan resmi untuk mendengarkan versi penuh.
        </p>
      </div>
    </main>
  );
}
