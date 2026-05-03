import { Link, useNavigate } from "@tanstack/react-router";
import { useState, type FormEvent, useEffect } from "react";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { useAuth } from "@/lib/auth-context";
import { Boxes, ArrowRight } from "lucide-react";

export function AuthPage() {
  const { signIn, signUp, signInWithGoogle, session } = useAuth();
  const navigate = useNavigate();
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  useEffect(() => {
    if (session) navigate({ to: "/app" });
  }, [session, navigate]);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (mode === "login") {
        await signIn(email, password);
        toast.success("Welcome back");
      } else {
        await signUp(email, password, businessName || "My Business");
        toast.success("Workspace created");
      }
      navigate({ to: "/app" });
    } catch (err: any) {
      toast.error(err.message ?? "Auth failed");
    } finally {
      setLoading(false);
    }
  };

  const onGoogleLogin = async () => {
    setGoogleLoading(true);
    try {
      await signInWithGoogle();
    } catch (err: any) {
      toast.error(err.message ?? "Google sign-in failed");
      setGoogleLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#070c14] text-slate-100">
      <div className="pointer-events-none absolute inset-0">
        <div className="fx-orb absolute -left-24 top-20 h-80 w-80 rounded-full bg-cyan-400/20 blur-[130px]" />
        <div
          className="fx-orb absolute right-0 top-1/3 h-96 w-96 rounded-full bg-indigo-500/20 blur-[150px]"
          style={{ animationDelay: "1.6s" }}
        />
      </div>
      <div className="relative mx-auto grid min-h-screen w-full max-w-7xl lg:grid-cols-2">
        <div className="hidden px-10 py-12 lg:flex lg:flex-col lg:justify-between">
          <Link to="/" className="flex items-center gap-2 text-sm font-semibold tracking-wide">
            <span className="fx-glow grid h-8 w-8 place-items-center rounded-xl bg-cyan-300/90 text-slate-900">
              <Boxes className="h-4 w-4" strokeWidth={2.5} />
            </span>
            STOCKWISE
          </Link>
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
          >
            <h1 className="text-5xl font-semibold leading-[1.02] tracking-tight text-white">
              Access your
              <br />
              <span className="bg-gradient-to-r from-cyan-200 to-indigo-200 bg-clip-text text-transparent">
                operational command center
              </span>
            </h1>
            <p className="mt-5 max-w-md text-slate-300">
              Sign in to manage inventory events, billing, and analytics from one controlled
              workspace.
            </p>
          </motion.div>
          <div className="text-sm text-slate-400">© Stockwise</div>
        </div>

        <div className="flex items-center justify-center px-6 py-10 lg:px-12">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="fx-tilt w-full max-w-md rounded-3xl border border-white/15 bg-white/[0.06] p-8 backdrop-blur-2xl shadow-[0_35px_80px_rgba(2,8,23,0.65)]"
          >
            <div className="mb-8 lg:hidden">
              <Link to="/" className="flex items-center gap-2 font-bold text-lg">
                <div className="grid h-8 w-8 place-items-center rounded-xl bg-cyan-300 text-slate-900">
                  <Boxes className="h-4 w-4" strokeWidth={2.5} />
                </div>
                Stockwise
              </Link>
            </div>
            <h2 className="mb-2 text-3xl font-semibold tracking-tight text-white">
              {mode === "login" ? "Welcome back" : "Create your workspace"}
            </h2>
            <p className="mb-8 text-slate-300">
              {mode === "login"
                ? "Sign in to continue."
                : "One tenant per account. Get going in 30 seconds."}
            </p>

            <button
              type="button"
              onClick={onGoogleLogin}
              disabled={googleLoading || loading}
              className="mb-5 flex w-full items-center justify-center gap-2 rounded-xl border border-white/25 bg-white/5 px-4 py-3 text-sm font-medium text-white transition hover:bg-white/10 disabled:opacity-50"
            >
              <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-white text-[11px] font-bold text-slate-900">
                G
              </span>
              {googleLoading ? "Redirecting to Google..." : "Continue with Google"}
            </button>

            <div className="mb-5 flex items-center gap-3 text-xs text-slate-400">
              <div className="h-px flex-1 bg-white/15" />
              <span>or continue with email</span>
              <div className="h-px flex-1 bg-white/15" />
            </div>

            <form onSubmit={onSubmit} className="space-y-4">
              {mode === "signup" && (
                <Field label="Business name">
                  <input
                    className="input"
                    value={businessName}
                    onChange={(e) => setBusinessName(e.target.value)}
                    placeholder="Acme Provisions"
                  />
                </Field>
              )}
              <Field label="Email">
                <input
                  type="email"
                  required
                  className="input"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@business.com"
                />
              </Field>
              <Field label="Password">
                <input
                  type="password"
                  required
                  minLength={6}
                  className="input"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="At least 6 characters"
                />
              </Field>

              <button
                type="submit"
                disabled={loading}
                className="fx-gradient-pan mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-300 to-emerald-300 px-6 py-3.5 font-semibold text-slate-900 transition hover:scale-[1.03] disabled:opacity-50"
              >
                {loading ? "..." : mode === "login" ? "Sign in" : "Create workspace"}
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>

            <button
              onClick={() => setMode(mode === "login" ? "signup" : "login")}
              className="mt-6 text-sm text-slate-300 transition hover:text-white"
            >
              {mode === "login" ? "No account? Create one" : "Have an account? Sign in"}
            </button>
          </motion.div>
        </div>
      </div>

      <style>{`
        .input {
          width: 100%;
          padding: 0.75rem 1rem;
          border-radius: 0.75rem;
          background: rgba(15, 23, 42, 0.45);
          border: 1px solid rgba(255, 255, 255, 0.2);
          font-size: 0.95rem;
          color: #e2e8f0;
          outline: none;
          transition: border-color 0.2s, box-shadow 0.2s;
        }
        .input::placeholder { color: #94a3b8; }
        .input:focus { border-color: rgba(103, 232, 249, 0.8); box-shadow: 0 0 0 4px rgba(34, 211, 238, 0.18); }
      `}</style>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="block text-sm font-medium mb-1.5">{label}</span>
      {children}
    </label>
  );
}
