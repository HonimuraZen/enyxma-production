import { Link } from "react-router-dom";
import { Youtube, Twitter, Music2, Instagram, MessageCircle, Mail, Shield } from "lucide-react";
import { useSite } from "@/context/SiteContext";

export default function Footer() {
  const site = useSite();
  const s = site.socials || {};
  const socials = [
    { icon: Youtube, href: s.youtube, label: "YouTube" },
    { icon: Twitter, href: s.twitter, label: "X / Twitter" },
    { icon: Music2, href: s.tiktok, label: "TikTok" },
    { icon: Instagram, href: s.instagram, label: "Instagram" },
    { icon: MessageCircle, href: s.discord, label: "Discord" },
    { icon: Mail, href: s.email ? `mailto:${s.email}` : "", label: "Email" },
  ].filter((x) => x.href);

  return (
    <footer className="relative border-t border-white/10 bg-obsidian overflow-hidden" data-testid="footer">
      <div className="pointer-events-none absolute inset-0 halftone opacity-40" />
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="flex flex-col lg:flex-row justify-between gap-10">
          <div className="max-w-sm">
            <div className="font-jp text-[10px] tracking-[0.35em] text-[var(--brand)] mb-2">{site.jp_name}</div>
            <div className="font-display text-3xl font-black tracking-tight text-zinc-50 mb-3">
              {site.agency_name}
            </div>
            <p className="text-sm text-zinc-400 leading-relaxed">{site.tagline}</p>
          </div>
          <div className="flex gap-14 flex-wrap">
            <div>
              <div className="font-tech text-[10px] tracking-[0.3em] text-zinc-500 uppercase mb-4">Jelajahi</div>
              <div className="flex flex-col gap-2.5">
                {[
                  ["/talents", "Talenta"],
                  ["/news", "Berita"],
                  ["/shop", "Official Goods"],
                  ["/music", "Music"],
                  ["/audition", "Audisi"],
                  ["/community", "Komunitas"],
                ].map(([to, label]) => (
                  <Link key={to} to={to} className="text-sm text-zinc-400 hover:text-[var(--brand)] transition-colors">
                    {label}
                  </Link>
                ))}
              </div>
            </div>
            <div>
              <div className="font-tech text-[10px] tracking-[0.3em] text-zinc-500 uppercase mb-4">Media Sosial</div>
              <div className="flex flex-col gap-2.5">
                {socials.map(({ icon: Icon, href, label }) => (
                  <a
                    key={label}
                    href={href}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-2 text-sm text-zinc-400 hover:text-[var(--brand)] transition-colors"
                  >
                    <Icon size={14} /> {label}
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>
        <div className="mt-12 pt-6 border-t border-white/5 flex flex-col sm:flex-row justify-between gap-3 text-xs text-zinc-500">
          <span>{site.footer_note}</span>
          <Link to="/admin" data-testid="footer-admin-link" className="flex items-center gap-1.5 hover:text-[var(--brand)] transition-colors">
            <Shield size={12} /> Admin CMS
          </Link>
        </div>
      </div>
    </footer>
  );
}
