import React, { useEffect, useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import { api } from "../api/client";
import DataTable from "../components/DataTable";
import FileUploadBox from "../components/reports/FileUploadBox";
import AIInsightCard from "../components/ai/AIInsightCard";
import RecommendationList from "../components/ai/RecommendationList";
import ExecutiveSummaryCard from "../components/ai/ExecutiveSummaryCard";
import AlertList from "../components/dashboard/AlertList";
import HealthScoreCard from "../components/dashboard/HealthScoreCard";
import RiskHeatmap from "../components/dashboard/RiskHeatmap";
import VelocityChart from "../components/dashboard/VelocityChart";
import DefectTrendChart from "../components/dashboard/DefectTrendChart";
import MilestoneTimeline from "../components/dashboard/MilestoneTimeline";
import { EmptyState, ErrorState, LoadingState } from "../components/StateMessage";

const config = {
  health: { title: "Project health dashboard", key: "health" },
  milestones: { title: "Milestones", key: "milestones", columns: ["title", "status", "progress", "slippageDays"] },
  sprints: { title: "Sprint metrics", key: "sprints", columns: ["name", "plannedStoryPoints", "completedStoryPoints", "velocity", "spillover"] },
  risks: { title: "Risks", key: "risks", columns: ["title", "category", "probability", "impact", "severity", "status"] },
  issues: { title: "Issues", key: "issues", columns: ["title", "severity", "status", "dueDate"] },
  dependencies: { title: "Dependencies", key: "dependencies", columns: ["title", "externalTeam", "status", "delayReason"] },
  defects: { title: "Defects", key: "defects", columns: ["title", "module", "severity", "status"] },
  "status-reports": { title: "Status reports", key: "statusReports", columns: ["title", "sentiment", "aiSummary"] },
  upload: { title: "Upload reports", key: "upload" },
  "ai-analysis": { title: "AI analysis", key: "ai" },
  recommendations: { title: "Recommendations", key: "recommendations" },
  alerts: { title: "Alerts", key: "alerts", columns: ["title", "message", "severity"] },
  "executive-summary": { title: "Executive summary", key: "summary" },
  "historical-comparison": { title: "Historical comparison", key: "history" }
};

export default function ModulePage({ type }) {
  const { id } = useParams();
  const [snapshot, setSnapshot] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionMessage, setActionMessage] = useState("");
  const page = config[type] || config.health;

  function load() {
    setLoading(true);
    setError("");
    api.get(`/projects/${id}/dashboard`)
      .then((r) => setSnapshot(r.data))
      .catch((err) => setError(err.response?.data?.message || "Project API is unavailable."))
      .finally(() => setLoading(false));
  }

  useEffect(() => { load(); }, [id]);

  async function analyzeHealth() {
    setActionMessage("Running AI analysis...");
    try {
      const { data } = await api.post(`/projects/${id}/analyze-health`);
      setActionMessage(data.llmWarning || "AI analysis stored successfully.");
      load();
    } catch (err) {
      setActionMessage(err.response?.data?.details || err.response?.data?.message || "AI analysis failed. Check that the backend and FastAPI service are running.");
    }
  }

  const columns = useMemo(() => (page.columns || []).map((key) => ({ key, label: key.replace(/([A-Z])/g, " $1") })), [page.columns]);

  if (loading) return <LoadingState title={`Loading ${page.title.toLowerCase()}`} />;
  if (error) return <ErrorState title={`${page.title} unavailable`} message={error} />;
  if (!snapshot?.project) return <EmptyState title="Project not found" message="Select an existing project from the projects page." />;

  const health = snapshot.latestHealth;

  if (page.key === "health") {
    return (
      <Section title={page.title} action={<button onClick={analyzeHealth} className="rounded-md bg-ink px-4 py-2 text-sm font-semibold text-white">Run AI analysis</button>}>
        {actionMessage && <div className="rounded-md border border-line bg-white p-3 text-sm text-slate-700">{actionMessage}</div>}
        <div className="grid gap-4 lg:grid-cols-[340px_1fr]">
          <HealthScoreCard score={health?.overallScore || snapshot.project.healthScore || 0} status={health?.overallStatus || snapshot.project.healthStatus || "Amber"} title="Weighted health score" />
          <AIInsightCard title="Scoring explanation" items={health?.reasons || ["No AI health analysis exists yet for this project."]} />
        </div>
        <div className="grid gap-4 lg:grid-cols-3">
          <VelocityChart data={snapshot.sprints || []} />
          <DefectTrendChart data={snapshot.defects || []} />
          <RiskHeatmap risks={snapshot.risks || []} />
        </div>
      </Section>
    );
  }

  if (page.key === "upload") return <Section title={page.title}><FileUploadBox projectId={id} /></Section>;
  if (page.key === "ai") return <Section title={page.title}><AIInsightCard title="Detected risks and blockers" items={health?.reasons || []} /><RecommendationList recommendations={health?.recommendations || []} /></Section>;
  if (page.key === "recommendations") return <Section title={page.title}><RecommendationList recommendations={health?.recommendations || []} /></Section>;
  if (page.key === "summary") return <Section title={page.title}><ExecutiveSummaryCard health={health} /></Section>;
  if (page.key === "history") return <Section title={page.title}><HistoryComparison projectId={id} /></Section>;
  if (page.key === "milestones") return <Section title={page.title}><MilestoneTimeline milestones={snapshot.milestones || []} /><DataTable columns={columns} rows={snapshot[page.key] || []} /></Section>;
  if (page.key === "alerts") return <Section title={page.title}><AlertList alerts={snapshot.alerts || []} /><DataTable columns={columns} rows={snapshot.alerts || []} /></Section>;

  return <Section title={page.title}><DataTable columns={columns} rows={snapshot[page.key] || []} /></Section>;
}

function Section({ title, action, children }) {
  return <div className="space-y-4"><div className="flex items-center justify-between"><h2 className="text-xl font-bold">{title}</h2>{action}</div>{children}</div>;
}

function HistoryComparison({ projectId }) {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  async function compare() {
    setError("");
    try {
      const response = await api.post(`/projects/${projectId}/compare-history`);
      setData(response.data);
    } catch (err) {
      setError(err.response?.data?.message || "Historical comparison failed. Check that the FastAPI service is running.");
    }
  }

  return (
    <div className="rounded-lg border border-line bg-white p-5 shadow-soft">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-ink">Similar historical delivery patterns</h3>
        <button onClick={compare} className="rounded-md bg-ink px-3 py-2 text-sm font-semibold text-white">Compare</button>
      </div>
      {error && <p className="mt-3 rounded-md bg-red-50 p-3 text-sm text-red-800">{error}</p>}
      {!data && !error && <p className="mt-3 text-sm text-slate-600">Run comparison to retrieve similar historical projects from the AI vector store.</p>}
      {data && <DataTable columns={[
        { key: "name", label: "Historical project" },
        { key: "finalOutcome", label: "Outcome" },
        { key: "delayDays", label: "Delay days" },
        { key: "summary", label: "Pattern" }
      ]} rows={data.similarCases || []} />}
    </div>
  );
}
