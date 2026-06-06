import React, { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Trash2 } from "lucide-react";
import { api } from "../api/client";
import HealthScoreCard from "../components/dashboard/HealthScoreCard";
import VelocityChart from "../components/dashboard/VelocityChart";
import DefectTrendChart from "../components/dashboard/DefectTrendChart";
import BudgetVarianceChart from "../components/dashboard/BudgetVarianceChart";
import MilestoneTimeline from "../components/dashboard/MilestoneTimeline";
import RiskHeatmap from "../components/dashboard/RiskHeatmap";
import AIInsightCard from "../components/ai/AIInsightCard";
import RecommendationList from "../components/ai/RecommendationList";
import TeamMemberPicker from "../components/projects/TeamMemberPicker.jsx";
import { EmptyState, ErrorState, LoadingState } from "../components/StateMessage";
import { useAuth } from "../context/AuthContext.jsx";
import { projectPermissions } from "../utils/permissions.js";

export default function ProjectOverview() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [snapshot, setSnapshot] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deleting, setDeleting] = useState(false);
  const [teamSaving, setTeamSaving] = useState(false);
  const [teamMessage, setTeamMessage] = useState("");
  const project = snapshot?.project;
  const health = snapshot?.latestHealth;
  const permissions = project ? projectPermissions(user, project) : {};
  const selectedTeam = useMemo(() => project?.teamMembers || [], [project?.teamMembers]);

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

  async function deleteProject() {
    if (!window.confirm(`Delete project "${project.name}"? This cannot be undone.`)) return;
    setDeleting(true);
    setError("");
    try {
      await api.delete(`/projects/${id}`);
      navigate("/projects");
    } catch (err) {
      setError(err.response?.data?.message || "Project delete failed.");
      setDeleting(false);
    }
  }

  async function saveTeam(teamMembers) {
    setTeamSaving(true);
    setTeamMessage("");
    try {
      const teamIds = teamMembers.map((member) => member._id);
      await api.put(`/projects/${id}`, { teamMembers: teamIds });
      setSnapshot((current) => ({
        ...current,
        project: {
          ...current.project,
          teamMembers
        }
      }));
      setTeamMessage("Team updated.");
    } catch (err) {
      setTeamMessage(err.response?.data?.message || "Team update failed.");
    } finally {
      setTeamSaving(false);
    }
  }

  async function saveRole(member, role) {
    setTeamSaving(true);
    setTeamMessage("");
    try {
      const { data } = await api.put(`/users/collaborators/${member._id}/role`, { role, projectId: id });
      setSnapshot((current) => ({
        ...current,
        project: {
          ...current.project,
          teamMembers: (current.project.teamMembers || []).map((item) => (
            String(item?._id || item) === String(data._id) ? { ...item, role: data.role } : item
          ))
        }
      }));
      setTeamMessage("Role updated.");
    } catch (err) {
      setTeamMessage(err.response?.data?.message || "Role update failed.");
    } finally {
      setTeamSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold">{project.name}</h2>
          <p className="text-sm text-slate-500">{project.description}</p>
        </div>
        {permissions.canDeleteProject && (
          <button onClick={deleteProject} disabled={deleting} className="inline-flex items-center gap-2 rounded-md border border-red-200 bg-white px-3 py-2 text-sm font-semibold text-red-700 disabled:opacity-60">
            <Trash2 size={16} />
            {deleting ? "Deleting..." : "Delete project"}
          </button>
        )}
      </div>
      <div className="flex flex-wrap gap-2">
        {[
          ["Health", "health"],
          ["Milestones", "milestones"],
          ["Sprints", "sprints"],
          ["Risks", "risks"],
          ["Issues", "issues"],
          ["Dependencies", "dependencies"],
          ["Defects", "defects"],
          ["Reports", "status-reports"]
        ].map(([label, path]) => (
          <Link key={path} to={`/projects/${id}/${path}`} className="rounded-md border border-line bg-white px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50">{label}</Link>
        ))}
      </div>
      <section className="rounded-lg border border-line bg-white p-5 shadow-soft">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h3 className="text-sm font-semibold text-ink">Team</h3>
            <p className="mt-1 text-sm text-slate-600">
              {(project.teamMembers || []).length ? project.teamMembers.map((member) => member.name || member.email).join(", ") : "No team members assigned."}
            </p>
          </div>
          {teamSaving && <span className="text-sm text-slate-500">Saving...</span>}
        </div>
        {permissions.canManageProject && (
          <div className="mt-4">
            <TeamMemberPicker
              selected={selectedTeam}
              onChange={saveTeam}
              disabled={teamSaving}
              showRoles
              onRoleChange={saveRole}
            />
          </div>
        )}
        {teamMessage && <p className="mt-3 rounded-md border border-line bg-panel p-3 text-sm text-slate-700">{teamMessage}</p>}
      </section>
      <div className="grid gap-4 lg:grid-cols-[360px_1fr]">
        {typeof (health?.overallScore ?? project.healthScore) === "number" ? (
          <HealthScoreCard score={health?.overallScore ?? project.healthScore} status={health?.overallStatus || project.healthStatus || "Not Analyzed"} title="Project health" />
        ) : (
          <div className="rounded-lg border border-line bg-white p-5 shadow-soft">
            <h3 className="text-sm font-semibold text-ink">Project health</h3>
            <p className="mt-3 text-sm text-slate-600">This project has not been analyzed yet. Add project signals, then run health analysis.</p>
          </div>
        )}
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
