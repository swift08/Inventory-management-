import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Boxes, Orbit, Radar, ShieldCheck, Sparkles, Workflow } from "lucide-react";
import TrueFocus from "@/components/ui/TrueFocus";

export const Route = createFileRoute("/")({
  component: Landing,
});

function Landing() {
  return (
    <div className="relative min-h-screen overflow-x-hidden bg-[#070c14] text-slate-100">
      <div className="pointer-events-none absolute inset-0">
        <div className="fx-orb absolute -left-32 top-24 h-[22rem] w-[22rem] rounded-full bg-cyan-400/25 blur-[140px]" />
        <div
          className="fx-orb absolute right-[-8rem] top-56 h-[26rem] w-[26rem] rounded-full bg-indigo-500/25 blur-[160px]"
          style={{ animationDelay: "1.3s" }}
        />
        <div
          className="fx-orb absolute bottom-[-10rem] left-1/3 h-[20rem] w-[20rem] rounded-full bg-violet-500/20 blur-[140px]"
          style={{ animationDelay: "2.1s" }}
        />
      </div>

      <header className="fixed inset-x-0 top-0 z-50 border-b border-white/10 bg-[#0a1222]/70 backdrop-blur-2xl">
        <div className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between px-6">
          <Link to="/" className="flex items-center gap-2 text-sm font-semibold tracking-wide">
            <span className="fx-glow grid h-8 w-8 place-items-center rounded-xl bg-cyan-300/90 text-slate-900 shadow-[0_0_28px_rgba(45,212,191,0.45)]">
              <Boxes className="h-4 w-4" />
            </span>
            STOCKWISE
          </Link>
          <Link
            to="/auth"
            className="inline-flex items-center gap-2 rounded-full border border-cyan-300/40 bg-cyan-300/10 px-4 py-2 text-sm font-medium text-cyan-100 transition hover:bg-cyan-300/20"
          >
            Enter workspace <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </header>

      <main className="relative pt-16">
        <section className="mx-auto grid w-full max-w-7xl gap-10 px-4 pb-20 pt-14 sm:px-6 sm:pt-20 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-full border border-cyan-300/25 bg-cyan-300/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.12em] text-cyan-100">
              <Sparkles className="h-3 w-3" /> Real-time commerce control
            </div>
            <div className="mt-6">
              <TrueFocus
                sentence="Inventory OS designed as a live control deck."
                manualMode={false}
                blurAmount={4}
                borderColor="rgba(125, 211, 252, 0.95)"
                glowColor="rgba(56, 189, 248, 0.5)"
                animationDuration={0.7}
                pauseBetweenAnimations={0.7}
              />
            </div>
            <p className="mt-6 max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
              Replace fragmented spreadsheets with one operational layer for stock, billing, and
              audit history. Every movement is tracked, reconciled, and visible in real time.
            </p>
            <div className="mt-9 flex flex-wrap items-center gap-3 sm:gap-4">
              <Link
                to="/auth"
                className="fx-gradient-pan inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-cyan-300 to-emerald-300 px-5 py-3.5 text-sm font-semibold text-slate-900 shadow-[0_24px_50px_rgba(56,189,248,0.35)] transition hover:scale-[1.03] sm:px-7 sm:py-4"
              >
                Start with your team <ArrowRight className="h-4 w-4" />
              </Link>
              <a
                href="#capabilities"
                className="inline-flex items-center rounded-2xl border border-white/20 px-5 py-3.5 text-sm text-slate-200 transition hover:bg-white/10 sm:px-7 sm:py-4"
              >
                Explore capabilities
              </a>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-xl lg:col-span-5">
            <div className="absolute -right-10 -top-10 h-32 w-32 rounded-full bg-cyan-300/20 blur-3xl" />
            <div className="absolute -bottom-10 -left-8 h-36 w-36 rounded-full bg-indigo-400/20 blur-3xl" />
            <div className="fx-tilt relative rounded-[2rem] border border-white/15 bg-white/10 p-5 backdrop-blur-2xl shadow-[0_34px_90px_rgba(2,8,23,0.65)] sm:p-6 md:[transform:perspective(1400px)_rotateY(-16deg)_rotateX(10deg)]">
              <div className="mb-4 flex items-center justify-between text-xs text-slate-300">
                <span>Inventory pulse</span>
                <span className="rounded-full bg-emerald-300/20 px-2 py-0.5 text-emerald-200">
                  Live
                </span>
              </div>
              <div className="mb-2 text-4xl font-semibold text-white">99.42%</div>
              <p className="text-sm text-slate-300">
                Order fulfilment confidence across active SKUs
              </p>
              <div className="mt-6 grid grid-cols-7 gap-2">
                {[42, 56, 68, 51, 74, 63, 88, 45, 60, 73, 52, 67, 80, 92].map((v, i) => (
                  <div key={`${v}-${i}`} className="h-20 rounded-xl bg-slate-900/50 p-1">
                    <div
                      className="h-full rounded-lg bg-gradient-to-t from-cyan-400/80 to-cyan-200/95"
                      style={{ height: `${v}%` }}
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section id="capabilities" className="mx-auto w-full max-w-7xl px-4 pb-20 sm:px-6 sm:pb-24">
          <div className="relative overflow-hidden rounded-[2rem] border border-white/10 bg-[#0b1222]/70 p-6 backdrop-blur-2xl sm:p-8">
            <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-cyan-400/15 blur-[120px]" />
            <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
              <div className="lg:col-span-4">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-cyan-200/80">
                  Capabilities
                </p>
                <h2 className="mt-3 text-3xl font-semibold tracking-tight text-white sm:text-4xl">
                  Control surfaces,
                  <br />
                  not feature cards.
                </h2>
                <p className="mt-4 text-sm leading-relaxed text-slate-300">
                  Structured for operators who need clear system state, not decorative dashboards.
                </p>
              </div>
              <div className="grid gap-4 sm:grid-cols-2 lg:col-span-8">
                {features.map((item) => (
                  <article
                    key={item.title}
                    className="fx-tilt rounded-2xl border border-white/10 bg-white/[0.05] p-5"
                  >
                    <div className="mb-4 inline-grid h-10 w-10 place-items-center rounded-xl bg-cyan-300/20 text-cyan-200">
                      <item.icon className="h-5 w-5" />
                    </div>
                    <h3 className="text-base font-semibold text-white">{item.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-slate-300">{item.body}</p>
                  </article>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section id="flow" className="mx-auto w-full max-w-7xl px-4 pb-20 sm:px-6">
          <div className="relative rounded-[2rem] border border-white/10 bg-[#0b162d]/80 p-6 sm:p-8">
            <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-cyan-200/80">
                  Operational flow
                </p>
                <h3 className="mt-2 text-2xl font-semibold text-white sm:text-3xl">
                  One path from intake to invoice.
                </h3>
              </div>
              <span className="rounded-full border border-cyan-200/30 bg-cyan-200/10 px-3 py-1 text-xs text-cyan-100">
                Deterministic execution
              </span>
            </div>

            <div className="relative grid gap-4 lg:grid-cols-3 lg:gap-6">
              <div className="pointer-events-none absolute left-0 right-0 top-7 hidden h-px bg-gradient-to-r from-transparent via-cyan-300/30 to-transparent lg:block" />
              {steps.map((step, index) => (
                <div
                  key={step.title}
                  className="relative rounded-2xl border border-cyan-200/15 bg-cyan-200/5 p-5 sm:p-6"
                >
                  <div className="mb-3 inline-flex h-9 w-9 items-center justify-center rounded-full border border-cyan-200/30 bg-[#0e2342] text-sm font-semibold text-cyan-100">
                    {index + 1}
                  </div>
                  <h4 className="text-lg font-semibold text-white">{step.title}</h4>
                  <p className="mt-2 text-sm leading-relaxed text-slate-300">{step.body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="launch" className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
          <div className="fx-tilt relative overflow-hidden rounded-[2rem] border border-white/15 bg-gradient-to-br from-[#10233f] via-[#0d1730] to-[#1c2150] px-6 py-12 text-center shadow-[0_40px_100px_rgba(5,10,30,0.6)] sm:px-10 sm:py-16">
            <div className="absolute left-8 top-8 h-24 w-24 rounded-full bg-cyan-300/20 blur-3xl" />
            <div className="absolute bottom-8 right-10 h-24 w-24 rounded-full bg-violet-300/20 blur-3xl" />
            <h2 className="relative z-10 text-3xl font-semibold tracking-tight text-white sm:text-4xl md:text-6xl">
              Ship faster with a{" "}
              <span className="bg-gradient-to-r from-cyan-200 to-indigo-200 bg-clip-text text-transparent">
                3D-first operational UI
              </span>
            </h2>
            <p className="relative z-10 mx-auto mt-5 max-w-2xl text-slate-300">
              Built for teams that care about precision, clarity, and performance. No gimmicks. No
              template noise.
            </p>
            <Link
              to="/auth"
              className="fx-gradient-pan relative z-10 mt-10 inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-cyan-300 to-indigo-300 px-8 py-4 font-semibold text-slate-900 transition hover:scale-[1.03]"
            >
              Create workspace <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </section>
      </main>

      <footer className="border-t border-white/10 bg-[#0a1222] px-6 py-8 text-sm text-slate-400">
        <div className="mx-auto flex w-full max-w-7xl flex-wrap items-center justify-between gap-4">
          <span>© {new Date().getFullYear()} Stockwise</span>
          <span>Engineered for inventory control</span>
        </div>
      </footer>
    </div>
  );
}

const features = [
  {
    icon: Workflow,
    title: "Atomic sale pipeline",
    body: "Each invoice commit updates stock, transaction history, and totals as a single irreversible unit.",
  },
  {
    icon: Radar,
    title: "Operational telemetry",
    body: "Every movement is queryable, from counter sales to manual adjustments and import events.",
  },
  {
    icon: ShieldCheck,
    title: "Isolated tenants",
    body: "Strict row-level isolation keeps every business partitioned with zero cross-account leakage.",
  },
  {
    icon: Orbit,
    title: "Human + API workflows",
    body: "Team members and automated systems both write through one shared inventory logic path.",
  },
];

const steps = [
  {
    title: "Model your catalog",
    body: "Configure products, units, valuation, and stock policies with audit-friendly defaults.",
  },
  {
    title: "Move inventory with intent",
    body: "Capture intake, shrinkage, and invoice imports through explicit event-driven actions.",
  },
  {
    title: "Sell with confidence",
    body: "Complete billing with automatic stock checks, transaction logs, and immutable traceability.",
  },
];
