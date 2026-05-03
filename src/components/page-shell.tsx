import type { ReactNode } from "react";
import { motion } from "framer-motion";

export function PageHeader({ title, subtitle, action }: { title: string; subtitle?: string; action?: ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="flex items-end justify-between mb-8 flex-wrap gap-4"
    >
      <div>
        <h1 className="text-3xl md:text-4xl font-bold tracking-tighter">{title}</h1>
        {subtitle && <p className="text-muted-foreground mt-1.5">{subtitle}</p>}
      </div>
      {action}
    </motion.div>
  );
}

export function PageShell({ children }: { children: ReactNode }) {
  return <div className="p-8 md:p-10 max-w-7xl mx-auto">{children}</div>;
}

export function StatCard({
  label,
  value,
  hint,
  delay = 0,
  accent,
}: {
  label: string;
  value: string;
  hint?: string;
  delay?: number;
  accent?: boolean;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay }}
      whileHover={{ y: -4 }}
      className={`p-6 rounded-2xl border border-border shadow-card transition-shadow hover:shadow-elegant ${
        accent ? "bg-gradient-hero text-primary-foreground" : "bg-gradient-card"
      }`}
    >
      <div className={`text-xs font-medium uppercase tracking-wider mb-2 ${accent ? "text-primary-foreground/60" : "text-muted-foreground"}`}>
        {label}
      </div>
      <div className="text-3xl font-bold tracking-tight">{value}</div>
      {hint && <div className={`text-sm mt-1 ${accent ? "text-accent" : "text-success"}`}>{hint}</div>}
    </motion.div>
  );
}
