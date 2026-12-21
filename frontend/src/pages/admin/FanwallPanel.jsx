import { useAdminList, useAdminMutation, DeleteButton, PanelHeader } from "./AdminShared";
import { fmtDate } from "@/lib/api";

export default function FanwallPanel() {
  const { data: messages = [] } = useAdminList("/fan-messages");
  const m = useAdminMutation();

  return (
    <div data-testid="admin-fanwall-panel">
      <PanelHeader title="Moderasi Pesan Fan" subtitle="Sembunyikan pesan yang tidak pantas atau hapus permanen." />
      <div className="flex flex-col gap-2.5" data-testid="admin-fanwall-list">
        {messages.map((f) => (
          <div key={f.id} className={`px-4 py-3.5 rounded-lg border bg-panel/70 ${f.hidden ? "border-[var(--brand2)]/40 opacity-60" : "border-white/10"}`} data-testid={`admin-fan-${f.id}`}>
            <div className="flex items-start justify-between gap-3 flex-wrap">
              <div className="min-w-0">
                <div className="text-sm font-semibold text-zinc-100">
                  {f.name} {f.talent_name && <span className="text-zinc-500 font-normal">· untuk {f.talent_name}</span>}
                  <span className="ml-2 font-tech text-[10px] text-zinc-500">{f.likes} ♥ · {fmtDate(f.created_at?.slice(0, 10))}</span>
                </div>
                <p className="text-xs text-zinc-400 mt-1.5 leading-relaxed">{f.message}</p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  data-testid={`admin-fan-toggle-${f.id}`}
                  onClick={() => m.mutate({ method: "patch", url: `/fan-messages/${f.id}`, data: { hidden: !f.hidden }, successMsg: f.hidden ? "Pesan ditampilkan" : "Pesan disembunyikan" })}
                  className="px-3 py-1.5 rounded-lg border border-white/15 text-[10px] font-tech uppercase tracking-wider text-zinc-300 hover:border-[var(--brand)] hover:text-[var(--brand)] transition-colors"
                >
                  {f.hidden ? "Tampilkan" : "Sembunyikan"}
                </button>
                <DeleteButton url={`/fan-messages/${f.id}`} label="Pesan" confirmText="Hapus pesan ini secara permanen?" />
              </div>
            </div>
          </div>
        ))}
        {messages.length === 0 && <div className="px-4 py-8 text-center text-sm text-zinc-500 border border-dashed border-white/10 rounded-lg">Belum ada pesan fan.</div>}
      </div>
    </div>
  );
}
