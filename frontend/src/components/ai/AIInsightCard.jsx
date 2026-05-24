import React from "react";
import { Brain } from "lucide-react";

export default function AIInsightCard({ title = "AI explanation", items = [] }) {
  return (
    <div className="rounded-lg border border-line bg-white p-4 shadow-soft">
      <div className="mb-3 flex items-center gap-2">
        <Brain size={18} className="text-sky-700" />
        <h3 className="text-sm font-semibold text-ink">{title}</h3>
      </div>
      <div className="space-y-2">
        {items.map((item) => <p key={item} className="rounded-md bg-slate-50 p-3 text-sm text-slate-700">{item}</p>)}
      </div>
    </div>
  );
}
