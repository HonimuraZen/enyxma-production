import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, Check, Radio, Send, PartyPopper, Clock, Gamepad2, Mic, Laugh, AudioLines, Wrench } from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { useSite } from "@/context/SiteContext";
import { Reveal, KineticTitle } from "@/components/ui/Reveal";

const TALENT_FIELDS = [
  { id: "Vokal", icon: Mic },
  { id: "Gaming", icon: Gamepad2 },
  { id: "Komedi", icon: Laugh },
  { id: "ASMR", icon: AudioLines },
  { id: "Variety", icon: Radio },
  { id: "Produksi Musik", icon: Wrench },
];

export default function Audition() {
  const site = useSite();
  const open = site.audition_open !== false;
  const [step, setStep] = useState(0);
  const [done, setDone] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({ nickname: "", email: "", age: "", talents: [], portfolio_url: "", voice_url: "", motivation: "" });
  const { data: appsCount } = useQuery({ queryKey: ["audition-count"], queryFn: async () => (await api.get("/settings")).data, enabled: false });

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const validStep = () => {
    if (step === 0) {
      if (form.nickname.trim().length < 2) return "Nama panggangan minimal 2 karakter";
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(form.email)) return "Email tidak valid";
      if (!form.age || Number(form.age) < 18) return "Usia minimal 18 tahun";
      if (Number(form.age) > 99) return "Usia tidak valid";
    }
    if (step === 1 && form.talents.length === 0) return "Pilih minimal satu bidang bakat";
    if (step === 2 && form.motivation.trim().length < 20) return "Motivasi minimal 20 karakter";
    return null;
  };

  const next = () => {
    const err = validStep();
    if (err) return toast.error(err);
    setStep((s) => s + 1);
  };

  const submit = async () => {
    const err = validStep();
    if (err) return toast.error(err);
    setSubmitting(true);
    try {
      await api.post("/audition/apply", { ...form, age: Number(form.age) });
      setDone(true);
      toast.success("Pendaftaran terkirim!");
    } catch (e) {
      toast.error(e.response?.data?.detail || "Gagal mengirim pendaftaran");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="pt-28 pb-24 min-h-screen" data-testid="audition-page">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="relative mb-10">
          <div className="flex items-center gap-3 mb-4">
            <span className="h-px w-8 bg-[var(--brand2)]" />
            <span className="font-mono text-[11px] tracking-[0.3em] text-[var(--brand2)] uppercase">Audition Portal</span>
          </div>
          <KineticTitle lines={["Audisi VTuber"]} className="font-display font-black uppercase tracking-tighter text-4xl sm:text-5xl lg:text-6xl text-zinc-50" />
          <span aria-hidden className="pointer-events-none select-none absolute -top-6 right-0 font-jp text-[6rem] sm:text-[9rem] font-black leading-none text-white/[0.04]">オーディション</span>
        </div>

        <Reveal>
          <div className={`rounded-xl border p-5 sm:p-6 mb-8 flex flex-wrap items-center gap-4 ${open ? "border-[var(--brand2)]/50 bg-[var(--brand2)]/10" : "border-white/10 bg-panel"}`} data-testid="audition-status">
            <span className={`live-dot w-2.5 h-2.5 rounded-full ${open ? "bg-[var(--brand2)]" : "bg-zinc-500"}`} />
            <div className="flex-1 min-w-[220px]">
              <div className={`font-display font-bold text-lg ${open ? "text-zinc-50" : "text-zinc-400"}`}>{site.audition_batch || "Audisi"}</div>
              <div className="text-xs text-zinc-400 mt-1">{open ? site.audition_note : "Pendaftaran sedang ditutup. Pantau halaman berita untuk kabar terbaru."}</div>
            </div>
            <span className={`px-3.5 py-1.5 rounded-full font-tech text-[10px] tracking-[0.25em] uppercase ${open ? "bg-[var(--brand2)] text-white" : "bg-white/10 text-zinc-400"}`}>
              {open ? "Open" : "Closed"}
            </span>
          </div>
        </Reveal>

        {open && !done && (
          <Reveal delay={0.1}>
            <div className="panel-card" data-testid="audition-form-card">
              <div className="flex items-center gap-2 mb-8">
                {["Identitas", "Bakat & Portofolio", "Motivasi"].map((s, i) => (
                  <div key={s} className="flex items-center gap-2 flex-1 last:flex-none">
                    <div className={`flex items-center gap-2 ${i <= step ? "text-[var(--brand)]" : "text-zinc-600"}`}>
                      <span className={`w-7 h-7 rounded-full border flex items-center justify-center font-tech text-[11px] ${i <= step ? "border-[var(--brand)] bg-[var(--brand)]/10" : "border-white/20"}`}>{i < step ? <Check size={13} /> : i + 1}</span>
                      <span className="hidden sm:inline font-tech text-[10px] uppercase tracking-[0.15em]">{s}</span>
                    </div>
                    {i < 2 && <div className={`h-px flex-1 ${i < step ? "bg-[var(--brand)]" : "bg-white/15"}`} />}
                  </div>
                ))}
              </div>

              <AnimatePresence mode="wait">
                <motion.div key={step} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }} transition={{ duration: 0.3 }}>
                  {step === 0 && (
                    <div className="grid sm:grid-cols-2 gap-5" data-testid="audition-step-1">
                      <Field label="Nama Panggangan / Nickname" data-testid="audition-nickname" value={form.nickname} onChange={(v) => set("nickname", v)} placeholder="cth. StarLight" />
                      <Field label="Email Aktif" type="email" data-testid="audition-email" value={form.email} onChange={(v) => set("email", v)} placeholder="kamu@email.com" />
                      <Field label="Usia (min. 18 tahun)" type="number" data-testid="audition-age" value={form.age} onChange={(v) => set("age", v)} placeholder="18+" />
                    </div>
                  )}
                  {step === 1 && (
                    <div className="flex flex-col gap-6" data-testid="audition-step-2">
                      <div>
                        <div className="font-tech text-[10px] tracking-[0.25em] uppercase text-zinc-500 mb-3">Bidang Bakat (pilih satu atau lebih)</div>
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                          {TALENT_FIELDS.map(({ id, icon: Icon }) => {
                            const active = form.talents.includes(id);
                            return (
                              <button
                                key={id}
                                data-testid={`audition-talent-${id.replace(/\s+/g, "-").toLowerCase()}`}
                                onClick={() => set("talents", active ? form.talents.filter((t) => t !== id) : [...form.talents, id])}
                                className={`flex items-center gap-2 px-4 py-3 rounded-lg border text-sm transition-all ${active ? "border-[var(--brand)] text-[var(--brand)] bg-[var(--brand)]/10" : "border-white/15 text-zinc-300 hover:border-white/40"}`}
                              >
                                <Icon size={15} /> {id}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                      <Field label="Link Portofolio (YouTube / Drive / Sosmed)" data-testid="audition-portfolio" value={form.portfolio_url} onChange={(v) => set("portfolio_url", v)} placeholder="https://…" />
                      <Field label="Link Contoh Suara (opsional)" data-testid="audition-voice" value={form.voice_url} onChange={(v) => set("voice_url", v)} placeholder="https://…" />
                    </div>
                  )}
                  {step === 2 && (
                    <div className="flex flex-col gap-6" data-testid="audition-step-3">
                      <div>
                        <div className="font-tech text-[10px] tracking-[0.25em] uppercase text-zinc-500 mb-2.5">Motivasi — kenapa kamu harus menjadi bintang berikutnya?</div>
                        <textarea
                          data-testid="audition-motivation"
                          value={form.motivation}
                          onChange={(e) => set("motivation", e.target.value)}
                          rows={6}
                          placeholder="Ceritakan pengalaman, karakter VTuber yang kamu bayangkan, dan semangatmu…"
                          className="w-full rounded-lg border border-white/15 bg-void px-4 py-3 text-sm text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:border-[var(--brand)] transition-colors resize-none"
                        />
                        <div className="mt-1.5 font-tech text-[10px] text-zinc-600">{form.motivation.trim().length}/20 min</div>
                      </div>
                      <div className="rounded-lg border border-white/10 bg-void/60 p-4 text-xs text-zinc-400 leading-relaxed" data-testid="audition-summary">
                        <span className="text-[var(--brand)] font-tech uppercase tracking-[0.2em] text-[10px]">Ringkasan</span>
                        <div className="mt-2 grid grid-cols-2 gap-1.5">
                          <span>Nama: <b className="text-zinc-200">{form.nickname}</b></span>
                          <span>Usia: <b className="text-zinc-200">{form.age || "—"}</b></span>
                          <span className="col-span-2">Bakat: <b className="text-zinc-200">{form.talents.join(", ") || "—"}</b></span>
                        </div>
                      </div>
                    </div>
                  )}
                </motion.div>
              </AnimatePresence>

              <div className="flex items-center justify-between mt-9">
                <button
                  onClick={() => setStep((s) => Math.max(0, s - 1))}
                  disabled={step === 0}
                  data-testid="audition-back"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-white/15 text-zinc-300 text-sm disabled:opacity-30 hover:border-white/40 transition-colors"
                >
                  <ArrowLeft size={14} /> Kembali
                </button>
                {step < 2 ? (
                  <button onClick={next} data-testid="audition-next" className="inline-flex items-center gap-2 px-7 py-2.5 rounded-full bg-[var(--brand)] text-black font-bold text-sm uppercase tracking-wider hover:brightness-110 transition">
                    Lanjut <ArrowRight size={15} />
                  </button>
                ) : (
                  <button onClick={submit} disabled={submitting} data-testid="audition-submit" className="inline-flex items-center gap-2 px-7 py-2.5 rounded-full bg-[var(--brand2)] text-white font-bold text-sm uppercase tracking-wider hover:brightness-110 transition disabled:opacity-50">
                    <Send size={14} /> {submitting ? "Mengirim…" : "Kirim Pendaftaran"}
                  </button>
                )}
              </div>
            </div>
          </Reveal>
        )}

        {open && done && (
          <Reveal>
            <div className="panel-card text-center py-14 flex flex-col items-center gap-4" data-testid="audition-success">
              <span className="p-4 rounded-full bg-[var(--brand)]/10 border border-[var(--brand)]/40 text-[var(--brand)]"><PartyPopper size={26} /></span>
              <h3 className="font-display font-bold text-2xl text-zinc-50">Pendaftaran Terkirim!</h3>
              <p className="max-w-md text-sm text-zinc-400">
                Terima kasih, <b className="text-zinc-200">{form.nickname}</b>. Tim kurasi kami akan meninjau pendaftaranmu dan menghubungi lewat email bila kamu lolos ke tahap berikutnya.
              </p>
              <button onClick={() => { setDone(false); setStep(0); setForm({ nickname: "", email: "", age: "", talents: [], portfolio_url: "", voice_url: "", motivation: "" }); }} className="mt-2 font-tech text-xs uppercase tracking-[0.2em] text-[var(--brand)]" data-testid="audition-reset">
                Daftarkan orang lain →
              </button>
            </div>
          </Reveal>
        )}

        <Reveal delay={0.15} className="mt-10">
          <h3 className="font-tech text-[11px] tracking-[0.3em] uppercase text-zinc-500 mb-5">Persyaratan Umum</h3>
          <div className="grid sm:grid-cols-2 gap-3" data-testid="audition-requirements">
            {["Usia 18+ tahun", "Kemampuan streaming konsisten min. 3x seminggu", "Bakat vokal, gaming, atau komedi", "Bahasa Indonesia & dasar Jepang/Inggris"].map((r) => (
              <div key={r} className="flex items-center gap-3 px-4 py-3.5 rounded-lg border border-white/10 bg-panel/70 text-sm text-zinc-300">
                <Clock size={14} className="text-[var(--brand)] shrink-0" /> {r}
              </div>
            ))}
          </div>
        </Reveal>
      </div>
    </main>
  );
}

function Field({ label, value, onChange, placeholder, type = "text", dataTestId }) {
  return (
    <label className="block">
      <span className="font-tech text-[10px] tracking-[0.25em] uppercase text-zinc-500 mb-2 block">{label}</span>
      <input
        type={type}
        data-testid={dataTestId}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full rounded-lg border border-white/15 bg-void px-4 py-3 text-sm text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:border-[var(--brand)] transition-colors"
      />
    </label>
  );
}
