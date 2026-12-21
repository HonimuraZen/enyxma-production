import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Heart, Send } from "lucide-react";
import { toast } from "sonner";
import { api, fileUrl } from "@/lib/api";
import { Reveal, KineticTitle, SectionHeading } from "@/components/ui/Reveal";

const FANART_CAPTIONS = ["Fan Art Showcase", "Illustration Corner", "Community Gallery", "Creative Hub", "Art Wall", "Fan Spotlight"];

export default function Community() {
  const qc = useQueryClient();
  const { data: fans = [] } = useQuery({ queryKey: ["fans", 30], queryFn: async () => (await api.get("/fan-messages?limit=30")).data });
  const { data: talents = [] } = useQuery({ queryKey: ["talents"], queryFn: async () => (await api.get("/talents")).data });
  const [form, setForm] = useState({ name: "", message: "", talent_id: "" });
  const [sending, setSending] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setSending(true);
    try {
      await api.post("/fan-messages", form);
      setForm({ name: "", message: "", talent_id: "" });
      qc.invalidateQueries({ queryKey: ["fans"] });
      toast.success("Pesan terkirim ke Fan Wall!");
    } catch (err) {
      toast.error(err.response?.data?.detail || "Gagal mengirim pesan");
    } finally {
      setSending(false);
    }
  };

  const like = async (id) => {
    try {
      await api.post(`/fan-messages/${id}/like`);
      qc.invalidateQueries({ queryKey: ["fans"] });
    } catch {}
  };

  const gallery = talents.slice(0, 5).map((t) => ({ img: t.avatar_url, name: t.name, color: t.theme_color }));

  return (
    <main className="pt-28 pb-24 min-h-screen" data-testid="community-page">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="relative mb-12">
          <div className="flex items-center gap-3 mb-4">
            <span className="h-px w-8 bg-[var(--brand)]" />
            <span className="font-mono text-[11px] tracking-[0.3em] text-[var(--brand)] uppercase">Fan Hub</span>
          </div>
          <KineticTitle lines={["Komunitas Fan"]} className="font-display font-black uppercase tracking-tighter text-4xl sm:text-5xl lg:text-6xl text-zinc-50" />
          <span aria-hidden className="pointer-events-none select-none absolute -top-6 right-0 font-jp text-[6rem] sm:text-[9rem] font-black leading-none text-white/[0.04]">ファンハブ</span>
        </div>

        <SectionHeading kicker="Fan Art" kanji="ファンアート" title="Galeri Karya Penggemar" />
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 mb-20" data-testid="fanart-grid">
          {gallery.map((g, i) => (
            <Reveal key={i} delay={i * 0.06}>
              <div className="group relative overflow-hidden rounded-xl border border-white/10 aspect-[3/4] hud-corners">
                <img src={fileUrl(g.img)} alt={g.name} loading="lazy" className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
                <div className="absolute inset-0 bg-gradient-to-t from-[#06070B]/95 via-transparent to-transparent opacity-80" />
                <div className="absolute inset-x-0 bottom-0 p-3.5">
                  <div className="font-tech text-[9px] tracking-[0.22em] uppercase" style={{ color: g.color }}>{FANART_CAPTIONS[i]}</div>
                  <div className="text-xs text-zinc-300 mt-1">Tema: {g.name}</div>
                </div>
              </div>
            </Reveal>
          ))}
        </div>

        <SectionHeading kicker="Message Wall" kanji="メッセージ" title="Fan Message Wall" />
        <div className="grid lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] gap-8">
          <Reveal>
            <form onSubmit={submit} className="panel-card flex flex-col gap-4 lg:sticky lg:top-28" data-testid="fan-message-form">
              <h3 className="font-display font-bold text-lg text-zinc-50">Kirim Dukungan</h3>
              <input
                data-testid="fan-name-input"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Nama kamu"
                className="w-full rounded-lg border border-white/15 bg-void px-4 py-3 text-sm text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:border-[var(--brand)]"
              />
              <select
                data-testid="fan-talent-select"
                value={form.talent_id}
                onChange={(e) => setForm({ ...form, talent_id: e.target.value })}
                className="w-full rounded-lg border border-white/15 bg-void px-4 py-3 text-sm text-zinc-100 focus:outline-none focus:border-[var(--brand)]"
              >
                <option value="">Untuk: Seluruh VALKYRIE.ID</option>
                {talents.map((t) => (
                  <option key={t.id} value={t.id}>Untuk: {t.name}</option>
                ))}
              </select>
              <textarea
                data-testid="fan-message-input"
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
                placeholder="Tulis pesan dukunganmu di sini… (min. 3 karakter)"
                rows={4}
                className="w-full rounded-lg border border-white/15 bg-void px-4 py-3 text-sm text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:border-[var(--brand)] resize-none"
              />
              <button
                type="submit"
                disabled={sending}
                data-testid="fan-message-submit"
                className="inline-flex items-center justify-center gap-2 w-full py-3 rounded-full bg-[var(--brand)] text-black font-bold text-sm uppercase tracking-wider hover:brightness-110 transition disabled:opacity-50"
              >
                <Send size={15} /> {sending ? "Mengirim…" : "Kirim Pesan"}
              </button>
            </form>
          </Reveal>

          <div className="flex flex-col gap-3.5" data-testid="fan-wall">
            {fans.length === 0 && (
              <div className="panel-card text-sm text-zinc-500">Belum ada pesan di dinding ini. Jadilah penggemar pertama yang menyapa!</div>
            )}
            {fans.map((f) => {
              const talent = talents.find((t) => t.id === f.talent_id);
              const color = talent?.theme_color || "var(--brand)";
              return (
                <div key={f.id} className="panel-card" data-testid={`fan-message-${f.id}`}>
                  <div className="flex items-center gap-3">
                    <span className="w-9 h-9 rounded-full flex items-center justify-center font-display font-bold text-sm shrink-0" style={{ background: `${color}1f`, border: `1px solid ${color}66`, color }}>
                      {(f.name || "?")[0].toUpperCase()}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="text-sm font-semibold text-zinc-100 truncate">{f.name}</div>
                      {f.talent_name && <div className="font-tech text-[9px] tracking-[0.2em] uppercase" style={{ color }}>untuk {f.talent_name}</div>}
                    </div>
                    <button
                      onClick={() => like(f.id)}
                      data-testid={`fan-like-${f.id}`}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-white/15 text-zinc-400 hover:text-[var(--brand2)] hover:border-[var(--brand2)]/60 transition-colors text-xs"
                    >
                      <Heart size={13} /> <span data-testid={`fan-likes-${f.id}`}>{f.likes}</span>
                    </button>
                  </div>
                  <p className="mt-3 text-sm text-zinc-300 leading-relaxed">{f.message}</p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </main>
  );
}
