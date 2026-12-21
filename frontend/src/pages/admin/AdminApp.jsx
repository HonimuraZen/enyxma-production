import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@clerk/react";
import { useQuery } from "@tanstack/react-query";
import { LayoutDashboard, Users, Mic2, Newspaper, ShoppingBag, Music, UserCheck, MessageSquareHeart, Settings2, LogIn, ShieldAlert } from "lucide-react";
import { api } from "@/lib/api";
import OverviewPanel from "./OverviewPanel";
import IdentityPanel from "./IndentityPanel";
import { TalentsPanel } from "./ContentPanels";
import { NewsPanel, ShopPanel, MusicPanel } from "./ContentPanels";
import AuditionPanel from "./AuditionPanel";
import FanwallPanel from "./FanwallPanel";
import UsersPanel from "./UsersPanel";

const TABS = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "identity", label: "Identitas & Tema", icon: Settings2 },
  { id: "talents", label: "Talenta", icon: Mic2 },
  { id: "news", label: "Berita", icon: Newspaper },
  { id: "shop", label: "Goods", icon: ShoppingBag },
  { id: "music", label: "Musik", icon: Music },
  { id: "audition", label: "Audisi", icon: UserCheck },
  { id: "fanwall", label: "Pesan Fan", icon: MessageSquareHeart },
  { id: "users", label: "Pengguna", icon: Users },
];

export default function AdminApp() {
  const { isLoaded, isSignedIn, getToken } = useAuth();
  const navigate = useNavigate();
  const [tab, setTab] = useState("overview");
  const [role, setRole] = useState(null);

  useEffect(() => {
    let live = true;
    const check = async () => {
      if (!isSignedIn) return setRole("guest");
      try {
        const token = await getToken();
        const res = await api.get("/me", { headers: { Authorization: `Bearer ${token}` } });
        live && setRole(res.data.role);
      } catch {
        live && setRole("guest");
      }
    };
    if (isLoaded) check();
    return () => { live = false; };
  }, [isLoaded, isSignedIn, getToken]);

  if (!isLoaded || !role)
    return (
      <main className="min-h-screen flex items-center justify-center bg-void">
        <div className="font-tech text-xs tracking-[0.3em] uppercase text-zinc-500 animate-pulse">Memuat panel admin…</div>
      </main>
    );

  if (role === "guest")
    return (
      <main className="min-h-screen flex items-center justify-center bg-void px-4" data-testid="admin-signin-gate">
        <div className="max-w-sm w-full panel-card text-center py-12 flex flex-col items-center gap-4">
          <LogIn size={30} className="text-[var(--brand)]" />
          <h1 className="font-display font-bold text-2xl text-zinc-50">Admin CMS</h1>
          <p className="text-sm text-zinc-400">Masuk dengan akun admin untuk mengelola seluruh isi website — tanpa coding.</p>
          <button onClick={() => navigate("/sign-in?redirect=/admin")} data-testid="admin-gate-signin" className="mt-2 px-6 py-3 rounded-full bg-[var(--brand)] text-black font-bold text-xs uppercase tracking-wider hover:brightness-110 transition">
            Masuk Sekarang
          </button>
        </div>
      </main>
    );

  if (role !== "admin")
    return (
      <main className="min-h-screen flex items-center justify-center bg-void px-4" data-testid="admin-denied">
        <div className="max-w-sm w-full panel-card text-center py-12 flex flex-col items-center gap-4">
          <ShieldAlert size={30} className="text-[var(--brand2)]" />
          <h1 className="font-display font-bold text-2xl text-zinc-50">Akses Ditolak</h1>
          <p className="text-sm text-zinc-400">Akun ini belum memiliki peran admin. Email admin ditetapkan otomatis pada login pertama sesuai konfigurasi situs.</p>
        </div>
      </main>
    );

  return (
    <main className="min-h-screen bg-void pt-20 pb-16" data-testid="admin-app">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8 pt-6">
          <div className="font-mono text-[10px] tracking-[0.3em] uppercase text-[var(--brand)] mb-2">Valkyrie Control Center</div>
          <h1 className="font-display font-black uppercase tracking-tight text-3xl text-zinc-50">Admin CMS</h1>
        </div>
        <div className="flex flex-col lg:flex-row gap-8">
          <nav className="lg:w-52 shrink-0 flex lg:flex-col gap-1.5 overflow-x-auto lg:overflow-visible pb-2 lg:pb-0" data-testid="admin-tabs">
            {TABS.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                onClick={() => setTab(id)}
                data-testid={`admin-tab-${id}`}
                className={`flex items-center gap-2.5 px-4 py-2.5 rounded-lg border text-xs font-tech uppercase tracking-[0.15em] whitespace-nowrap transition-all ${
                  tab === id ? "border-[var(--brand)]/60 text-[var(--brand)] bg-[var(--brand)]/10" : "border-white/10 text-zinc-400 hover:text-zinc-100 hover:border-white/25"
                }`}
              >
                <Icon size={14} /> {label}
              </button>
            ))}
          </nav>
          <div className="flex-1 min-w-0">
            {tab === "overview" && <OverviewPanel setTab={setTab} />}
            {tab === "identity" && <IdentityPanel />}
            {tab === "talents" && <TalentsPanel />}
            {tab === "news" && <NewsPanel />}
            {tab === "shop" && <ShopPanel />}
            {tab === "music" && <MusicPanel />}
            {tab === "audition" && <AuditionPanel />}
            {tab === "fanwall" && <FanwallPanel />}
            {tab === "users" && <UsersPanel />}
          </div>
        </div>
      </div>
    </main>
  );
}
