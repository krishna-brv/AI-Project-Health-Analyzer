import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Activity, ArrowRight, RefreshCw } from "lucide-react";
import { api } from "../api/client";
import HealthScoreCard from "../components/dashboard/HealthScoreCard";
import AIInsightCard from "../components/ai/AIInsightCard";
import RecommendationList from "../components/ai/RecommendationList";
import ProjectStatusBadge from "../components/ProjectStatusBadge";
import { EmptyState, ErrorState, LoadingState } from "../components/StateMessage";
import { useAuth } from "../context/AuthContext.jsx";
import { projectPermissions } from "../utils/permissions.js";

export default function ProjectIntake() {
  const { user } = useAuth();
  const [projects, setProjects] = useState([]);
  const [selectedId, setSelectedId] = useState("");
  const [snapshot, setSnapshot] = useState(null);
  const [loadingProjects, setLoadingProjects] = useState(true);
  const [loadingSnapshot, setLoadingSnapshot] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [error, setError] = useState("");
  const [actionMessage, setActionMessage] = useState("");

  useEffect(() => {
    setError("");
    api.get("/projects")
      .then((response) => {
        setProjects(response.data);
        setSelectedId(response.data[0]?._id || "");
      })
      .catch((err) => setError(err.response?.data?.message || "Projects API is unavailable."))
      .finally(() => setLoadingProjects(false));
  }, []);

  useEffect(() => {
    if (!selectedId) {
      setSnapshot(null);
      return;
    }

    setError("");
    setActionMessage("");
    setLoadingSnapshot(true);
    api.get(`/projects/${selectedId}/dashboard`)
      .then((response) => setSnapshot(response.data))
      .catch((err) => setError(err.response?.data?.message || "Project dashboard API is unavailable."))
      .finally(() => setLoadingSnapshot(false));
  }, [selectedId]);

  const selectedProject = useMemo(
    () => projects.find((project) => project._id === selectedId),
    [projects, selectedId]
  );

  const project = snapshot?.project || selectedProject;
  const health = snapshot?.latestHealth;
  const score = health?.overallScore ?? project?.healthScore;
  const status = health?.overallStatus || project?.healthStatus || "Not Analyzed";
  const permissions = projectPermissions(user, project);

  async function analyzeHealth() {
    if (!selectedId) return;
    setAnalyzing(true);
    setError("");
    setActionMessage("");
    try {
      await api.post(`/projects/${selectedId}/analyze-health`);
      const { data } = await api.get(`/projects/${selectedId}/dashboard`);
      setSnapshot(data);
      setActionMessage("Health analysis updated for the selected project.");
    } catch (err) {
      setError(err.response?.data?.message || "Health analysis failed. Check backend and AI service logs.");
    } finally {
      setAnalyzing(false);
    }
  }

  if (loadingProjects) return <LoadingState title="Loading your projects" />;
  if (error && !projects.length) return <ErrorState title="Analyze project unavailable" message={error} />;
  if (!projects.length) {
    return (
      <EmptyState
        title="No projects available"
        message="Create a project first, then return here to analyze its health."
      />
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold">Analyze Project</h2>
          <p className="mt-1 max-w-3xl text-sm text-slate-600">
            Select one of your projects to view its current health and run a fresh analysis.
          </p>
        </div>
        {project?._id && (
          <Link
            to={`/projects/${project._id}/overview`}
            className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-line bg-white text-ink hover:bg-slate-50"
            title="Open project details"
          >
            <ArrowRight size={18} />
          </Link>
        )}
      </div>

      <section className="rounded-lg border border-line bg-white p-5 shadow-soft">
        <div className="grid gap-4 lg:grid-cols-[1fr_auto] lg:items-end">
          <label>
            <span className="text-sm font-medium text-slate-600">Project</span>
            <select
              value={selectedId}
              onChange={(event) => setSelectedId(event.target.value)}
              className="mt-1 w-full rounded-md border border-line px-3 py-2 focus-ring"
            >
              {projects.map((item) => (
                <option key={item._id} value={item._id}>
                  {item.name}
                </option>
              ))}
            </select>
          </label>
          {permissions.canContribute && (
            <button
              onClick={analyzeHealth}
              disabled={analyzing || loadingSnapshot || !selectedId}
              className="inline-flex items-center justify-center gap-2 rounded-md bg-ink px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-60"
            >
              {analyzing ? <RefreshCw size={18} className="animate-spin" /> : <Activity size={18} />}
              {analyzing ? "Analyzing..." : "Analyze health"}
            </button>
          )}
        </div>
      </section>

      {error && <div className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-800">{error}</div>}
      {actionMessage && <div className="rounded-md border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800">{actionMessage}</div>}

      {loadingSnapshot ? (
        <LoadingState title="Loading selected project health" />
      ) : (
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-lg font-bold">{project?.name}</h3>
              {project?.description && <p className="mt-1 text-sm text-slate-500">{project.description}</p>}
            </div>
            <ProjectStatusBadge status={status} />
          </div>

          <div className="grid gap-4 lg:grid-cols-[340px_1fr]">
            {typeof score === "number" ? (
              <HealthScoreCard score={score} status={status} title="Selected project health" />
            ) : (
              <div className="rounded-lg border border-line bg-white p-5 shadow-soft">
                <h4 className="text-sm font-semibold text-ink">Selected project health</h4>
                <p className="mt-3 text-sm text-slate-600">
                  This project has not been analyzed yet. Run health analysis to generate a score.
                </p>
              </div>
            )}
            <AIInsightCard
              title="Why this status"
              items={health?.reasons || ["Run health analysis to generate explainable scoring reasons for this project."]}
            />
          </div>

          <RecommendationList
            recommendations={health?.recommendations || ["Run health analysis to generate corrective action recommendations."]}
          />
          {health?.llmWarning && <p className="rounded-md border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">{health.llmWarning}</p>}
        </section>
      )}
    </div>
  );
}
