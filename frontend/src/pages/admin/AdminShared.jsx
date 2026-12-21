import { useState } from "react";
import { useAuth } from "@clerk/react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Pencil, Plus, Trash2, X, Save, Upload, Link2 } from "lucide-react";
import { toast } from "sonner";
import { api, fileUrl } from "@/lib/api";

export async function adminFetch(getToken, method, url, data = null) {
  const token = await getToken();
  return api.request({ method, url, data, headers: { Authorization: `Bearer ${token}` } });
}

export function useAdminMutation({ invalidates = true, onDone } = {}) {
  const { getToken } = useAuth();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ method = "post", url, data }) => {
      const res = await adminFetch(getToken, method, url, data);
      return res.data;
    },
    onSuccess: (res, vars) => {
      if (invalidates) qc.invalidateQueries();
      toast.success(vars.successMsg || "Tersimpan");
      onDone && onDone(res);
    },
    onError: (e) => toast.error(e.response?.data?.detail || "Gagal menyimpan"),
  });
}

export function useAdminList(url, enabled = true) {
  const { getToken } = useAuth();
  return useQuery({
    queryKey: [url],
    queryFn: async () => (await adminFetch(getToken, "get", url)).data,
    enabled,
  });
}

export function Row({ children, className = "" }) {
  return <div className={`flex flex-col gap-4 sm:flex-row sm:items-center ${className}`}>{children}</div>;
}

export function TextField({ label, value, onChange, placeholder = "", type = "text", className = "" }) {
  return (
    <label className={`block ${className}`}>
      <span className="admin-label">{label}</span>
      <input type={type} value={value ?? ""} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} data-testid={`admin-input-${label.replace(/[^a-z0-9]+/gi, "-").toLowerCase()}`} className="admin-input" />
    </label>
  );
}

export function TextAreaField({ label, value, onChange, rows = 4, placeholder = "", hint }) {
  return (
    <label className="block">
      <span className="admin-label">{label}</span>
      <textarea value={value ?? ""} onChange={(e) => onChange(e.target.value)} rows={rows} placeholder={placeholder} data-testid={`admin-input-${label.replace(/[^a-z0-9]+/gi, "-").toLowerCase()}`} className="admin-input resize-none" />
      {hint && <span className="text-[10px] text-zinc-600 mt-1 block">{hint}</span>}
    </label>
  );
}

export function ListField({ label, value, onChange, hint }) {
  const lines = Array.isArray(value) ? value : [];
  return (
    <label className="block">
      <span className="admin-label">{label} <span className="text-zinc-600 normal-case tracking-normal">(satu baris = satu item)</span></span>
      <textarea
        value={lines.join("\n")}
        onChange={(e) => onChange(e.target.value.split("\n").map((s) => s.trim()).filter(Boolean))}
        rows={Math.max(2, lines.length + 1)}
        data-testid={`admin-input-${label.replace(/[^a-z0-9]+/gi, "-").toLowerCase()}`}
        className="admin-input resize-none"
      />
      {hint && <span className="text-[10px] text-zinc-600 mt-1 block">{hint}</span>}
    </label>
  );
}

export function SwitchField({ label, value, onChange }) {
  return (
    <button
      type="button"
      data-testid={`admin-switch-${label.replace(/[^a-z0-9]+/gi, "-").toLowerCase()}`}
      onClick={() => onChange(!value)}
      className={`relative w-12 h-7 rounded-full transition-colors shrink-0 ${value ? "bg-[var(--brand)]" : "bg-white/15"}`}
      aria-pressed={value}
    >
      <span className={`absolute top-1 w-5 h-5 rounded-full bg-white transition-all ${value ? "left-6" : "left-1"}`} />
    </button>
  );
}

export function ColorField({ label, value, onChange }) {
  return (
    <label className="block">
      <span className="admin-label">{label}</span>
      <div className="flex items-center gap-2.5">
        <input type="color" value={value || "#000000"} onChange={(e) => onChange(e.target.value)} className="w-11 h-10 rounded-lg border border-white/15 bg-void cursor-pointer" data-testid={`admin-color-${label.replace(/[^a-z0-9]+/gi, "-").toLowerCase()}`} />
        <input value={value ?? ""} onChange={(e) => onChange(e.target.value)} className="admin-input font-tech text-xs" />
      </div>
    </label>
  );
}

