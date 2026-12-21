import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { AnimatePresence, motion } from "framer-motion";
import { X, ShoppingBag, Plus, Check } from "lucide-react";
import { toast } from "sonner";
import { api, fileUrl, rupiah } from "@/lib/api";
import { Reveal, KineticTitle } from "@/components/ui/Reveal";
import { useCart } from "@/context/CartContext";

export default function Shop() {
  const { data: products = [], isLoading } = useQuery({ queryKey: ["products"], queryFn: async () => (await api.get("/products")).data });
  const [cat, setCat] = useState("Semua");
  const [selected, setSelected] = useState(null);
  const categories = ["Semua", ...Array.from(new Set(products.map((p) => p.category)))];
  const filtered = cat === "Semua" ? products : products.filter((p) => p.category === cat);

  return (
    <main className="pt-28 pb-24 min-h-screen" data-testid="shop-page">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="relative mb-10">
          <div className="flex items-center gap-3 mb-4">
            <span className="h-px w-8 bg-[var(--brand)]" />
            <span className="font-mono text-[11px] tracking-[0.3em] text-[var(--brand)] uppercase">Official Shop</span>
          </div>
          <KineticTitle lines={["Official Goods"]} className="font-display font-black uppercase tracking-tighter text-4xl sm:text-5xl lg:text-6xl text-zinc-50" />
          <span aria-hidden className="pointer-events-none select-none absolute -top-6 right-0 font-jp text-[6rem] sm:text-[9rem] font-black leading-none text-white/[0.04]">ショップ</span>
        </div>

        <Reveal className="flex flex-wrap gap-2.5 mb-10">
          {categories.map((c) => (
            <button
              key={c}
              data-testid={`shop-filter-${c.replace(/[^a-z0-9]+/gi, "-").toLowerCase()}`}
              onClick={() => setCat(c)}
              className={`px-4 py-2 rounded-full border font-tech text-[11px] tracking-[0.18em] uppercase transition-all ${
                cat === c ? "border-[var(--brand)] text-[var(--brand)] bg-[var(--brand)]/10" : "border-white/15 text-zinc-400 hover:text-zinc-100"
              }`}
            >
              {c}
            </button>
          ))}
        </Reveal>

        {isLoading ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(3)].map((_, i) => <div key={i} className="aspect-square rounded-xl bg-panel border border-white/10 animate-pulse" />)}
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8" data-testid="shop-grid">
            {filtered.map((p, i) => (
              <Reveal key={p.id} delay={(i % 3) * 0.08}>
                <button
                  onClick={() => setSelected(p)}
                  data-testid={`shop-card-${p.name.replace(/[^a-z0-9]+/gi, "-").toLowerCase().slice(0, 40)}`}
                  className="hud-corners group w-full text-left rounded-xl border border-white/10 bg-panel overflow-hidden transition-colors hover:border-[var(--brand)]/50"
                >
                  <div className="relative aspect-square overflow-hidden">
                    <img src={fileUrl(p.image_url)} alt={p.name} loading="lazy" className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
                    {p.badge && (
                      <span className="absolute top-3 left-3 px-2.5 py-1 rounded font-tech text-[9px] tracking-[0.2em] uppercase bg-[var(--brand2)] text-white">{p.badge}</span>
                    )}
                    {p.stock <= 0 && (
                      <div className="absolute inset-0 bg-black/70 flex items-center justify-center font-tech text-xs tracking-[0.3em] uppercase text-zinc-300">Terjual Habis</div>
                    )}
                  </div>
                  <div className="p-5">
                    <div className="font-jp text-[10px] tracking-[0.2em] text-zinc-500 truncate">{p.jp_name}</div>
                    <h3 className="mt-1.5 font-semibold text-sm text-zinc-100 leading-snug line-clamp-2 min-h-[2.6em]">{p.name}</h3>
                    <div className="mt-3 flex items-center justify-between">
                      <span className="font-display font-bold text-lg text-[var(--brand)]">{rupiah(p.price)}</span>
                      <span className="flex items-center gap-1.5 font-tech text-[10px] uppercase tracking-[0.18em] text-zinc-400 group-hover:text-[var(--brand)]">
                        <Plus size={12} /> Detail
                      </span>
                    </div>
                  </div>
                </button>
              </Reveal>
            ))}
          </div>
        )}
        {!isLoading && filtered.length === 0 && <p className="text-sm text-zinc-500">Belum ada produk pada kategori ini.</p>}
      </div>

      <ProductModal product={selected} onClose={() => setSelected(null)} />
    </main>
  );
}

