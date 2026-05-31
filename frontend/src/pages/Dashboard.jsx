import React, { useEffect, useMemo, useState } from "react";
import { AlertTriangle, Briefcase, Gauge, RefreshCw, ShieldAlert, Wifi } from "lucide-react";
import { Link } from "react-router-dom";
import { api } from "../api/client";
import KpiCard from "../components/dashboard/KpiCard";
import HealthScoreCard from "../components/dashboard/HealthScoreCard";
import DataTable from "../components/DataTable";
import ProjectStatusBadge from "../components/ProjectStatusBadge";
import AlertList from "../components/dashboard/AlertList";
import { EmptyState, ErrorState, LoadingState } from "../components/StateMessage";

const REFRESH_MS = 5000;

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [lastUpdated, setLastUpdated] = useState(null);

  async function load({ silent = false } = {}) {
    if (silent) setRefreshing(true);
    if (!silent) setLoading(true);
    setError("");
    try {
      const response = await api.get("/dashboard/portfolio-health");
      setData(response.data);
      setLastUpdated(new Date(response.data.fetchedAt || Date.now()));
    } catch (err) {
      setError(err.response?.data?.message || "Portfolio API is unavailable.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }

  useEffect(() => {
    load();
    const timer = window.setInterval(() => load({ silent: true }), REFRESH_MS);
    return () => window.clearInterval(timer);
  }, []);

  const status = useMemo(() => {
    if (typeof data?.avgScore !== "number") return "Not Analyzed";
    const score = data.avgScore;
    return score >= 80 ? "Green" : score >= 60 ? "Amber" : "Red";
  }, [data?.avgScore]);

  if (loading) return <LoadingState title="Loading portfolio health" />;
  if (error && !data) return <ErrorState title="Dashboard unavailable" message={error} />;
  if (!data?.projects?.length) {
    return <EmptyState title="No live projects available" message="Create or join a project to start monitoring delivery health." />;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-sm text-slate-600">
          <span className="inline-flex items-center gap-2 rounded-md border border-emerald-200 bg-emerald-50 px-3 py-1.5 font-semibold text-emerald-800">
            <Wifi size={16} />
            Live
          </span>
          <span>Auto-refresh every {REFRESH_MS / 1000}s</span>
          {lastUpdated && <span>Last updated {lastUpdated.toLocaleTimeString()}</span>}
          {error && <span className="text-red-700">Latest refresh failed</span>}
        </div>
        <button onClick={() => load({ silent: true })} className="inline-flex items-center gap-2 rounded-md border border-line bg-white px-3 py-2 text-sm font-semibold text-ink">
          <RefreshCw size={16} className={refreshing ? "animate-spin" : ""} />
          Refresh
        </button>
      </div>
      <div className="grid gap-4 md:grid-cols-4">
        <KpiCard label="Active projects" value={data.activeProjects ?? data.projects.length} caption="Currently in delivery" icon={Briefcase} />
        <KpiCard label="Average score" value={data.avgScore ?? "N/A"} caption={`${data.scoredProjects || 0} scored projects`} icon={Gauge} />
        <KpiCard label="Open risks" value={data.openRisks} caption="Non-closed RAID signals" icon={AlertTriangle} />
        <KpiCard label="Open issues" value={data.openIssues} caption="Delivery blockers tracked" icon={ShieldAlert} />
      </div>
      <div className="grid gap-4 lg:grid-cols-[360px_1fr]">
        {typeof data.avgScore === "number" ? (
          <HealthScoreCard score={data.avgScore} status={status} />
        ) : (
          <div className="rounded-lg border border-line bg-white p-5 shadow-soft">
            <h3 className="text-sm font-semibold text-ink">Portfolio health</h3>
            <p className="mt-3 text-sm text-slate-600">No project has been analyzed yet. Run health analysis on a project to generate a real score.</p>
          </div>
        )}
        <DataTable columns={[
          { key: "name", label: "Project", render: (r) => <Link className="font-semibold text-sky-800 hover:underline" to={`/projects/${r._id}/overview`}>{r.name}</Link> },
          { key: "methodology", label: "Methodology" },
          { key: "healthStatus", label: "Health", render: (r) => <ProjectStatusBadge status={r.healthStatus || "Not Analyzed"} /> },
          { key: "healthScore", label: "Score", render: (r) => r.healthScore ?? "N/A" },
          { key: "lastSignalAt", label: "Latest signal", render: (r) => formatTime(r.lastSignalAt) }
        ]} rows={data.projects} />
      </div>
      <AlertList alerts={data.alerts || []} />
    </div>
  );
}

function formatTime(value) {
  if (!value) return "No analysis yet";
  return new Date(value).toLocaleString();
}
