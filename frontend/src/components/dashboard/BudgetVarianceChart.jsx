import React from "react";
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";

export default function BudgetVarianceChart({ budget = 0, actualCost = 0 }) {
  const remaining = Math.max(budget - actualCost, 0);
  const data = [{ name: "Actual", value: actualCost }, { name: "Remaining", value: remaining }];
  return (
    <div className="h-72 rounded-lg border border-line bg-white p-4 shadow-soft">
      <h3 className="mb-3 text-sm font-semibold text-ink">Budget variance</h3>
      <ResponsiveContainer width="100%" height="88%">
        <PieChart>
          <Pie data={data} dataKey="value" innerRadius={56} outerRadius={90} paddingAngle={4}>
            <Cell fill="#3b82f6" />
            <Cell fill="#d9e1ec" />
          </Pie>
          <Tooltip />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}
