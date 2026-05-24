import React from "react";
export default function ExecutiveSummaryCard({ health }) {
  const status = health?.overallStatus || "Amber";
  const score = health?.overallScore || 64;
  return (
    <div className="rounded-lg border border-line bg-white p-5 shadow-soft">
      <p className="text-sm font-semibold text-slate-500">Leadership summary</p>
      <h3 className="mt-2 text-2xl font-bold text-ink">{status} · {score}</h3>
      <p className="mt-3 max-w-3xl text-slate-700">
        Delivery confidence is constrained by the strongest negative signals across schedule, dependencies, quality, and stakeholder sentiment. The recommended governance response is to confirm recovery owners, dates, and escalation paths.
      </p>
      <div className="mt-4 grid gap-3 md:grid-cols-3">
        {["Decision needed", "Owner alignment", "Next checkpoint"].map((item) => (
          <div key={item} className="rounded-md bg-slate-50 p-3 text-sm font-semibold">{item}</div>
        ))}
      </div>
    </div>
  );
}
