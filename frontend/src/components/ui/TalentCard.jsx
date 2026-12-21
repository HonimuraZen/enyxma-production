import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Youtube, Twitter, Music2 } from "lucide-react";
import { fileUrl } from "@/lib/api";

export default function TalentCard({ talent, index = 0 }) {
  const c = talent.theme_color || "#00F0FF";
  return (
    <motion.div
      initial={{ opacity: 0, y: 34 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.65, delay: (index % 4) * 0.09, ease: [0.16, 1, 0.3, 1] }}
      className="group"
    >
      <Link
        to={`/talents/${talent.id}`}
        data-testid={`talent-card-${talent.name?.replace(/\s+/g, "-").toLowerCase()}`}
        className="hud-corners block relative overflow-hidden rounded-xl border border-white/10 bg-panel transition-all duration-300 group-hover:border-[var(--tcolor)]"
        style={{ "--tcolor": c }}
      >
        <div className="relative aspect-[3/4] overflow-hidden">
          <img
            src={fileUrl(talent.avatar_url)}
            alt={talent.name}
            loading="lazy"
            className="w-full h-full object-cover transition-all duration-700 group-hover:scale-[1.06]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#06070B] via-transparent to-transparent" />
          <div
            className="absolute top-3 left-3 px-2.5 py-1 rounded border font-tech text-[9px] tracking-[0.2em] uppercase backdrop-blur-sm"
            style={{ borderColor: c + "80", color: c, background: "rgba(6,7,11,0.55)" }}
          >
            {talent.generation}
          </div>
          <div className="absolute inset-x-0 bottom-0 p-4">
            <div className="font-jp text-[10px] tracking-[0.25em] opacity-0 group-hover:opacity-80 transition-opacity duration-300" style={{ color: c }}>
              {talent.jp_name}
            </div>
            <h3 className="font-display font-extrabold text-xl tracking-tight text-zinc-50 leading-tight mt-0.5">
              {talent.name}
            </h3>
            <p className="text-[11px] text-zinc-400 mt-1 line-clamp-1">{talent.title}</p>
            <div className="flex items-center gap-2.5 mt-3 opacity-0 group-hover:opacity-100 -translate-y-1 group-hover:translate-y-0 transition-all duration-300">
              {[["youtube", Youtube], ["twitter", Twitter], ["tiktok", Music2]].map(([key, Icon]) =>
                talent[`${key}_url`] ? (
                  <a
                    key={key}
                    href={talent[`${key}_url`]}
                    target="_blank"
                    rel="noreferrer"
                    onClick={(e) => e.stopPropagation()}
                    className="p-1.5 rounded-full border border-white/20 text-zinc-300 hover:border-[var(--tcolor)] hover:text-[var(--tcolor)] transition-colors"
                  >
                    <Icon size={12} />
                  </a>
                ) : null
              )}
              {talent.subscribers && (
                <span className="ml-auto font-tech text-[10px] text-zinc-400">{talent.subscribers} subs</span>
              )}
            </div>
          </div>
        </div>
        <div className="absolute inset-x-0 top-0 h-[3px] scale-x-0 group-hover:scale-x-100 origin-left transition-transform duration-500" style={{ background: c }} />
      </Link>
    </motion.div>
  );
}
