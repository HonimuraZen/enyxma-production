import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Radio } from "lucide-react";
import { api } from "@/lib/api";
import TalentCard from "@/components/TalentCard";
import { Reveal } from "@/components/Reveal";
import { KineticTitle } from "@/components/Reveal";

export default function Talents() {
  const { data: talents = [], isLoading } = useQuery({ queryKey: ["talents"], queryFn: async () => (await api.get("/talents")).data });
  const [gen, setGen] = useState("all");
  const generations = ["all", ...Array.from(new Set(talents.map((t) => t.generation)))];
  const filtered = gen === "all" ? talents : talents.filter((t) => t.generation === gen);

  return (
    <main className="pt-28 pb-24 min-h-screen" data-testid="talents-page">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="relative mb-10">
          <div className="flex items-center gap-3 mb-4">
            <span className="h-px w-8 bg-[var(--brand)]" />
            <span className="font-mono text-[11px] tracking-[0.3em] text-[var(--brand)] uppercase">Talent Roster</span>
          </div>
          <KineticTitle lines={["Talenta & Member"]} className="font-display font-black uppercase tracking-tighter text-4xl sm:text-5xl lg:text-6xl text-zinc-50" />
          <span aria-hidden className="pointer-events-none select-none absolute -top-6 right-0 font-jp text-[6rem] sm:text-[9rem] font-black leading-none text-white/[0.04]">
            タレント
          </span>
        </div>

        <Reveal className="flex flex-wrap gap-2.5 mb-10">
          {generations.map((g) => (
            <button
              key={g}
              data-testid={`talents-filter-${g.replace(/[^a-z0-9]+/gi, "-").toLowerCase()}`}
              onClick={() => setGen(g)}
              className={`px-4 py-2 rounded-full border font-tech text-[11px] tracking-[0.18em] uppercase transition-all duration-200 ${
                gen === g
                  ? "border-[var(--brand)] text-[var(--brand)] bg-[var(--brand)]/10"
                  : "border-white/15 text-zinc-400 hover:text-zinc-100 hover:border-white/35"
              }`}
            >
              {g === "all" ? "Semua Talenta" : g}
            </button>
          ))}
          <span className="ml-auto hidden sm:flex items-center gap-2 font-tech text-[11px] tracking-[0.2em] uppercase text-zinc-500">
            <Radio size={12} className="text-[var(--brand2)]" /> {filtered.length} Talenta Aktif
          </span>
        </Reveal>

        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="aspect-[3/4] rounded-xl bg-panel border border-white/10 animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8" data-testid="talents-grid">
            {filtered.map((t, i) => (
              <TalentCard key={t.id} talent={t} index={i} />
            ))}
          </div>
        )}

        {!isLoading && filtered.length === 0 && (
          <p className="text-sm text-zinc-500">Belum ada talenta pada generasi ini.</p>
        )}
      </div>
    </main>
  );
}
