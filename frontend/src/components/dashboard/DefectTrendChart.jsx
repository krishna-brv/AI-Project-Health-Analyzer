import React from "react";
import { Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis, CartesianGrid } from "recharts";

export default function DefectTrendChart({ data = [] }) {
  const chartData = data.map((d, i) => ({ name: d.module || `Defect ${i + 1}`, severity: d.severity === "Critical" ? 4 : d.severity === "High" ? 3 : d.severity === "Medium" ? 2 : 1 }));
  return (
    <div className="h-72 rounded-lg border border-line bg-white p-4 shadow-soft">
      <h3 className="mb-3 text-sm font-semibold text-ink">Defect severity trend</h3>
      <ResponsiveContainer width="100%" height="88%">
        <LineChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="name" />
          <YAxis domain={[0, 4]} />
          <Tooltip />
          <Line type="monotone" dataKey="severity" stroke="#c93434" strokeWidth={3} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
