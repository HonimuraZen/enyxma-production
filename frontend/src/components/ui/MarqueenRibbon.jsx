import Marquee from "react-fast-marquee";
import { useSite } from "@/context/SiteContext";

export default function MarqueeRibbon({ reverse = false }) {
  const site = useSite();
  const text = site.marquee_text || "VIRTUAL TALENT AGENCY // ON AIR 24/7 //";
  const parts = text.split("//").map((p) => p.trim()).filter(Boolean);
  return (
    <div className="relative border-y border-white/10 bg-obsidian/80 py-3.5 overflow-hidden" data-testid="marquee-ribbon">
      <Marquee speed={55} gradient gradientColor="#06070B" gradientWidth={120} direction={reverse ? "right" : "left"}>
        {parts.map((p, i) => (
          <span key={i} className="flex items-center">
            <span className="font-tech text-xs sm:text-sm tracking-[0.25em] text-zinc-400 uppercase px-6">{p}</span>
            <span className="text-[var(--brand2)] text-[10px]">◆</span>
          </span>
        ))}
      </Marquee>
    </div>
  );
}
