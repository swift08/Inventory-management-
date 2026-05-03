import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import { Plus, Trash2, X } from "lucide-react";
import { PageHeader, PageShell } from "@/components/page-shell";
import { listProducts, createProduct, deleteProduct, type ProductWithStock } from "@/lib/api";

export const Route = createFileRoute("/_authenticated/app/products")({
  component: ProductsPage,
});

function ProductsPage() {
  const [products, setProducts] = useState<ProductWithStock[]>([]);
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [form, setForm] = useState({ name: "", category: "", size: "", purchase_price: "", selling_price: "", image_url: "" });

  const load = () => listProducts().then(setProducts).catch((e) => toast.error(e.message));
  useEffect(() => { load(); }, []);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      await createProduct({
        name: form.name,
        category: form.category || undefined,
        size: form.size || undefined,
        purchase_price: parseFloat(form.purchase_price) || 0,
        selling_price: parseFloat(form.selling_price) || 0,
        image_url: form.image_url || undefined,
      });
      toast.success("Product added");
      setOpen(false);
      setForm({ name: "", category: "", size: "", purchase_price: "", selling_price: "", image_url: "" });
      load();
    } catch (e: any) { toast.error(e.message); }
    finally { setBusy(false); }
  };

  const remove = async (id: string) => {
    if (!confirm("Delete this product?")) return;
    try { await deleteProduct(id); toast.success("Deleted"); load(); }
    catch (e: any) { toast.error(e.message); }
  };

  return (
    <PageShell>
      <PageHeader
        title="Products"
        subtitle="Catalog with prices, sizing, and live stock."
        action={
          <button onClick={() => setOpen(true)} className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-foreground text-background font-medium hover:opacity-90 transition">
            <Plus className="h-4 w-4" /> Add product
          </button>
        }
      />

      <div className="rounded-2xl border border-white/15 bg-slate-50 overflow-hidden shadow-card">
        <table className="w-full text-sm text-slate-900">
          <thead className="bg-slate-200 text-slate-600 text-xs uppercase tracking-wider">
            <tr>
              <th className="text-left px-5 py-3 font-medium">Name</th>
              <th className="text-left px-5 py-3 font-medium">Category</th>
              <th className="text-right px-5 py-3 font-medium">Buy</th>
              <th className="text-right px-5 py-3 font-medium">Sell</th>
              <th className="text-right px-5 py-3 font-medium">Stock</th>
              <th className="px-5 py-3"></th>
            </tr>
          </thead>
          <tbody>
            {products.length === 0 && (
              <tr><td colSpan={6} className="text-center py-12 text-slate-500">No products yet. Add your first one.</td></tr>
            )}
            <AnimatePresence>
              {products.map((p, i) => (
                <motion.tr
                  key={p.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ delay: i * 0.03 }}
                  className="border-t border-slate-200 hover:bg-slate-100/80 transition"
                >
                  <td className="px-5 py-3 font-medium text-slate-900">{p.name} {p.size && <span className="text-slate-500 text-xs">· {p.size}</span>}</td>
                  <td className="px-5 py-3 text-slate-600">{p.category || "—"}</td>
                  <td className="px-5 py-3 text-right tabular-nums">${Number(p.purchase_price).toFixed(2)}</td>
                  <td className="px-5 py-3 text-right tabular-nums font-semibold">${Number(p.selling_price).toFixed(2)}</td>
                  <td className="px-5 py-3 text-right">
                    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold tabular-nums ${
                      p.quantity === 0 ? "bg-destructive/15 text-destructive" :
                      p.quantity < 10 ? "bg-warning/20 text-warning-foreground" :
                      "bg-accent/20 text-accent-foreground"
                    }`}>{p.quantity}</span>
                  </td>
                  <td className="px-5 py-3 text-right">
                    <button onClick={() => remove(p.id)} className="p-1.5 rounded-md hover:bg-destructive/10 text-slate-500 hover:text-destructive transition">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </td>
                </motion.tr>
              ))}
            </AnimatePresence>
          </tbody>
        </table>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-foreground/40 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setOpen(false)}
          >
            <motion.form
              initial={{ y: 20, opacity: 0, scale: 0.96 }}
              animate={{ y: 0, opacity: 1, scale: 1 }}
              exit={{ y: 20, opacity: 0, scale: 0.96 }}
              onSubmit={submit}
              onClick={(e) => e.stopPropagation()}
              className="bg-card text-foreground rounded-2xl shadow-elegant w-full max-w-lg p-6 border border-border"
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold">New product</h2>
                <button type="button" onClick={() => setOpen(false)} className="p-1.5 rounded-lg hover:bg-muted">
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <Field label="Name" cls="col-span-2"><input required className="ipt" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></Field>
                <Field label="Category"><input className="ipt" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} /></Field>
                <Field label="Size"><input className="ipt" value={form.size} onChange={(e) => setForm({ ...form, size: e.target.value })} /></Field>
                <Field label="Purchase price"><input required type="number" step="0.01" className="ipt" value={form.purchase_price} onChange={(e) => setForm({ ...form, purchase_price: e.target.value })} /></Field>
                <Field label="Selling price"><input required type="number" step="0.01" className="ipt" value={form.selling_price} onChange={(e) => setForm({ ...form, selling_price: e.target.value })} /></Field>
                <Field label="Image URL" cls="col-span-2"><input className="ipt" value={form.image_url} onChange={(e) => setForm({ ...form, image_url: e.target.value })} /></Field>
              </div>
              <button disabled={busy} className="w-full mt-6 py-3 rounded-xl bg-foreground text-background font-semibold hover:opacity-90 transition disabled:opacity-50">
                {busy ? "Saving..." : "Save product"}
              </button>
              <style>{`.ipt{width:100%;padding:.6rem .8rem;border:1px solid var(--color-border);border-radius:.6rem;background:var(--color-background);color:var(--color-foreground);font-size:.9rem;outline:none}.ipt::placeholder{color:var(--color-muted-foreground);opacity:1}.ipt:focus{border-color:var(--color-accent);box-shadow:0 0 0 3px oklch(0.78 0.17 165 / .15)}`}</style>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>
    </PageShell>
  );
}

function Field({ label, children, cls }: { label: string; children: React.ReactNode; cls?: string }) {
  return (
    <label className={`block ${cls ?? ""}`}>
      <span className="block text-xs font-medium text-muted-foreground mb-1">{label}</span>
      {children}
    </label>
  );
}
