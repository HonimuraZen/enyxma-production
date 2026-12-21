import { AnimatePresence, motion } from "framer-motion";
import { X, Trash2, ShoppingBag } from "lucide-react";
import { toast } from "sonner";
import { useCart } from "@/context/CartContext";
import { fileUrl, rupiah } from "@/lib/api";

export default function CartDrawer() {
  const cart = useCart();

  const checkout = () => {
    if (!cart.items.length) return;
    cart.clear();
    cart.setOpen(false);
    toast.success("Pesanan diterima! Ini simulasi checkout — pembayaran menyusul.", {
      description: "Terima kasih telah berbelanja merchandise resmi.",
    });
  };

  return (
    <AnimatePresence>
      {cart.open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[60] bg-black/70 backdrop-blur-sm"
            onClick={() => cart.setOpen(false)}
            data-testid="cart-overlay"
          />
          <motion.aside
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 30, stiffness: 300 }}
            className="fixed right-0 top-0 bottom-0 z-[61] w-full max-w-md bg-obsidian border-l border-white/10 flex flex-col"
            data-testid="cart-drawer"
          >
            <div className="flex items-center justify-between px-6 py-5 border-b border-white/10">
              <div className="flex items-center gap-2.5">
                <ShoppingBag size={18} className="text-[var(--brand)]" />
                <h3 className="font-display font-bold uppercase tracking-tight text-lg">Keranjang</h3>
                <span className="font-tech text-xs text-zinc-500">({cart.count})</span>
              </div>
              <button
                data-testid="cart-close-button"
                onClick={() => cart.setOpen(false)}
                className="p-2 rounded-full border border-white/10 text-zinc-400 hover:text-zinc-100"
              >
                <X size={16} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-5 flex flex-col gap-4">
              {cart.items.length === 0 && (
                <div className="flex-1 flex flex-col items-center justify-center text-center gap-3 text-zinc-500">
                  <ShoppingBag size={40} strokeWidth={1} />
                  <p className="text-sm">Keranjangmu masih kosong.</p>
                  <button
                    data-testid="cart-empty-browse"
                    onClick={() => cart.setOpen(false)}
                    className="text-xs font-tech uppercase tracking-[0.2em] text-[var(--brand)]"
                  >
                    Lihat Official Goods →
                  </button>
                </div>
              )}
              {cart.items.map((i) => (
                <div key={i.key} className="flex gap-3.5 panel-card p-3" data-testid="cart-item">
                  <img src={fileUrl(i.product.image_url)} alt={i.product.name} className="w-16 h-16 rounded-lg object-cover" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-zinc-100 truncate">{i.product.name}</p>
                    {i.size && <p className="text-xs text-zinc-500 mt-0.5">Ukuran: {i.size}</p>}
                    <p className="text-sm text-[var(--brand)] font-semibold mt-1">{rupiah(i.product.price)}</p>
                    <div className="flex items-center gap-2 mt-2">
                      <button
                        data-testid={`cart-qty-minus-${i.key}`}
                        onClick={() => cart.setQty(i.key, i.qty - 1)}
                        className="w-6 h-6 rounded border border-white/15 text-zinc-300 text-sm"
                      >
                        −
                      </button>
                      <span className="font-tech text-sm w-5 text-center" data-testid={`cart-qty-${i.key}`}>{i.qty}</span>
                      <button
                        data-testid={`cart-qty-plus-${i.key}`}
                        onClick={() => cart.setQty(i.key, i.qty + 1)}
                        className="w-6 h-6 rounded border border-white/15 text-zinc-300 text-sm"
                      >
                        +
                      </button>
                      <button
                        data-testid={`cart-remove-${i.key}`}
                        onClick={() => cart.remove(i.key)}
                        className="ml-auto text-zinc-500 hover:text-[var(--brand2)]"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {cart.items.length > 0 && (
              <div className="border-t border-white/10 px-6 py-5 flex flex-col gap-3.5">
                <div className="flex justify-between text-sm">
                  <span className="text-zinc-400">Total</span>
                  <span className="font-display font-bold text-lg text-[var(--brand)]" data-testid="cart-total">
                    {rupiah(cart.total)}
                  </span>
                </div>
                <button
                  data-testid="cart-checkout-button"
                  onClick={checkout}
                  className="w-full py-3 rounded-full bg-[var(--brand)] text-black font-bold text-sm uppercase tracking-wider hover:brightness-110 transition"
                >
                  Checkout Sekarang
                </button>
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
