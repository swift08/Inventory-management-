import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { Plus, Minus } from "lucide-react";
import { PageHeader, PageShell } from "@/components/page-shell";
import { listProducts, adjustStock, type ProductWithStock } from "@/lib/api";

export const Route = createFileRoute("/_authenticated/app/inventory")({
  component: InventoryPage,
});

function InventoryPage() {
  const [products, setProducts] = useState<ProductWithStock[]>([]);
  const [pending, setPending] = useState<Record<string, number>>({});

  const load = () => listProducts().then(setProducts);
  useEffect(() => { load(); }, []);

  const adjust = async (id: string, delta: number) => {
    try {
      await adjustStock(id, delta, delta > 0 ? "manual ADD" : "manual REMOVE");
      toast.success(delta > 0 ? `+${delta} added` : `${delta} removed`);
      setPending((p) => ({ ...p, [id]: 0 }));
      load();
    } catch (e: any) { toast.error(e.message); }
  };

  return (
    <PageShell>
      <PageHeader title="Inventory" subtitle="Real-time stock. Add incoming goods or write off losses." />

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {products.length === 0 && <div className="text-muted-foreground col-span-full">No products yet.</div>}
        {products.map((p, i) => {
          const delta = pending[p.id] ?? 0;
          return (
            <motion.div
              key={p.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.04 }}
              whileHover={{ y: -3 }}
              className="p-5 rounded-2xl bg-gradient-card border border-border shadow-card"
            >
              <div className="flex items-start justify-between mb-3">
                <div>
                  <div className="font-semibold">{p.name}</div>
                  <div className="text-xs text-muted-foreground">{p.category || "—"} {p.size && `· ${p.size}`}</div>
                </div>
                <div className={`text-2xl font-bold tabular-nums ${
                  p.quantity === 0 ? "text-destructive" : p.quantity < 10 ? "text-warning-foreground" : ""
                }`}>{p.quantity}</div>
              </div>
              <div className="flex items-center gap-2 mt-4">
                <button onClick={() => setPending((s) => ({ ...s, [p.id]: (s[p.id] ?? 0) - 1 }))} className="h-9 w-9 rounded-lg border border-border hover:bg-muted flex items-center justify-center transition">
                  <Minus className="h-4 w-4" />
                </button>
                <input
                  type="number"
                  value={delta}
                  onChange={(e) => setPending((s) => ({ ...s, [p.id]: parseInt(e.target.value) || 0 }))}
                  className="flex-1 text-center h-9 rounded-lg border border-border bg-background tabular-nums font-medium outline-none focus:border-accent"
                />
                <button onClick={() => setPending((s) => ({ ...s, [p.id]: (s[p.id] ?? 0) + 1 }))} className="h-9 w-9 rounded-lg border border-border hover:bg-muted flex items-center justify-center transition">
                  <Plus className="h-4 w-4" />
                </button>
              </div>
              <button
                disabled={delta === 0}
                onClick={() => adjust(p.id, delta)}
                className="w-full mt-3 py-2 rounded-lg bg-foreground text-background text-sm font-semibold disabled:opacity-30 hover:opacity-90 transition"
              >
                Apply {delta > 0 ? `+${delta}` : delta || ""}
              </button>
            </motion.div>
          );
        })}
      </div>
    </PageShell>
  );
}
