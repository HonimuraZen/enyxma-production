import { useEffect, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, ShoppingBag, X, UserRound } from "lucide-react";
import { Show, UserButton } from "@clerk/react";
import { useSite } from "@/context/SiteContext";
import { useCart } from "@/context/CartContext";
import { fileUrl } from "@/lib/api";

const LINKS = [
  { to: "/", label: "Beranda" },
  { to: "/talents", label: "Talenta" },
  { to: "/news", label: "Berita" },
  { to: "/shop", label: "Goods" },
  { to: "/music", label: "Music" },
  { to: "/audition", label: "Audisi" },
  { to: "/community", label: "Komunitas" },
];

export default function Navbar() {
  const site = useSite();
  const cart = useCart();
  const navigate = useNavigate();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const logo = site.logo_url ? fileUrl(site.logo_url) : "/logo.svg";

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ${
        scrolled ? "glass border-b border-white/10 py-2.5" : "bg-transparent py-4"
      }`}
      data-testid="navbar"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
        <Link to="/" className="flex items-center gap-2.5 shrink-0" data-testid="nav-logo">
          <img src={logo} alt={site.agency_name || "logo"} className="h-8 w-8 rounded-md object-cover" />
          <span className="font-display font-extrabold tracking-tight text-lg text-zinc-50">
            {site.agency_name || ""}
          </span>
        </Link>

        <nav className="hidden lg:flex items-center gap-6">
          {LINKS.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              data-testid={`nav-link-${l.label.toLowerCase()}`}
              className={({ isActive }) =>
                `relative font-tech text-[11px] tracking-[0.22em] uppercase transition-colors duration-200 pb-1 ${
                  isActive ? "text-[var(--brand)]" : "text-zinc-400 hover:text-zinc-100"
                }`
              }
            >
              {l.label}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-2.5">
          <button
            data-testid="nav-cart-button"
            onClick={() => cart.setOpen(true)}
            className="relative p-2.5 rounded-full border border-white/15 text-zinc-300 hover:text-[var(--brand)] hover:border-[var(--brand)]/60 transition-colors"
            aria-label="Keranjang belanja"
          >
            <ShoppingBag size={17} />
            {cart.count > 0 && (
              <span
                data-testid="nav-cart-count"
                className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[var(--brand2)] text-white text-[10px] font-bold flex items-center justify-center"
              >
                {cart.count}
              </span>
            )}
          </button>

          <Show when="signed-in">
            <div data-testid="nav-user-button" className="rounded-full">
              <UserButton afterSignOutUrl="/" />
            </div>
          </Show>
          <Show when="signed-out">
            <button
              data-testid="nav-signin-button"
              onClick={() => navigate("/sign-in")}
              className="hidden sm:flex items-center gap-2 px-4 py-2 rounded-full bg-[var(--brand)] text-black text-xs font-bold uppercase tracking-wider hover:brightness-110 transition"
            >
              <UserRound size={14} /> Masuk
            </button>
          </Show>

          <button
            data-testid="nav-mobile-toggle"
            className="lg:hidden p-2.5 rounded-full border border-white/15 text-zinc-300"
            onClick={() => setOpen(!open)}
            aria-label="Menu"
          >
            {open ? <X size={17} /> : <Menu size={17} />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <motion.nav
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="lg:hidden glass border-b border-white/10 overflow-hidden"
            data-testid="nav-mobile-menu"
          >
            <div className="px-6 py-4 flex flex-col gap-1">
              {LINKS.map((l) => (
                <NavLink
                  key={l.to}
                  to={l.to}
                  onClick={() => setOpen(false)}
                  className={({ isActive }) =>
                    `py-2.5 font-tech text-xs tracking-[0.22em] uppercase ${
                      isActive ? "text-[var(--brand)]" : "text-zinc-300"
                    }`
                  }
                >
                  {l.label}
                </NavLink>
              ))}
              <Show when="signed-out">
                <button
                  data-testid="nav-mobile-signin"
                  onClick={() => navigate("/sign-in")}
                  className="mt-2 px-4 py-2.5 rounded-full bg-[var(--brand)] text-black text-xs font-bold uppercase tracking-wider"
                >
                  Masuk
                </button>
              </Show>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
