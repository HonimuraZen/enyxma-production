import { useState } from "react";
import { useAdminList, useAdminMutation, TextField, TextAreaField, ListField, ImageField, ColorField, SwitchField, Modal, DeleteButton, PanelHeader, AddButton, EditButton, Row } from "./AdminShared";
import { fileUrl } from "@/lib/api";

const FIELD_RENDER = {
  text: (f, v, c) => <TextField key={f.key} label={f.label} value={v} onChange={c} placeholder={f.placeholder} />,
  textarea: (f, v, c) => <TextAreaField key={f.key} label={f.label} value={v} onChange={c} rows={f.rows || 4} placeholder={f.placeholder} hint={f.hint} />,
  list: (f, v, c) => <ListField key={f.key} label={f.label} value={v} onChange={c} hint={f.hint} />,
  image: (f, v, c) => <ImageField key={f.key} label={f.label} value={v} onChange={c} />,
  color: (f, v, c) => <ColorField key={f.key} label={f.label} value={v} onChange={c} />,
  switch: (f, v, c) => (
    <Row key={f.key} className="justify-between">
      <span className="admin-label mb-0">{f.label}</span>
      <SwitchField label={f.label} value={!!v} onChange={c} />
    </Row>
  ),
};

export function GenericEditor({ title, subtitle, endpoint, fields, defaults, itemTitle, itemSubtitle, itemImage, addLabel = "Tambah", wide }) {
  const { data: items = [], isLoading } = useAdminList(`/${endpoint}`);
  const m = useAdminMutation();
  const [draft, setDraft] = useState(null);
  const set = (k, v) => setDraft((d) => ({ ...d, [k]: v }));
  const isNew = draft && !draft.id;

  const save = () => {
    m.mutate({
      method: isNew ? "post" : "patch",
      url: isNew ? `/${endpoint}` : `/${endpoint}/${draft.id}`,
      data: draft,
      successMsg: isNew ? "Item ditambahkan" : "Perubahan tersimpan",
    });
    setDraft(null);
  };

  return (
    <div data-testid={`admin-panel-${endpoint}`}>
      <PanelHeader title={title} subtitle={subtitle} action={<AddButton onClick={() => setDraft({ ...defaults })} label={addLabel} />} />

      {isLoading && <div className="font-tech text-xs text-zinc-600 animate-pulse">Memuat…</div>}

      <div className="flex flex-col gap-2.5">
        {items.map((item) => (
          <div key={item.id} className="flex items-center gap-4 px-4 py-3 rounded-lg border border-white/10 bg-panel/70 hover:border-white/20 transition-colors" data-testid={`admin-row-${item.id}`}>
            {itemImage && <img src={fileUrl(itemImage(item))} alt="" className="w-12 h-12 rounded-lg object-cover shrink-0" />}
            <div className="min-w-0 flex-1">
              <div className="text-sm font-semibold text-zinc-100 truncate">{itemTitle(item)}</div>
              {itemSubtitle && <div className="text-xs text-zinc-500 truncate mt-0.5">{itemSubtitle(item)}</div>}
            </div>
            <EditButton onClick={() => setDraft({ ...item })} />
            <DeleteButton url={`/${endpoint}/${item.id}`} label={itemTitle(item)} />
          </div>
        ))}
        {!isLoading && items.length === 0 && <div className="px-4 py-8 text-center text-sm text-zinc-500 border border-dashed border-white/10 rounded-lg">Belum ada data. Klik "{addLabel}" untuk membuat yang pertama.</div>}
      </div>

      <Modal open={!!draft} onClose={() => setDraft(null)} title={isNew ? `${addLabel} Baru` : `Edit — ${itemTitle(draft || {})}`} wide={wide}>
        {draft && (
          <div className="flex flex-col gap-5">
            {fields.map((f) => FIELD_RENDER[f.type || "text"](f, draft[f.key], (v) => set(f.key, v)))}
            <button
              onClick={save}
              disabled={m.isPending}
              data-testid="admin-modal-save"
              className="mt-2 w-full py-3 rounded-full bg-[var(--brand)] text-black font-bold text-sm uppercase tracking-wider hover:brightness-110 transition disabled:opacity-50"
            >
              {m.isPending ? "Menyimpan…" : "Simpan"}
            </button>
          </div>
        )}
      </Modal>
    </div>
  );
}

