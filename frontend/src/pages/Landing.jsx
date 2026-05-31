import React from "react";
import { Link } from "react-router-dom";
import { Activity, Bot, ShieldCheck, TrendingUp } from "lucide-react";

export default function Landing() {
  return (
    <div className="min-h-screen bg-white text-ink">
      <header className="sticky top-0 z-20 border-b border-line bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <Link to="/" className="flex items-center gap-3">
            <div className="rounded-md bg-ink p-2 text-white">
              <Activity size={20} />
            </div>
            <div>
              <p className="text-sm font-bold">Project Health</p>
              <p className="text-xs text-slate-500">Delivery intelligence</p>
            </div>
          </Link>
          <nav className="hidden items-center gap-6 text-sm font-semibold text-slate-600 md:flex">
            <a href="#platform" className="hover:text-ink">Platform</a>
            <a href="#workflow" className="hover:text-ink">Workflow</a>
            <a href="#security" className="hover:text-ink">Security</a>
          </nav>
          <div className="flex items-center gap-2">
            <Link to="/login" className="rounded-md border border-line bg-white px-4 py-2 text-sm font-semibold text-ink hover:bg-slate-50">Sign in</Link>
            <Link to="/register" className="rounded-md bg-ink px-4 py-2 text-sm font-semibold text-white">Create account</Link>
          </div>
        </div>
      </header>

      <main>
        <section className="relative overflow-hidden bg-slate-950 text-white">
          <img src="https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&w=1800&q=80" alt="" className="absolute inset-0 h-full w-full object-cover opacity-35" />
          <div className="absolute inset-0 bg-slate-950/65" />
          <div className="relative mx-auto grid min-h-[680px] max-w-6xl items-center gap-10 px-6 py-16 lg:grid-cols-[1fr_420px]">
            <div>
              <p className="text-sm font-semibold uppercase text-sky-200">Real-time project control</p>
              <h1 className="mt-4 max-w-4xl text-4xl font-bold tracking-normal md:text-6xl">Know which projects are healthy before the review meeting.</h1>
              <p className="mt-5 max-w-2xl text-lg leading-8 text-slate-200">
                Track delivery signals, risks, issues, dependencies, defects, reports, and AI coaching in one workspace built for project managers and PMO teams.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link to="/login" className="rounded-md bg-sky-500 px-5 py-3 text-sm font-semibold text-white hover:bg-sky-400">Open workspace</Link>
                <Link to="/register" className="rounded-md border border-white/25 bg-white/10 px-5 py-3 text-sm font-semibold text-white hover:bg-white/15">Start fresh</Link>
              </div>
            </div>
            <div className="rounded-lg border border-white/15 bg-white/10 p-5 backdrop-blur">
              <div className="flex items-center justify-between">
                <p className="text-sm font-semibold text-slate-200">Portfolio health</p>
                <span className="rounded-md bg-amber-100 px-2 py-1 text-xs font-bold text-amber-800">Amber</span>
              </div>
              <p className="mt-4 text-5xl font-bold">74</p>
              <div className="mt-5 space-y-3 text-sm text-slate-200">
                <Metric label="Active projects" value="18" />
                <Metric label="Open risks" value="42" />
                <Metric label="Critical blockers" value="7" />
                <Metric label="AI recommendations" value="23" />
              </div>
            </div>
          </div>
        </section>

        <section id="platform" className="mx-auto max-w-6xl px-6 py-16">
          <div className="max-w-2xl">
            <h2 className="text-2xl font-bold">Everything that drives health in one place</h2>
            <p className="mt-3 text-sm leading-6 text-slate-600">Replace scattered updates with structured project signals and AI-assisted delivery coaching.</p>
          </div>
          <div className="mt-8 grid gap-4 md:grid-cols-4">
            {[
              [Activity, "Live health scoring"],
              [TrendingUp, "Portfolio visibility"],
              [Bot, "Project coach chat"],
              [ShieldCheck, "Risk and issue control"]
            ].map(([Icon, text]) => (
              <div key={text} className="rounded-lg border border-line bg-white p-5 shadow-soft">
                <Icon size={22} className="text-sky-700" />
                <p className="mt-4 text-sm font-semibold">{text}</p>
              </div>
            ))}
          </div>
        </section>

        <section id="workflow" className="border-y border-line bg-panel">
          <div className="mx-auto grid max-w-6xl gap-8 px-6 py-16 md:grid-cols-3">
            {[
              ["Capture", "Add projects, reports, RAID items, dependencies, defects, sprint metrics, and cost signals."],
              ["Analyze", "Run health scoring and use AI recommendations to understand what needs attention."],
              ["Act", "Update recovery plans, resolve blockers, and track portfolio movement in real time."]
            ].map(([title, text]) => (
              <div key={title}>
                <h3 className="text-lg font-bold">{title}</h3>
                <p className="mt-3 text-sm leading-6 text-slate-600">{text}</p>
              </div>
            ))}
          </div>
        </section>

        <section id="security" className="mx-auto max-w-6xl px-6 py-16">
          <div className="rounded-lg border border-line bg-white p-6 shadow-soft md:flex md:items-center md:justify-between">
            <div>
              <h2 className="text-2xl font-bold">Built for accountable delivery teams</h2>
              <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-600">Role-based access, refresh-token sessions, project-owned modules, profile management, and clear delete controls keep the workspace manageable.</p>
            </div>
            <Link to="/register" className="mt-5 inline-flex rounded-md bg-ink px-5 py-3 text-sm font-semibold text-white md:mt-0">Create account</Link>
          </div>
        </section>
      </main>

      <footer className="border-t border-line bg-white">
        <div className="mx-auto flex max-w-6xl flex-col gap-3 px-6 py-6 text-sm text-slate-500 md:flex-row md:items-center md:justify-between">
          <p>Project Health Status Analyzer</p>
          <div className="flex gap-4">
            <Link to="/login" className="hover:text-ink">Sign in</Link>
            <Link to="/register" className="hover:text-ink">Create account</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}

function Metric({ label, value }) {
  return (
    <div className="flex items-center justify-between border-t border-white/10 pt-3">
      <span>{label}</span>
      <span className="font-bold text-white">{value}</span>
    </div>
  );
}
