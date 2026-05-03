import { supabase } from "@/integrations/supabase/client";

export type Product = {
  id: string;
  name: string;
  category: string | null;
  size: string | null;
  image_url: string | null;
  purchase_price: number;
  selling_price: number;
  created_at: string;
};

export type ProductWithStock = Product & { quantity: number };

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL?.replace(/\/$/, "") ?? "";

async function postBackend<TResponse>(path: string, body: unknown): Promise<TResponse> {
  const response = await fetch(`${BACKEND_URL}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!response.ok) {
    let message = `Backend request failed (${response.status})`;
    try {
      const payload = await response.json();
      message = payload.detail ?? payload.message ?? message;
    } catch {
      // ignore JSON parse errors and keep fallback message
    }
    throw new Error(message);
  }
  return response.json() as Promise<TResponse>;
}

export async function listProducts(): Promise<ProductWithStock[]> {
  const { data, error } = await supabase
    .from("products")
    .select("*, inventory(quantity)")
    .order("created_at", { ascending: false });
  if (error) throw error;
  return (data ?? []).map((p: any) => ({
    ...p,
    quantity: p.inventory?.[0]?.quantity ?? 0,
  }));
}

export async function createProduct(input: {
  name: string;
  category?: string;
  size?: string;
  purchase_price: number;
  selling_price: number;
  image_url?: string;
}) {
  const { data: tenant, error: te } = await supabase.from("tenants").select("id").single();
  if (te) throw te;
  const { error } = await supabase.from("products").insert({ ...input, tenant_id: tenant.id });
  if (error) throw error;
}

export async function deleteProduct(id: string) {
  const { error } = await supabase.from("products").delete().eq("id", id);
  if (error) throw error;
}

export async function updateProduct(id: string, patch: Partial<Product>) {
  const { error } = await supabase.from("products").update(patch).eq("id", id);
  if (error) throw error;
}

export async function adjustStock(productId: string, delta: number, reference = "manual") {
  const { error } = await supabase.rpc("adjust_stock", {
    p_product_id: productId,
    p_delta: delta,
    p_reference: reference,
  });
  if (error) throw error;
}

export async function createSale(items: { product_id: string; quantity: number }[]) {
  if (BACKEND_URL) {
    const result = await postBackend<{ invoice_id: string }>("/invoices", { items });
    return result.invoice_id;
  }
  const { data, error } = await supabase.rpc("create_sale", { items });
  if (error) throw error;
  return data as string;
}

export async function listInvoices(limit = 50) {
  const { data, error } = await supabase
    .from("invoices")
    .select("*, invoice_items(*, products(name))")
    .order("created_at", { ascending: false })
    .limit(limit);
  if (error) throw error;
  return data ?? [];
}

export async function listTransactions(limit = 100) {
  const { data, error } = await supabase
    .from("transactions")
    .select("*, products(name)")
    .order("created_at", { ascending: false })
    .limit(limit);
  if (error) throw error;
  return data ?? [];
}

export async function getAnalytics() {
  const [products, invoices, txns] = await Promise.all([
    supabase.from("products").select("id, purchase_price, selling_price, inventory(quantity)"),
    supabase.from("invoices").select("total_amount, created_at"),
    supabase.from("invoice_items").select("quantity, price, products(purchase_price)"),
  ]);
  if (products.error) throw products.error;
  if (invoices.error) throw invoices.error;
  if (txns.error) throw txns.error;

  const totalProducts = products.data?.length ?? 0;
  const totalStock = (products.data ?? []).reduce(
    (s: number, p: any) => s + (p.inventory?.[0]?.quantity ?? 0),
    0,
  );
  const totalSales = (invoices.data ?? []).reduce((s, i: any) => s + Number(i.total_amount), 0);
  const profit = (txns.data ?? []).reduce((s: number, it: any) => {
    const cost = Number(it.products?.purchase_price ?? 0);
    return s + (Number(it.price) - cost) * Number(it.quantity);
  }, 0);

  // last 14 days revenue series
  const now = new Date();
  const buckets: Record<string, number> = {};
  for (let i = 13; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(d.getDate() - i);
    buckets[d.toISOString().slice(0, 10)] = 0;
  }
  (invoices.data ?? []).forEach((inv: any) => {
    const k = inv.created_at.slice(0, 10);
    if (k in buckets) buckets[k] += Number(inv.total_amount);
  });
  const series = Object.entries(buckets).map(([date, amount]) => ({ date: date.slice(5), amount }));

  return {
    totalProducts,
    totalStock,
    totalSales,
    totalInvoices: invoices.data?.length ?? 0,
    profit,
    series,
  };
}

// Ingest invoice JSON: { items: [{ product_id, quantity, price? }] }
export async function ingestInvoice(payload: {
  items: { product_id: string; quantity: number }[];
}) {
  if (BACKEND_URL) {
    const result = await postBackend<{ invoice_id: string }>("/invoices/upload-invoice", payload);
    return result.invoice_id;
  }
  return createSale(payload.items);
}
