import { useEffect, useState } from "react";
import { useAuth } from "@clerk/react";
import { useQuery } from "@tanstack/react-query";
import { Mic2, Newspaper, ShoppingBag, Music, UserCheck, MessageSquareHeart, FolderOpen } from "lucide-react";
import { api, fileUrl } from "@/lib/api";
import { useSite } from "@/context/SiteContext";
import { useAdminMutation, SwitchField, SaveBar } from "./AdminShared";

export default function OverviewPanel({ setTab }) {
  const site = useSite();
  const { getToken } = useAuth();
  const counts = useQuery({
    queryKey: ["admin-overview"],
    queryFn: async () => {
      const token = await getToken();
      const h = { Authorization: `Bearer ${token}` };
      const [talents, news, products, tracks, apps, fans] = await Promise.all([
        api.get("/talents"), api.get("/news"), api.get("/products"), api.get("/tracks"),
        api.get("/audition-apps", { headers: h }), api.get("/fan-messages?limit=100", { headers: h }),
      ]);
      return { talents: talents.data.length, news: news.data.length, products: products.data.length, tracks: tracks.data.length, apps: apps.data.length, fans: fans.data.length };
    },
  });

  const cards = [
    { label: "Talenta Aktif", value: counts.data?.talents, icon: Mic2, tab: "talents" },
    { label: "Berita", value: counts.data?.news, icon: Newspaper, tab: "news" },
    { label: "Produk Goods", value: counts.data?.products, icon: ShoppingBag, tab: "shop" },
    { label: "Lagu / MV", value: counts.data?.tracks, icon: Music, tab: "music" },
    { label: "Pendaftar Audisi", value: counts.data?.apps, icon: UserCheck, tab: "audition" },
    { label: "Pesan Fan", value: counts.data?.fans, icon: MessageSquareHeart, tab: "fanwall" },
  ];

  return (
    <div data-testid="admin-overview">
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
        {cards.map(({ label, value, icon: Icon, tab: t }) => (
          <button
            key={label}
            onClick={() => setTab(t)}
            data-testid={`admin-overview-card-${t}`}
            className="panel-card text-left hover:border-[var(--brand)]/50 transition-colors flex items-center gap-4"
          >
            <span className="p-2.5 rounded-lg bg-[var(--brand)]/10 border border-[var(--brand)]/30 text-[var(--brand)]"><Icon size={17} /></span>
            <div>
              <div className="font-display font-black text-2xl text-zinc-50">{value ?? "—"}</div>
              <div className="font-tech text-[9px] tracking-[0.2em] uppercase text-zinc-500 mt-0.5">{label}</div>
            </div>
          </button>
        ))}
      </div>

      <div className="panel-card mt-6">
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <div className="flex items-center gap-3">
            <FolderOpen size={17} className="text-[var(--brand)]" />
            <div>
              <div className="text-sm font-semibold text-zinc-100">Identitas Situs Aktif</div>
              <div className="text-xs text-zinc-500 mt-0.5">{site.agency_name} — {site.tagline}</div>
            </div>
          </div>
          <button onClick={() => setTab("identity")} data-testid="admin-overview-goto-identity" className="px-4 py-2 rounded-full border border-[var(--brand)]/50 text-[var(--brand)] font-tech text-[10px] uppercase tracking-[0.2em] hover:bg-[var(--brand)]/10 transition">
            Ubah Identitas & Tema
          </button>
        </div>
        {site.logo_url && <img src={fileUrl(site.logo_url)} alt="logo" className="mt-4 h-10 rounded" />}
      </div>

      <p className="mt-6 text-xs text-zinc-600 leading-relaxed">
        Selamat datang di pusat kendali. Semua yang diubah di sini — nama agensi, logo, background, warna tema, talenta, berita, goods, musik, hingga status audisi — langsung diperbarui di seluruh website tanpa perlu coding.
      </p>
    </div>
  );
}