export function ImageField({ label, value, onChange }) {
  const { getToken } = useAuth();
  const [busy, setBusy] = useState(false);
  const [showUrl, setShowUrl] = useState(false);

  const upload = async (file) => {
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) return toast.error("Maksimal 10MB");
    setBusy(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const token = await getToken();
      const res = await fetch(`${process.env.REACT_APP_BACKEND_URL}/api/upload`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: fd,
      });
      if (!res.ok) throw new Error((await res.json()).detail || "Upload gagal");
      const record = await res.json();
      onChange(record.storage_path);
      toast.success("Gambar terunggah");
    } catch (e) {
      toast.error(e.message || "Upload gagal");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div>
      <span className="admin-label">{label}</span>
      <div className="flex items-center gap-3">
        <div className="w-20 h-20 rounded-lg border border-white/15 bg-void overflow-hidden shrink-0 flex items-center justify-center">
          {value ? <img src={fileUrl(value)} alt="" className="w-full h-full object-cover" data-testid={`admin-image-preview-${label.replace(/[^a-z0-9]+/gi, "-").toLowerCase()}`} /> : <span className="font-tech text-[9px] text-zinc-600">KOSONG</span>}
        </div>
        <div className="flex flex-col gap-2">
          <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-white/15 text-xs text-zinc-200 hover:border-[var(--brand)] cursor-pointer transition-colors w-fit">
            <Upload size={13} /> {busy ? "Mengunggah…" : "Unggah Gambar"}
            <input type="file" accept="image/*" hidden onChange={(e) => upload(e.target.files?.[0])} data-testid={`admin-upload-${label.replace(/[^a-z0-9]+/gi, "-").toLowerCase()}`} />
          </label>
          <button type="button" onClick={() => setShowUrl(!showUrl)} className="inline-flex items-center gap-2 text-[10px] font-tech uppercase tracking-[0.15em] text-zinc-500 hover:text-[var(--brand)] w-fit">
            <Link2 size={11} /> {showUrl ? "Tutup URL" : "Pakai URL"}
          </button>
          {showUrl && <input value={value ?? ""} onChange={(e) => onChange(e.target.value)} placeholder="https://…" className="admin-input font-tech text-xs" />}
        </div>
        {value && (
          <button type="button" onClick={() => onChange("")} className="ml-auto text-zinc-600 hover:text-[var(--brand2)]" title="Hapus gambar">
            <Trash2 size={14} />
          </button>
        )}
      </div>
    </div>
  );
}

export function Modal({ open, onClose, title, children, wide = false }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[70] bg-black/75 backdrop-blur-sm flex items-start sm:items-center justify-center p-0 sm:p-6 overflow-y-auto" onClick={onClose} data-testid="admin-modal-overlay">
      <div onClick={(e) => e.stopPropagation()} className={`w-full ${wide ? "max-w-3xl" : "max-w-xl"} bg-obsidian border border-white/10 rounded-t-2xl sm:rounded-2xl p-6 sm:p-8 my-0 sm:my-8`} data-testid="admin-modal">
        <div className="flex items-center justify-between mb-6">
          <h3 className="font-display font-bold text-lg text-zinc-50">{title}</h3>
          <button onClick={onClose} data-testid="admin-modal-close" className="p-2 rounded-full border border-white/10 text-zinc-400 hover:text-zinc-100"><X size={15} /></button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function DeleteButton({ url, label = "Item", confirmText = "Hapus item ini secara permanen?" }) {
  const m = useAdminMutation({ onDone: () => {} });
  return (
    <button
      data-testid="admin-delete-button"
      onClick={() => {
        if (window.confirm(confirmText)) m.mutate({ method: "delete", url, successMsg: `${label} dihapus` });
      }}
      className="p-2 rounded-lg border border-white/10 text-zinc-500 hover:text-[var(--brand2)] hover:border-[var(--brand2)]/50 transition-colors"
      title={`Hapus ${label}`}
    >
      <Trash2 size={14} />
    </button>
  );
}

export function PanelHeader({ title, subtitle, action }) {
  return (
    <div className="flex items-start justify-between gap-4 mb-6 flex-wrap">
      <div>
        <h2 className="font-display font-bold text-xl text-zinc-50">{title}</h2>
        {subtitle && <p className="text-xs text-zinc-500 mt-1">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

export const AddButton = ({ onClick, label = "Tambah" }) => (
  <button onClick={onClick} data-testid="admin-add-button" className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[var(--brand)] text-black font-bold text-xs uppercase tracking-wider hover:brightness-110 transition">
    <Plus size={14} /> {label}
  </button>
);

export const EditButton = ({ onClick }) => (
  <button data-testid="admin-edit-button" onClick={onClick} className="p-2 rounded-lg border border-white/10 text-zinc-400 hover:text-[var(--brand)] hover:border-[var(--brand)]/50 transition-colors" title="Edit">
    <Pencil size={14} />
  </button>
);

export function SaveBar({ onSave, saving }) {
  return (
    <div className="sticky bottom-4 z-10 mt-6">
      <div className="flex items-center justify-between gap-4 glass border border-[var(--brand)]/40 rounded-xl px-5 py-3.5">
        <span className="font-tech text-[10px] tracking-[0.2em] uppercase text-zinc-400">Perubahan langsung tampil di seluruh website</span>
        <button onClick={onSave} disabled={saving} data-testid="admin-save-button" className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[var(--brand)] text-black font-bold text-xs uppercase tracking-wider hover:brightness-110 transition disabled:opacity-50">
          <Save size={14} /> {saving ? "Menyimpan…" : "Simpan Perubahan"}
        </button>
      </div>
    </div>
  );
}