export function TalentsPanel() {
  return (
    <GenericEditor
      title="Pengelolaan Talenta"
      subtitle="Tambah, ubah, atau hapus profil VTuber. Perubahan langsung tampil di halaman Talenta & Beranda."
      endpoint="talents"
      addLabel="Talenta"
      itemImage={(t) => t.avatar_url}
      itemTitle={(t) => t.name}
      itemSubtitle={(t) => `${t.generation} · ${t.title}`}
      wide
      defaults={{ name: "", jp_name: "", title: "", generation: "GENESIS: 01", theme_color: "#00F0FF", avatar_url: "", bio: "", subscribers: "", debut: "", signature_track: "", youtube_url: "", twitter_url: "", tiktok_url: "", hashtags: [], schedule: [], voice_sample_url: "", featured: true, order: 99, active: true }}
      fields={[
        { key: "name", label: "Nama Panggangan", type: "text", placeholder: "cth. Kiyomi Chrono" },
        { key: "jp_name", label: "Nama Jepang", type: "text", placeholder: "清見クロノ" },
        { key: "title", label: "Gelar / Tipe Karakter", type: "text" },
        { key: "generation", label: "Generasi", type: "text", placeholder: "GENESIS: 01" },
        { key: "avatar_url", label: "Foto Karakter", type: "image" },
        { key: "theme_color", label: "Warna Tema", type: "color" },
        { key: "bio", label: "Bio / Lore", type: "textarea" },
        { key: "subscribers", label: "Jumlah Subscriber", type: "text", placeholder: "cth. 845K" },
        { key: "debut", label: "Tanggal Debut", type: "text", placeholder: "2024.03.15" },
        { key: "signature_track", label: "Signature Track", type: "text" },
        { key: "youtube_url", label: "Link YouTube", type: "text" },
        { key: "twitter_url", label: "Link X / Twitter", type: "text" },
        { key: "tiktok_url", label: "Link TikTok", type: "text" },
        { key: "hashtags", label: "Hashtag Resmi", type: "list", hint: "cth. #KiyoLive" },
        { key: "schedule", label: "Jadwal Streaming Mingguan", type: "list", hint: "cth. Senin 20:00 WIB — Game Night" },
        { key: "order", label: "Urutan Tampil", type: "text" },
        { key: "featured", label: "Tampilkan di Beranda", type: "switch" },
        { key: "active", label: "Status Aktif", type: "switch" },
      ]}
    />
  );
}

export function NewsPanel() {
  return (
    <GenericEditor
      title="Pengelolaan Berita"
      subtitle="Publikasikan pengumuman dan berita terbaru untuk penggemar."
      endpoint="news"
      addLabel="Berita"
      itemImage={(n) => n.image_url}
      itemTitle={(n) => n.title}
      itemSubtitle={(n) => `${n.category} · ${n.date}`}
      wide
      defaults={{ title: "", category: "Pengumuman", excerpt: "", body: "", image_url: "", date: new Date().toISOString().slice(0, 10), read_time: "2 menit", featured: false }}
      fields={[
        { key: "title", label: "Judul Berita", type: "text" },
        { key: "category", label: "Kategori", type: "text", placeholder: "Debut / Merchandise / Live Concert / Audisi / Musik" },
        { key: "image_url", label: "Gambar Utama", type: "image" },
        { key: "excerpt", label: "Ringkasan", type: "textarea", rows: 2 },
        { key: "body", label: "Isi Berita", type: "textarea", rows: 8, hint: "Baris baru = paragraf baru" },
        { key: "date", label: "Tanggal (YYYY-MM-DD)", type: "text" },
        { key: "read_time", label: "Estimasi Waktu Baca", type: "text", placeholder: "2 menit" },
        { key: "featured", label: "Jadikan Spotlight", type: "switch" },
      ]}
    />
  );
}

export function ShopPanel() {
  return (
    <GenericEditor
      title="Pengelolaan Official Goods"
      subtitle="Kelola item merchandise: harga, stok, badge, dan gambar."
      endpoint="products"
      addLabel="Produk"
      itemImage={(p) => p.image_url}
      itemTitle={(p) => p.name}
      itemSubtitle={(p) => `${p.category} · Rp ${Number(p.price || 0).toLocaleString("id-ID")}`}
      wide
      defaults={{ name: "", jp_name: "", price: 0, category: "Goods", badge: "", image_url: "", description: "", stock: 99, sizes: [], featured: true }}
      fields={[
        { key: "name", label: "Nama Produk", type: "text" },
        { key: "jp_name", label: "Nama Jepang", type: "text" },
        { key: "price", label: "Harga (Rp, angka saja)", type: "text" },
        { key: "category", label: "Kategori", type: "text", placeholder: "Apparel / Acrylic / Music & Audio / Accessories" },
        { key: "badge", label: "Badge", type: "text", placeholder: "LIMITED PRE-ORDER / HOT ITEM / READY STOCK" },
        { key: "image_url", label: "Foto Produk", type: "image" },
        { key: "description", label: "Deskripsi", type: "textarea" },
        { key: "stock", label: "Stok", type: "text" },
        { key: "sizes", label: "Pilihan Ukuran", type: "list", hint: "cth. S lalu M lalu L" },
        { key: "featured", label: "Unggulan", type: "switch" },
      ]}
    />
  );
}

export function MusicPanel() {
  return (
    <GenericEditor
      title="Pengelolaan Musik"
      subtitle="Kelola diskografi, single, dan MV resmi."
      endpoint="tracks"
      addLabel="Lagu"
      itemImage={(t) => t.cover_url}
      itemTitle={(t) => t.title}
      itemSubtitle={(t) => `${t.artist} · ${t.ttype} · ${t.duration}`}
      defaults={{ title: "", artist: "VALKYRIE.ID", release_date: new Date().toISOString().slice(0, 10), ttype: "Single", youtube_url: "", spotify_url: "", apple_url: "", cover_url: "", duration: "3:30" }}
      fields={[
        { key: "title", label: "Judul Lagu", type: "text" },
        { key: "artist", label: "Artis", type: "text" },
        { key: "release_date", label: "Tanggal Rilis (YYYY-MM-DD)", type: "text" },
        { key: "ttype", label: "Tipe (MV / Single / Album)", type: "text" },
        { key: "cover_url", label: "Sampul", type: "image" },
        { key: "duration", label: "Durasi", type: "text", placeholder: "3:30" },
        { key: "youtube_url", label: "Link YouTube MV", type: "text" },
        { key: "spotify_url", label: "Link Spotify", type: "text" },
        { key: "apple_url", label: "Link Apple Music", type: "text" },
      ]}
    />
  );
}
