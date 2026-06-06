import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Trash2 } from "lucide-react";
import { api } from "../api/client";
import DataTable from "../components/DataTable";
import ProjectStatusBadge from "../components/ProjectStatusBadge";
import { currency } from "../utils/format";
import { ErrorState, LoadingState } from "../components/StateMessage";
import { useAuth } from "../context/AuthContext.jsx";
import { canCreateProject, projectPermissions } from "../utils/permissions.js";

export default function Projects() {
  const { user } = useAuth();
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    load();
  }, []);

  function load() {
    api.get("/projects")
      .then((r) => setProjects(r.data))
      .catch((err) => setError(err.response?.data?.message || "Projects API is unavailable."))
      .finally(() => setLoading(false));
  }

  async function removeProject(project) {
    if (!window.confirm(`Delete project "${project.name}"? This cannot be undone.`)) return;
    try {
      await api.delete(`/projects/${project._id}`);
      setProjects((current) => current.filter((item) => item._id !== project._id));
    } catch (err) {
      setError(err.response?.data?.message || "Project delete failed.");
    }
  }

  if (loading) return <LoadingState title="Loading projects" />;
  if (error) return <ErrorState title="Projects unavailable" message={error} />;

  const columns = [
    { key: "name", label: "Project", render: (r) => <Link className="font-semibold text-sky-800" to={`/projects/${r._id}/overview`}>{r.name}</Link> },
    { key: "healthStatus", label: "Health", render: (r) => <ProjectStatusBadge status={r.healthStatus || "Not Analyzed"} /> },
    { key: "healthScore", label: "Score", render: (r) => r.healthScore ?? "N/A" },
    { key: "budget", label: "Budget", render: (r) => currency(r.budget) },
    { key: "actualCost", label: "Actual cost", render: (r) => currency(r.actualCost) }
  ];

  if (projects.some((project) => projectPermissions(user, project).canDeleteProject)) {
    columns.push({
      key: "actions",
      label: "",
      render: (r) => projectPermissions(user, r).canDeleteProject ? (
        <button onClick={() => removeProject(r)} className="rounded-md border border-red-200 p-2 text-red-700 hover:bg-red-50" title="Delete project">
          <Trash2 size={16} />
        </button>
      ) : null
    });
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold">Projects</h2>
        {canCreateProject(user) && <Link to="/projects/new" className="rounded-md bg-ink px-4 py-2 text-sm font-semibold text-white">Create project</Link>}
      </div>
      <DataTable columns={columns} rows={projects} />
    </div>
  );
}
