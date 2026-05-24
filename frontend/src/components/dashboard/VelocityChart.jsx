import React from "react";
import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

export default function VelocityChart({ data = [] }) {
  return (
    <div className="h-72 rounded-lg border border-line bg-white p-4 shadow-soft">
      <h3 className="mb-3 text-sm font-semibold text-ink">Sprint velocity</h3>
      <ResponsiveContainer width="100%" height="88%">
        <BarChart data={data}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="name" />
          <YAxis />
          <Tooltip />
          <Legend />
          <Bar dataKey="plannedStoryPoints" fill="#64748b" name="Planned" />
          <Bar dataKey="completedStoryPoints" fill="#1f8a70" name="Completed" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
