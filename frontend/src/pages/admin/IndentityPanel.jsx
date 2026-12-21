import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { useAdminMutation } from "./AdminShared";
import { TextField, TextAreaField, ListField, ImageField, ColorField, SaveBar, PanelHeader } from "./AdminShared";

export default function IdentityPanel() {
  const m = useAdminMutation();
  const { data: settings } = useQuery({ queryKey: ["settings"], queryFn: async () => (await api.get("/settings")).data });
  const [form, setForm] = useState(null);
  useEffect(() => {
    if (settings && !form) setForm({ ...settings, stats: (settings.stats || []).map((s) => `${s.value}|${s.label}`) });
  }, [settings, form]);
  if (!form) return <div className="font-tech text-xs text-zinc-600 animate-pulse">Memuat…</div>;

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));
  const social = (k, v) => setForm((f) => ({ ...f, socials: { ...f.socials, [k]: v } }));

  return (
    <div data-testid="admin-identity-panel">
      <PanelHeader
        title="Identitas & Tema Website"
        subtitle="Nama agensi, logo, background hero, warna tema, marquee, dan teks halaman — semua bisa diubah di sini tanpa coding."
      />
      <div className="flex flex-col gap-8">
        <section className="panel-card flex flex-col gap-5">
          <h3 className="font-tech text-[10px] tracking-[0.25em] uppercase text-[var(--brand)]">Branding</h3>
          <TextField label="Nama Agensi" value={form.agency_name} onChange={(v) => set("agency_name", v)} />
          <TextField label="Nama Jepang" value={form.jp_name} onChange={(v) => set("jp_name", v)} />
          <TextField label="Tagline" value={form.tagline} onChange={(v) => set("tagline", v)} />
          <TextAreaField label="Sub-tagline" value={form.sub_tagline} onChange={(v) => set("sub_tagline", v)} rows={2} />
          <ImageField label="Logo (tampil di navbar & favicon)" value={form.logo_url} onChange={(v) => set("logo_url", v)} />
        </section>

        <section className="panel-card flex flex-col gap-5">
          <h3 className="font-tech text-[10px] tracking-[0.25em] uppercase text-[var(--brand)]">Hero Beranda</h3>
          <TextField label="Kicker kecil di atas judul" value={form.hero_kicker} onChange={(v) => set("hero_kicker", v)} />
          <ListField label="Judul Hero (per baris = satu baris teks)" value={form.hero_title_lines} onChange={(v) => set("hero_title_lines", v)} />
          <TextAreaField label="Sub-judul Hero" value={form.hero_sub} onChange={(v) => set("hero_sub", v)} rows={2} />
          <ImageField label="Background Hero" value={form.hero_bg_url} onChange={(v) => set("hero_bg_url", v)} />
          <TextField label="Teks Marquee (pisahkan bagian dengan //)" value={form.marquee_text} onChange={(v) => set("marquee_text", v)} />
          <ListField label="Statistik Strip (format: Nilai|Label)" value={form.stats} onChange={(v) => set("stats", v)} hint="cth. 1.2M+|Total Fans" />
        </section>

        <section className="panel-card flex flex-col gap-5">
          <h3 className="font-tech text-[10px] tracking-[0.25em] uppercase text-[var(--brand)]">Warna Tema</h3>
          <div className="grid sm:grid-cols-2 gap-5">
            <ColorField label="Warna Utama (aksen neon)" value={form.primary_color} onChange={(v) => set("primary_color", v)} />
            <ColorField label="Warna Sekunder (aksen merah)" value={form.secondary_color} onChange={(v) => set("secondary_color", v)} />
          </div>
          <p className="text-[11px] text-zinc-600">Warna langsung dipakai di seluruh halaman: tombol, garis, badge, hingga efek glow.</p>
        </section>

        <section className="panel-card flex flex-col gap-5">
          <h3 className="font-tech text-[10px] tracking-[0.25em] uppercase text-[var(--brand)]">Tentang & Kontak</h3>
          <TextField label="Judul Bagian Tentang" value={form.about_title} onChange={(v) => set("about_title", v)} />
          <TextAreaField label="Teks Tentang Agensi" value={form.about_text} onChange={(v) => set("about_text", v)} />
          <div className="grid sm:grid-cols-2 gap-5">
            <TextField label="YouTube" value={form.socials?.youtube} onChange={(v) => social("youtube", v)} />
            <TextField label="X / Twitter" value={form.socials?.twitter} onChange={(v) => social("twitter", v)} />
            <TextField label="TikTok" value={form.socials?.tiktok} onChange={(v) => social("tiktok", v)} />
            <TextField label="Instagram" value={form.socials?.instagram} onChange={(v) => social("instagram", v)} />
            <TextField label="Discord" value={form.socials?.discord} onChange={(v) => social("discord", v)} />
            <TextField label="Email Manajemen" value={form.socials?.email} onChange={(v) => social("email", v)} />
          </div>
          <TextField label="Catatan Footer" value={form.footer_note} onChange={(v) => set("footer_note", v)} />
        </section>

        <SaveBar
          onSave={() => {
            const payload = { ...form, stats: form.stats.map((s) => { const [value, ...rest] = String(s).split("|"); return { value: (value || "").trim(), label: rest.join("|").trim() }; }) };
            m.mutate({ method: "patch", url: "/settings", data: payload, successMsg: "Identitas website diperbarui" });
          }}
          saving={m.isPending}
        />
      </div>
    </div>
  );
}
