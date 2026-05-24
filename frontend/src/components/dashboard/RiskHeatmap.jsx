import React from "react";
export default function RiskHeatmap({ risks = [] }) {
  const cell = (p, i) => risks.filter((r) => Number(r.probability || 1) === p && Number(r.impact || 1) === i).length;
  return (
    <div className="rounded-lg border border-line bg-white p-4 shadow-soft">
      <h3 className="mb-3 text-sm font-semibold text-ink">Risk heatmap</h3>
      <div className="grid grid-cols-5 gap-1">
        {[5, 4, 3, 2, 1].flatMap((impact) =>
          [1, 2, 3, 4, 5].map((prob) => {
            const count = cell(prob, impact);
            const hot = prob * impact;
            return (
              <div key={`${prob}-${impact}`} className={`flex aspect-square items-center justify-center rounded text-sm font-semibold ${hot > 16 ? "bg-red-500 text-white" : hot > 9 ? "bg-amber-400 text-ink" : "bg-emerald-100 text-emerald-800"}`}>
                {count || ""}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