function ProductModal({ product, onClose }) {
  const cart = useCart();
  const [size, setSize] = useState("");
  if (!product) return null;
  const needsSize = product.sizes?.length > 0;

  const addToCart = () => {
    if (needsSize && !size) {
      toast.error("Pilih ukuran terlebih dahulu");
      return;
    }
    cart.add(product, size);
    onClose();
    toast.success("Ditambahkan ke keranjang", { description: product.name });
  };

  return (
    <AnimatePresence>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[60] bg-black/75 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-6" onClick={onClose} data-testid="product-modal-overlay">
        <motion.div
          initial={{ y: 60, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 60, opacity: 0 }}
          transition={{ type: "spring", damping: 28, stiffness: 300 }}
          onClick={(e) => e.stopPropagation()}
          className="w-full max-w-3xl bg-obsidian border border-white/10 rounded-t-2xl sm:rounded-2xl overflow-hidden max-h-[92vh] overflow-y-auto"
          data-testid="product-modal"
        >
          <div className="grid sm:grid-cols-2">
            <div className="relative aspect-square sm:aspect-auto">
              <img src={fileUrl(product.image_url)} alt={product.name} className="w-full h-full object-cover" />
            </div>
            <div className="p-6 sm:p-8 flex flex-col">
              <div className="flex items-start justify-between gap-3">
                <div className="font-jp text-[10px] tracking-[0.2em] text-zinc-500">{product.jp_name}</div>
                <button onClick={onClose} data-testid="product-modal-close" className="p-2 rounded-full border border-white/10 text-zinc-400 hover:text-zinc-100 shrink-0"><X size={15} /></button>
              </div>
              <h3 className="mt-2 font-display font-bold text-xl text-zinc-50 leading-snug">{product.name}</h3>
              {product.badge && <span className="mt-3 w-fit px-2.5 py-1 rounded font-tech text-[9px] tracking-[0.2em] uppercase bg-[var(--brand2)] text-white">{product.badge}</span>}
              <p className="mt-4 text-sm text-zinc-400 leading-relaxed flex-1">{product.description}</p>

              {needsSize && (
                <div className="mt-5">
                  <div className="font-tech text-[10px] tracking-[0.25em] uppercase text-zinc-500 mb-2.5">Ukuran</div>
                  <div className="flex gap-2 flex-wrap">
                    {product.sizes.map((s) => (
                      <button
                        key={s}
                        data-testid={`product-size-${s}`}
                        onClick={() => setSize(s)}
                        className={`w-11 h-11 rounded-lg border font-tech text-sm transition-all ${size === s ? "border-[var(--brand)] text-[var(--brand)] bg-[var(--brand)]/10" : "border-white/15 text-zinc-300 hover:border-white/40"}`}
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="mt-6 flex items-center justify-between">
                <span className="font-display font-black text-2xl text-[var(--brand)]">{rupiah(product.price)}</span>
                <span className="font-tech text-[10px] text-zinc-500 uppercase tracking-[0.18em]">Stok: {product.stock}</span>
              </div>
              <button
                onClick={addToCart}
                disabled={product.stock <= 0}
                data-testid="product-add-to-cart"
                className="mt-4 w-full py-3.5 rounded-full bg-[var(--brand)] disabled:opacity-40 disabled:cursor-not-allowed text-black font-bold text-sm uppercase tracking-wider hover:brightness-110 transition flex items-center justify-center gap-2"
              >
                <ShoppingBag size={16} /> Tambah ke Keranjang
              </button>
              <div className="mt-3 flex items-center gap-1.5 text-[10px] text-zinc-500 font-tech uppercase tracking-[0.15em]">
                <Check size={11} className="text-[var(--brand)]" /> Checkout simulasi — tanpa pembayaran nyata
              </div>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
