import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api/client";
import DataTable from "../components/DataTable";
import ProjectStatusBadge from "../components/ProjectStatusBadge";
import { currency } from "../utils/format";
import { ErrorState, LoadingState } from "../components/StateMessage";

export default function Projects() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    api.get("/projects")
      .then((r) => setProjects(r.data))
      .catch((err) => setError(err.response?.data?.message || "Projects API is unavailable."))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingState title="Loading projects" />;
  if (error) return <ErrorState title="Projects unavailable" message={error} />;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold">Projects</h2>
        <Link to="/projects/new" className="rounded-md bg-ink px-4 py-2 text-sm font-semibold text-white">Create project</Link>
      </div>
      <DataTable columns={[
        { key: "name", label: "Project", render: (r) => <Link className="font-semibold text-sky-800" to={`/projects/${r._id}/overview`}>{r.name}</Link> },
        { key: "healthStatus", label: "Health", render: (r) => <ProjectStatusBadge status={r.healthStatus} /> },
        { key: "healthScore", label: "Score" },
        { key: "budget", label: "Budget", render: (r) => currency(r.budget) },
        { key: "actualCost", label: "Actual cost", render: (r) => currency(r.actualCost) }
      ]} rows={projects} />
    </div>
  );
}
