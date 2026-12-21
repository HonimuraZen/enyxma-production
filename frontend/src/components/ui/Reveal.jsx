import { motion } from "framer-motion";

export function KineticTitle({ lines, className = "", delay = 0.25 }) {
  return (
    <h1 className={className}>
      {lines.map((l, i) => (
        <span key={i} className="block overflow-hidden pb-[0.08em] -mb-[0.08em]">
          <motion.span
            className="block will-change-transform"
            initial={{ y: "115%", opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.95, delay: delay + i * 0.15, ease: [0.16, 1, 0.3, 1] }}
          >
            {l}
          </motion.span>
        </span>
      ))}
    </h1>
  );
}

export function Reveal({ children, delay = 0, y = 28, className = "" }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.7, delay, ease: [0.16, 1, 0.3, 1] }}
    >
      {children}
    </motion.div>
  );
}

export function SectionHeading({ kicker, kanji, title, right }) {
  return (
    <Reveal className="relative mb-10 sm:mb-14">
      <div className="flex items-end justify-between gap-6 flex-wrap">
        <div>
          <div className="flex items-center gap-3 mb-3">
            <span className="h-px w-8 bg-[var(--brand)] inline-block" />
            <span className="font-mono text-[11px] tracking-[0.3em] text-[var(--brand)] uppercase">{kicker}</span>
          </div>
          <h2 className="font-display text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight uppercase text-zinc-50">
            {title}
          </h2>
        </div>
        {right}
      </div>
      {kanji && (
        <span
          aria-hidden
          className="pointer-events-none select-none absolute -top-8 right-0 font-jp text-[5.5rem] sm:text-[8rem] font-black leading-none text-white/[0.04]"
        >
          {kanji}
        </span>
      )}
    </Reveal>
  );
}
