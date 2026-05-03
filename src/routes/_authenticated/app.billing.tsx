import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import { Plus, Trash2, ShoppingCart } from "lucide-react";
import { PageHeader, PageShell } from "@/components/page-shell";
import { listProducts, createSale, type ProductWithStock } from "@/lib/api";

export const Route = createFileRoute("/_authenticated/app/billing")({
  component: BillingPage,
});

type Line = { product_id: string; quantity: number };

function BillingPage() {
  const [products, setProducts] = useState<ProductWithStock[]>([]);
  const [lines, setLines] = useState<Line[]>([]);
  const [busy, setBusy] = useState(false);

  const load = () => listProducts().then(setProducts);
  useEffect(() => { load(); }, []);

  const byId = useMemo(() => Object.fromEntries(products.map((p) => [p.id, p])), [products]);
  const total = lines.reduce((s, l) => s + (Number(byId[l.product_id]?.selling_price) || 0) * l.quantity, 0);

  const addLine = () => {
    const first = products.find((p) => p.quantity > 0);
    if (!first) return toast.error("No stock available");
    setLines((l) => [...l, { product_id: first.id, quantity: 1 }]);
  };

  const submit = async () => {
    if (lines.length === 0) return toast.error("Add at least one item");
    setBusy(true);
    try {
      await createSale(lines);
      toast.success(`Sale recorded · $${total.toFixed(2)}`);
      setLines([]);
      load();
    } catch (e: any) { toast.error(e.message); }
    finally { setBusy(false); }
  };

  return (
    <PageShell>
      <PageHeader title="Billing" subtitle="Atomic sale. Stock deducts, transaction logs, invoice writes — all-or-nothing." />

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-3">
          <AnimatePresence>
            {lines.map((l, i) => {
              const prod = byId[l.product_id];
              return (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  className="grid grid-cols-12 gap-3 items-center p-4 bg-card rounded-xl border border-border shadow-card"
                >
                  <select
                    className="col-span-6 px-3 py-2 rounded-lg border border-border bg-background outline-none focus:border-accent"
                    value={l.product_id}
                    onChange={(e) => {
                      const v = e.target.value;
                      setLines((ls) => ls.map((x, j) => (j === i ? { ...x, product_id: v } : x)));
                    }}
                  >
                    {products.map((p) => (
                      <option key={p.id} value={p.id} disabled={p.quantity === 0}>
                        {p.name} {p.size && `(${p.size})`} — stock {p.quantity}
                      </option>
                    ))}
                  </select>
                  <input
                    type="number"
                    min={1}
                    max={prod?.quantity ?? 1}
                    value={l.quantity}
                    onChange={(e) =>
                      setLines((ls) => ls.map((x, j) => (j === i ? { ...x, quantity: Math.max(1, parseInt(e.target.value) || 1) } : x)))
                    }
                    className="col-span-2 px-3 py-2 rounded-lg border border-border bg-background text-center tabular-nums outline-none focus:border-accent"
                  />
                  <div className="col-span-3 text-right tabular-nums font-semibold">
                    ${((Number(prod?.selling_price) || 0) * l.quantity).toFixed(2)}
                  </div>
                  <button
                    onClick={() => setLines((ls) => ls.filter((_, j) => j !== i))}
                    className="col-span-1 justify-self-end p-2 rounded-md text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </motion.div>
              );
            })}
          </AnimatePresence>

          <button onClick={addLine} className="w-full py-3 rounded-xl border-2 border-dashed border-border text-muted-foreground hover:border-accent hover:text-foreground transition flex items-center justify-center gap-2 font-medium">
            <Plus className="h-4 w-4" /> Add line item
          </button>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-6 rounded-2xl bg-gradient-hero text-primary-foreground shadow-elegant h-fit sticky top-8"
        >
          <div className="text-xs uppercase tracking-widest text-primary-foreground/60 mb-2">Total due</div>
          <motion.div
            key={total}
            initial={{ scale: 0.9, opacity: 0.5 }}
            animate={{ scale: 1, opacity: 1 }}
            className="text-5xl font-bold tracking-tighter mb-6 tabular-nums"
          >
            ${total.toFixed(2)}
          </motion.div>
          <div className="text-sm text-primary-foreground/60 mb-6">{lines.length} line{lines.length === 1 ? "" : "s"}</div>
          <button
            onClick={submit}
            disabled={busy || lines.length === 0}
            className="w-full py-3.5 rounded-xl bg-gradient-mint text-primary font-semibold shadow-glow hover:scale-[1.02] transition disabled:opacity-50 disabled:hover:scale-100 flex items-center justify-center gap-2"
          >
            <ShoppingCart className="h-4 w-4" />
            {busy ? "Processing..." : "Complete sale"}
          </button>
        </motion.div>
      </div>
    </PageShell>
  );
}
