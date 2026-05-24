import React from "react";
import { Link } from "react-router-dom";
import { Activity, Brain, TrendingUp } from "lucide-react";

export default function Landing() {
  return (
    <main className="min-h-screen bg-[url('https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&w=1600&q=80')] bg-cover bg-center">
      <div className="min-h-screen bg-white/82">
        <div className="mx-auto flex min-h-screen max-w-6xl flex-col justify-center px-6 py-16">
          <h1 className="max-w-3xl text-5xl font-bold tracking-normal text-ink">AI Project Health Status Analyzer</h1>
          <p className="mt-5 max-w-2xl text-lg text-slate-700">A MERN + Python AI command center that converts delivery signals, reports, RAID logs, defects, cost, and sentiment into executive-ready project health intelligence.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/login" className="rounded-md bg-ink px-5 py-3 text-sm font-semibold text-white">Open dashboard</Link>
            <Link to="/register" className="rounded-md border border-line bg-white px-5 py-3 text-sm font-semibold text-ink">Create account</Link>
          </div>
          <div className="mt-12 grid gap-4 md:grid-cols-3">
            {[[Activity, "Weighted health scoring"], [Brain, "RAG-ready AI summaries"], [TrendingUp, "Historical comparison"]].map(([Icon, text]) => (
              <div key={text} className="rounded-lg border border-line bg-white p-4 shadow-soft">
                <Icon className="text-sky-700" />
                <p className="mt-3 font-semibold">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </main>
  );
}
