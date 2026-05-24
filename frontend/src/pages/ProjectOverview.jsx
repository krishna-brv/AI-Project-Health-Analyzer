import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { api } from "../api/client";
import HealthScoreCard from "../components/dashboard/HealthScoreCard";
import VelocityChart from "../components/dashboard/VelocityChart";
import DefectTrendChart from "../components/dashboard/DefectTrendChart";
import BudgetVarianceChart from "../components/dashboard/BudgetVarianceChart";
import MilestoneTimeline from "../components/dashboard/MilestoneTimeline";
import RiskHeatmap from "../components/dashboard/RiskHeatmap";
import AIInsightCard from "../components/ai/AIInsightCard";
import RecommendationList from "../components/ai/RecommendationList";
import { EmptyState, ErrorState, LoadingState } from "../components/StateMessage";

export default function ProjectOverview() {
  const { id } = useParams();
  const [snapshot, setSnapshot] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    setError("");
    setLoading(true);
    api.get(`/projects/${id}/dashboard`)
      .then((r) => setSnapshot(r.data))
      .catch((err) => setError(err.response?.data?.message || "Project dashboard API is unavailable."))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <LoadingState title="Loading project dashboard" />;
  if (error) return <ErrorState title="Project unavailable" message={error} />;
  if (!snapshot?.project) return <EmptyState title="Project not found" message="Select an existing project from the projects page." />;

  const project = snapshot.project;
  const health = snapshot.latestHealth;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold">{project.name}</h2>
        <p className="text-sm text-slate-500">{project.description}</p>
      </div>
      <div className="grid gap-4 lg:grid-cols-[360px_1fr]">
        <HealthScoreCard score={health?.overallScore || project.healthScore || 0} status={health?.overallStatus || project.healthStatus || "Amber"} title="Project health" />
        <AIInsightCard items={health?.reasons || ["Run AI health analysis to generate explainable scoring reasons."]} />
      </div>
      <div className="grid gap-4 xl:grid-cols-3">
        <VelocityChart data={snapshot.sprints || []} />
        <DefectTrendChart data={snapshot.defects || []} />
        <BudgetVarianceChart budget={project.budget} actualCost={project.actualCost} />
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <MilestoneTimeline milestones={snapshot.milestones || []} />
        <RiskHeatmap risks={snapshot.risks || []} />
      </div>
      <RecommendationList recommendations={health?.recommendations || ["Run AI analysis to generate corrective action recommendations."]} />
    </div>
  );
}
