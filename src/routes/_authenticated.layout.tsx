import { Outlet, Link, useRouterState, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";
import { motion } from "framer-motion";
import { useAuth } from "@/lib/auth-context";
import { Boxes, LayoutDashboard, Package, Warehouse, Receipt, Upload, LogOut } from "lucide-react";

const nav = [
  { to: "/app", label: "Dashboard", icon: LayoutDashboard },
  { to: "/app/products", label: "Products", icon: Package },
  { to: "/app/inventory", label: "Inventory", icon: Warehouse },
  { to: "/app/billing", label: "Billing", icon: Receipt },
  { to: "/app/upload", label: "Upload", icon: Upload },
];

export function AuthLayout() {
  const { session, loading, signOut, user } = useAuth();
  const navigate = useNavigate();
  const path = useRouterState({ select: (s) => s.location.pathname });

  useEffect(() => {
    if (!loading && !session) navigate({ to: "/auth" });
  }, [loading, session, navigate]);

  if (loading || !session) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#070c14]">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-cyan-300 border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#070c14] text-slate-100 md:flex-row">
      <aside className="hidden w-64 shrink-0 flex-col border-r border-white/10 bg-[#0a1222]/85 text-slate-100 backdrop-blur-2xl md:flex">
        <div className="p-6">
          <Link to="/" className="flex items-center gap-2 text-lg font-semibold">
            <div className="fx-glow grid h-8 w-8 place-items-center rounded-xl bg-cyan-300 text-slate-900">
              <Boxes className="h-4 w-4" strokeWidth={2.5} />
            </div>
            Stockwise
          </Link>
        </div>
        <nav className="flex-1 space-y-1 px-3">
          {nav.map((item) => {
            const active = path === item.to;
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`group flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all ${
                  active
                    ? "bg-cyan-300/20 text-cyan-100 shadow-[0_0_24px_rgba(34,211,238,0.18)]"
                    : "text-slate-300 hover:bg-white/10 hover:text-white"
                }`}
              >
                <item.icon className="h-4 w-4" />
                {item.label}
                {active && (
                  <motion.div
                    layoutId="active-pill"
                    className="ml-auto h-1.5 w-1.5 rounded-full bg-cyan-200"
                  />
                )}
              </Link>
            );
          })}
        </nav>
        <div className="border-t border-white/10 p-4">
          <div className="mb-2 truncate text-xs text-slate-400">{user?.email}</div>
          <button
            onClick={() => signOut().then(() => navigate({ to: "/" }))}
            className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-slate-300 transition hover:bg-white/10 hover:text-white"
          >
            <LogOut className="h-4 w-4" /> Sign out
          </button>
        </div>
      </aside>
      <main className="flex-1 overflow-auto bg-[#070c14]">
        <div className="sticky top-0 z-40 border-b border-white/10 bg-[#0a1222]/90 px-4 py-3 backdrop-blur-2xl md:hidden">
          <div className="mb-3 flex items-center justify-between">
            <Link to="/" className="flex items-center gap-2 text-sm font-semibold">
              <span className="fx-glow grid h-7 w-7 place-items-center rounded-lg bg-cyan-300 text-slate-900">
                <Boxes className="h-3.5 w-3.5" />
              </span>
              Stockwise
            </Link>
            <button
              onClick={() => signOut().then(() => navigate({ to: "/" }))}
              className="rounded-lg border border-white/15 px-3 py-1.5 text-xs text-slate-300"
            >
              Sign out
            </button>
          </div>
          <div className="flex gap-2 overflow-x-auto pb-1">
            {nav.map((item) => {
              const active = path === item.to;
              return (
                <Link
                  key={`mobile-${item.to}`}
                  to={item.to}
                  className={`whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-medium ${
                    active ? "bg-cyan-300/20 text-cyan-100" : "bg-white/5 text-slate-300"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </div>
        </div>
        <Outlet />
      </main>
    </div>
  );
}
