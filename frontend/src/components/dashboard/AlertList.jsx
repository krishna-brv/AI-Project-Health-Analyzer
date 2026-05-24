import React from "react";
export default function AlertList({ alerts = [] }) {
  return (
    <div className="rounded-lg border border-line bg-white p-4 shadow-soft">
      <h3 className="mb-3 text-sm font-semibold text-ink">Alerts timeline</h3>
      <div className="space-y-3">
        {alerts.map((alert) => (
          <div key={alert._id || alert.title} className="border-l-4 border-amber-400 bg-slate-50 p-3">
            <p className="text-sm font-semibold">{alert.title}</p>
            <p className="mt-1 text-sm text-slate-600">{alert.message}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
