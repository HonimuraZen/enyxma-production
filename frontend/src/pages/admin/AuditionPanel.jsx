import { useEffect, useState } from "react";
import { useAdminList, useAdminMutation, SwitchField, SaveBar, PanelHeader, TextField } from "./AdminShared";
import { useSite } from "@/context/SiteContext";
import { fmtDate } from "@/lib/api";

const STATUSES = ["pending", "reviewed", "accepted", "rejected"];
const STATUS_COLOR = { pending: "text-zinc-400", reviewed: "text-[var(--brand)]", accepted: "text-emerald-400", rejected: "text-[var(--brand2)]" };

export default function AuditionPanel() {
  const site = useSite();
  const m = useAdminMutation();
  const [form, setForm] = useState(null);
  const { data: apps = [] } = useAdminList("/audition-apps");

  useEffect(() => {
    if (site && site.agency_name !== undefined) {
      setForm((f) => f || {
        audition_open: site.audition_open !== false,
        audition_batch: site.audition_batch || "",
        audition_note: site.audition_note || "",
      });
    }
  }, [site]);

  if (!form) return <div className="font-tech text-xs text-zinc-600 animate-pulse">Memuat…</div>;
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  return (
    <div className="flex flex-col gap-8" data-testid="admin-audition-panel">
      <div>
        <PanelHeader title="Status Portal Audisi" subtitle="Buka/tutup pendaftaran dan ubah judul batch dengan satu klik." />
        <div className="panel-card flex flex-col gap-5">
          <div className="flex items-center justify-between gap-4">
            <div>
              <div className="text-sm font-semibold text-zinc-100">Portal Pendaftaran</div>
              <div className={`font-tech text-[10px] tracking-[0.25em] uppercase mt-1 ${form.audition_open ? "text-[var(--brand2)]" : "text-zinc-500"}`}>{form.audition_open ? "DIBUKA — pendaftar bisa mendaftar" : "DITUTUP — form disembunyikan"}</div>
            </div>
            <SwitchField label="audition-open" value={form.audition_open} onChange={(v) => set("audition_open", v)} />
          </div>
          <TextField label="Judul Batch" value={form.audition_batch} onChange={(v) => set("audition_batch", v)} />
          <TextField label="Catatan Pendaftaran" value={form.audition_note} onChange={(v) => set("audition_note", v)} />
          <SaveBar
            onSave={() => m.mutate({ method: "patch", url: "/settings", data: form, successMsg: "Status audisi diperbarui" })}
            saving={m.isPending}
          />
        </div>
      </div>

      <div>
        <PanelHeader title="Pendaftar Audisi" subtitle={`${apps.length} pendaftar masuk`} />
        <div className="flex flex-col gap-2.5" data-testid="admin-audition-apps">
          {apps.map((a) => (
            <div key={a.id} className="px-4 py-3.5 rounded-lg border border-white/10 bg-panel/70" data-testid={`admin-app-${a.id}`}>
              <div className="flex items-start justify-between gap-3 flex-wrap">
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-zinc-100">{a.nickname} <span className="text-zinc-500 font-normal">· {a.email}</span></div>
                  <div className="text-xs text-zinc-500 mt-1">Usia {a.age} · {a.talents?.join(", ")} · {fmtDate(a.created_at?.slice(0, 10))}</div>
                </div>
                <select
                  value={a.status}
                  data-testid={`admin-app-status-${a.id}`}
                  onChange={(e) => m.mutate({ method: "patch", url: `/audition-apps/${a.id}`, data: { status: e.target.value }, successMsg: "Status diperbarui" })}
                  className={`rounded-lg border border-white/15 bg-void px-3 py-1.5 text-xs font-tech uppercase tracking-wider ${STATUS_COLOR[a.status]}`}
                >
                  {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
              <p className="mt-2.5 text-xs text-zinc-400 leading-relaxed">{a.motivation}</p>
              {(a.portfolio_url || a.voice_url) && (
                <div className="mt-2 flex gap-4 text-[11px] font-tech">
                  {a.portfolio_url && <a href={a.portfolio_url} target="_blank" rel="noreferrer" className="text-[var(--brand)] hover:underline">Portofolio ↗</a>}
                  {a.voice_url && <a href={a.voice_url} target="_blank" rel="noreferrer" className="text-[var(--brand)] hover:underline">Contoh Suara ↗</a>}
                </div>
              )}
            </div>
          ))}
          {apps.length === 0 && <div className="px-4 py-8 text-center text-sm text-zinc-500 border border-dashed border-white/10 rounded-lg">Belum ada pendaftar audisi.</div>}
        </div>
      </div>
    </div>
  );
}
