import React from "react";
import { motion } from "framer-motion";
import ProjectStatusBadge from "../ProjectStatusBadge";

export default function HealthScoreCard({ score = 0, status = "Amber", title = "Portfolio health" }) {
  const degrees = Math.min(100, Math.max(0, score)) * 1.8;
  return (
    <section className="rounded-lg border border-line bg-white p-5 shadow-soft">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-slate-500">{title}</p>
          <h2 className="mt-1 text-3xl font-bold text-ink">{score}</h2>
        </div>
        <ProjectStatusBadge status={status} />
      </div>
      <div className="mt-6 h-28 overflow-hidden">
        <div className="relative mx-auto h-48 w-48 rounded-full bg-slate-100">
          <motion.div
            initial={{ rotate: 0 }}
            animate={{ rotate: degrees }}
            className="absolute left-1/2 top-1/2 h-1 w-20 origin-left rounded bg-ink"
          />
          <div className="absolute inset-4 rounded-full border-[18px] border-slate-200 border-t-emerald-500 border-r-amber-400 border-b-red-500" />
        </div>
      </div>
    </section>
  );
}
