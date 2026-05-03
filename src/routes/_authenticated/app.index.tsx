import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { LineChart, Line, ResponsiveContainer, XAxis, YAxis, Tooltip } from "recharts";
import { PageHeader, PageShell, StatCard } from "@/components/page-shell";
import { getAnalytics, listTransactions } from "@/lib/api";
import { TrendingUp, Package, Warehouse, DollarSign } from "lucide-react";

export const Route = createFileRoute("/_authenticated/app/")({
  component: Dashboard,
});

function Dashboard() {
  const [data, setData] = useState<Awaited<ReturnType<typeof getAnalytics>> | null>(null);
  const [txns, setTxns] = useState<any[]>([]);

  useEffect(() => {
    getAnalytics().then(setData).catch(console.error);
    listTransactions(8).then(setTxns).catch(console.error);
  }, []);

  const fmt = (n: number) => "$" + n.toLocaleString(undefined, { maximumFractionDigits: 2 });

  return (
    <PageShell>
      <PageHeader title="Dashboard" subtitle="Live metrics across your tenant." />

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard label="Products" value={String(data?.totalProducts ?? "—")} delay={0} />
        <StatCard label="Total stock" value={String(data?.totalStock ?? "—")} delay={0.05} />
        <StatCard label="Total sales" value={data ? fmt(data.totalSales) : "—"} hint={data ? `${data.totalInvoices} invoices` : undefined} delay={0.1} />
        <StatCard label="Estimated profit" value={data ? fmt(data.profit) : "—"} accent delay={0.15} />
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="lg:col-span-2 p-6 rounded-2xl bg-gradient-card border border-border shadow-card"
        >
          <div className="flex items-center justify-between mb-4">
            <div>
              <div className="text-sm font-semibold">Revenue</div>
              <div className="text-xs text-muted-foreground">Last 14 days</div>
            </div>
            <TrendingUp className="h-4 w-4 text-accent" />
          </div>
          <div className="h-72">
            {data && (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={data.series}>
                  <defs>
                    <linearGradient id="g" x1="0" y1="0" x2="1" y2="0">
                      <stop offset="0%" stopColor="oklch(0.78 0.17 165)" />
                      <stop offset="100%" stopColor="oklch(0.55 0.18 280)" />
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="date" tick={{ fontSize: 11, fill: "oklch(0.5 0.03 260)" }} stroke="oklch(0.91 0.012 245)" />
                  <YAxis tick={{ fontSize: 11, fill: "oklch(0.5 0.03 260)" }} stroke="oklch(0.91 0.012 245)" />
                  <Tooltip
                    contentStyle={{ borderRadius: 12, border: "1px solid oklch(0.91 0.012 245)", fontSize: 12 }}
                    formatter={(v: any) => fmt(Number(v))}
                  />
                  <Line type="monotone" dataKey="amount" stroke="url(#g)" strokeWidth={3} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            )}
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="p-6 rounded-2xl bg-gradient-card border border-border shadow-card"
        >
          <div className="text-sm font-semibold mb-4">Recent activity</div>
          <div className="space-y-3">
            {txns.length === 0 && <div className="text-sm text-muted-foreground">No transactions yet.</div>}
            {txns.map((t) => (
              <div key={t.id} className="flex items-center gap-3 text-sm">
                <div
                  className={`h-8 w-8 rounded-lg flex items-center justify-center text-xs font-bold ${
                    t.type === "SALE" ? "bg-gradient-mint text-primary" :
                    t.type === "ADD" ? "bg-success/20 text-success-foreground" :
                    "bg-destructive/15 text-destructive"
                  }`}
                >
                  {t.type[0]}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-medium truncate">{t.products?.name ?? "—"}</div>
                  <div className="text-xs text-muted-foreground">{new Date(t.created_at).toLocaleString()}</div>
                </div>
                <div className="text-sm font-semibold">{t.type === "ADD" ? "+" : "-"}{t.quantity}</div>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </PageShell>
  );
}
