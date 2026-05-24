import React from "react";

export function LoadingState({ title = "Loading data" }) {
  return (
    <div className="rounded-lg border border-line bg-white p-6 text-sm text-slate-600 shadow-soft">
      {title}...
    </div>
  );
}

export function ErrorState({ title = "Unable to load data", message }) {
  return (
    <div className="rounded-lg border border-red-200 bg-red-50 p-5 text-sm text-red-800">
      <p className="font-semibold">{title}</p>
      <p className="mt-1">{message || "Check that the backend server is running and the API URL is correct."}</p>
    </div>
  );
}

export function EmptyState({ title = "No records yet", message = "Create records to populate this view." }) {
  return (
    <div className="rounded-lg border border-line bg-white p-6 text-sm text-slate-600 shadow-soft">
      <p className="font-semibold text-ink">{title}</p>
      <p className="mt-1">{message}</p>
    </div>
  );
}
