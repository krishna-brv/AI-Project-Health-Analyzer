import React from "react";
import { CheckCircle2 } from "lucide-react";

export default function RecommendationList({ recommendations = [] }) {
  return (
    <div className="rounded-lg border border-line bg-white p-4 shadow-soft">
      <h3 className="mb-3 text-sm font-semibold text-ink">Corrective actions</h3>
      <div className="space-y-3">
        {recommendations.map((rec) => (
          <div key={rec} className="flex gap-3 rounded-md border border-line p-3">
            <CheckCircle2 size={18} className="mt-0.5 text-emerald-600" />
            <p className="text-sm text-slate-700">{rec}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
