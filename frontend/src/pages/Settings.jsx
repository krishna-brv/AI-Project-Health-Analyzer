import React from "react";
export default function Settings() {
  return (
    <div className="space-y-4">
      <h2 className="text-xl font-bold">Settings</h2>
      <div className="rounded-lg border border-line bg-white p-5 shadow-soft">
        <div className="grid gap-4 md:grid-cols-2">
          {["Health score thresholds", "AI provider", "Notification rules", "Portfolio governance cadence"].map((label) => (
            <label key={label} className="flex items-center justify-between rounded-md border border-line p-3">
              <span className="text-sm font-medium">{label}</span>
              <input type="checkbox" defaultChecked className="h-4 w-4" />
            </label>
          ))}
        </div>
      </div>
    </div>
  );
}
