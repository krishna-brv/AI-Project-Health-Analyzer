import React from "react";
export default function ConfirmDialog({ title = "Confirm action", message = "This action will update project data." }) {
  return (
    <div className="rounded-lg border border-line bg-white p-4 shadow-soft">
      <h3 className="text-sm font-semibold text-ink">{title}</h3>
      <p className="mt-2 text-sm text-slate-600">{message}</p>
      <div className="mt-4 flex gap-2">
        <button className="rounded-md border border-line px-3 py-2 text-sm">Cancel</button>
        <button className="rounded-md bg-ink px-3 py-2 text-sm text-white">Confirm</button>
      </div>
    </div>
  );
}
