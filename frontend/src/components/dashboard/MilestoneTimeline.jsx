import React from "react";
export default function MilestoneTimeline({ milestones = [] }) {
  return (
    <div className="rounded-lg border border-line bg-white p-4 shadow-soft">
      <h3 className="mb-4 text-sm font-semibold text-ink">Milestone timeline</h3>
      <div className="space-y-4">
        {milestones.map((m) => (
          <div key={m._id || m.title}>
            <div className="flex items-center justify-between text-sm">
              <span className="font-medium">{m.title}</span>
              <span className="text-slate-500">{m.progress || 0}%</span>
            </div>
            <div className="mt-2 h-2 rounded bg-slate-100">
              <div className="h-2 rounded bg-sky-600" style={{ width: `${m.progress || 0}%` }} />
            </div>
            <p className="mt-1 text-xs text-slate-500">{m.status} · {m.slippageDays || 0} slippage days</p>
          </div>
        ))}
      </div>
    </div>
  );
}
