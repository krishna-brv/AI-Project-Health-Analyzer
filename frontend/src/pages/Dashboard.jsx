import React, { useEffect, useState } from "react";
import { AlertTriangle, Briefcase, Gauge, ShieldAlert } from "lucide-react";
import { api } from "../api/client";
import KpiCard from "../components/dashboard/KpiCard";
import HealthScoreCard from "../components/dashboard/HealthScoreCard";
import DataTable from "../components/DataTable";
import ProjectStatusBadge from "../components/ProjectStatusBadge";
import { EmptyState, ErrorState, LoadingState } from "../components/StateMessage";

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    api.get("/dashboard/portfolio-health")
      .then((r) => setData(r.data))
      .catch((err) => setError(err.response?.data?.message || "Portfolio API is unavailable."))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingState title="Loading portfolio health" />;
  if (error) return <ErrorState title="Dashboard unavailable" message={error} />;
  if (!data?.projects?.length) {
    return <EmptyState title="No projects in MongoDB" message="Create a project or run the backend seed script to load starter records." />;
  }

  const status = data.avgScore >= 80 ? "Green" : data.avgScore >= 60 ? "Amber" : "Red";

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-4">
        <KpiCard label="Active projects" value={data.projects.length} caption="Across monitored portfolio" icon={Briefcase} />
        <KpiCard label="Average score" value={data.avgScore} caption="Weighted health index" icon={Gauge} />
        <KpiCard label="Open risks" value={data.openRisks} caption="Non-closed RAID signals" icon={AlertTriangle} />
        <KpiCard label="Open issues" value={data.openIssues} caption="Delivery blockers tracked" icon={ShieldAlert} />
      </div>
      <div className="grid gap-4 lg:grid-cols-[360px_1fr]">
        <HealthScoreCard score={data.avgScore} status={status} />
        <DataTable columns={[
          { key: "name", label: "Project" },
          { key: "methodology", label: "Methodology" },
          { key: "healthStatus", label: "Health", render: (r) => <ProjectStatusBadge status={r.healthStatus} /> },
          { key: "healthScore", label: "Score" }
        ]} rows={data.projects} />
      </div>
    </div>
  );
}
