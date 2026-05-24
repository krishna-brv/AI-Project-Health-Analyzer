import React, { useState } from "react";
import { Link } from "react-router-dom";
import { Activity, ChevronDown, ChevronRight, Plus, Trash2 } from "lucide-react";
import { api } from "../api/client";
import HealthScoreCard from "../components/dashboard/HealthScoreCard";
import AIInsightCard from "../components/ai/AIInsightCard";
import RecommendationList from "../components/ai/RecommendationList";
import ProjectStatusBadge from "../components/ProjectStatusBadge";

const blankProject = {
  name: "",
  description: "",
  methodology: "Hybrid",
  startDate: "",
  plannedEndDate: "",
  budget: "",
  actualCost: ""
};

export default function ProjectIntake() {
  const [project, setProject] = useState(blankProject);
  const [statusText, setStatusText] = useState("");
  const [showDetails, setShowDetails] = useState(false);
  const [milestones, setMilestones] = useState([]);
  const [risks, setRisks] = useState([]);
  const [issues, setIssues] = useState([]);
  const [dependencies, setDependencies] = useState([]);
  const [defects, setDefects] = useState([]);
  const [sprints, setSprints] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);

  async function submit(e) {
    e.preventDefault();
    setError("");
    setResult(null);
    setLoading(true);
    try {
      const payload = {
        project: cleanPayload({
          ...project,
          budget: project.budget === "" ? undefined : Number(project.budget),
          actualCost: project.actualCost === "" ? undefined : Number(project.actualCost)
        }),
        statusText,
        milestones: normalizeNumbers(milestones, ["progress", "slippageDays"]),
        risks: normalizeNumbers(risks, ["probability", "impact"]),
        issues,
        dependencies,
        defects,
        sprints: normalizeNumbers(sprints, ["plannedStoryPoints", "completedStoryPoints", "velocity", "spillover"])
      };
      const { data } = await api.post("/projects/intake/analyze", payload);
      setResult(data);
    } catch (err) {
      const message = err.response?.data?.details || err.response?.data?.message || err.message;
      setError(message || "Live analysis failed. Check backend, MongoDB, and AI service.");
    } finally {
      setLoading(false);
    }
  }

  const analysis = result?.analysis;

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold">Analyze a Live Project</h2>
          <p className="mt-1 max-w-3xl text-sm text-slate-600">
            Start with a short project profile and current status. Add detailed delivery signals only when you have them.
          </p>
        </div>
        {result?.project && <Link to={`/projects/${result.project._id}/overview`} className="rounded-md border border-line bg-white px-4 py-2 text-sm font-semibold">Open project</Link>}
      </div>

      <form onSubmit={submit} className="space-y-5">
        <section className="rounded-lg border border-line bg-white p-5 shadow-soft">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h3 className="text-sm font-semibold text-ink">Required project input</h3>
              <p className="mt-1 text-sm text-slate-500">Three fields are enough to generate an initial health read.</p>
            </div>
            <span className="rounded-md bg-sky-50 px-2.5 py-1 text-xs font-semibold text-sky-800">Simple mode</span>
          </div>
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            <Input label="Project name" value={project.name} onChange={(v) => setProject({ ...project, name: v })} required />
            <Select label="Methodology" value={project.methodology} onChange={(v) => setProject({ ...project, methodology: v })} options={["Agile", "Waterfall", "Hybrid"]} />
          </div>
          <label className="mt-4 block">
            <span className="text-sm font-medium text-slate-600">Project description</span>
            <textarea value={project.description} onChange={(e) => setProject({ ...project, description: e.target.value })} className="mt-1 min-h-20 w-full rounded-md border border-line px-3 py-2 focus-ring" placeholder="What is this project trying to deliver?" />
          </label>
          <label className="mt-4 block">
            <span className="text-sm font-medium text-slate-600">Current status update</span>
            <textarea required value={statusText} onChange={(e) => setStatusText(e.target.value)} className="mt-1 min-h-44 w-full rounded-md border border-line px-3 py-2 focus-ring" placeholder="Paste your latest status report or describe current progress, risks, blockers, delays, cost pressure, quality issues, team concerns, and stakeholder confidence." />
          </label>
        </section>

        <section className="rounded-lg border border-line bg-white p-5 shadow-soft">
          <button type="button" onClick={() => setShowDetails(!showDetails)} className="flex w-full items-center justify-between text-left">
            <div>
              <h3 className="text-sm font-semibold text-ink">Add more delivery signals</h3>
              <p className="mt-1 text-sm text-slate-500">Optional. These improve scoring accuracy but are not required.</p>
            </div>
            {showDetails ? <ChevronDown size={20} /> : <ChevronRight size={20} />}
          </button>

          {showDetails && (
            <div className="mt-5 space-y-5">
              <div className="grid gap-4 md:grid-cols-2">
                <Input label="Start date" type="date" value={project.startDate} onChange={(v) => setProject({ ...project, startDate: v })} />
                <Input label="Planned end date" type="date" value={project.plannedEndDate} onChange={(v) => setProject({ ...project, plannedEndDate: v })} />
                <Input label="Budget" type="number" value={project.budget} onChange={(v) => setProject({ ...project, budget: v })} />
                <Input label="Actual cost" type="number" value={project.actualCost} onChange={(v) => setProject({ ...project, actualCost: v })} />
              </div>
              <EditableRows title="Milestones" rows={milestones} setRows={setMilestones} blank={{ title: "", status: "In Progress", progress: 0, slippageDays: 0 }} fields={[
                ["title", "Title"], ["status", "Status"], ["progress", "Progress %", "number"], ["slippageDays", "Slippage days", "number"]
              ]} />
              <EditableRows title="Recent sprints" rows={sprints} setRows={setSprints} blank={{ name: "", plannedStoryPoints: 0, completedStoryPoints: 0, velocity: 0, spillover: 0 }} fields={[
                ["name", "Name"], ["plannedStoryPoints", "Planned SP", "number"], ["completedStoryPoints", "Completed SP", "number"], ["velocity", "Velocity", "number"], ["spillover", "Spillover", "number"]
              ]} />
              <EditableRows title="Risks" rows={risks} setRows={setRisks} blank={{ title: "", category: "Delivery", probability: 3, impact: 3, severity: "Medium", status: "Open" }} fields={[
                ["title", "Title"], ["category", "Category"], ["probability", "Probability", "number"], ["impact", "Impact", "number"], ["severity", "Severity"], ["status", "Status"]
              ]} />
              <EditableRows title="Issues" rows={issues} setRows={setIssues} blank={{ title: "", severity: "Medium", status: "Open" }} fields={[
                ["title", "Title"], ["severity", "Severity"], ["status", "Status"]
              ]} />
              <EditableRows title="Dependencies" rows={dependencies} setRows={setDependencies} blank={{ title: "", externalTeam: "", status: "Open", delayReason: "" }} fields={[
                ["title", "Title"], ["externalTeam", "External team"], ["status", "Status"], ["delayReason", "Delay reason"]
              ]} />
              <EditableRows title="Defects" rows={defects} setRows={setDefects} blank={{ title: "", module: "", severity: "Medium", status: "Open" }} fields={[
                ["title", "Title"], ["module", "Module"], ["severity", "Severity"], ["status", "Status"]
              ]} />
            </div>
          )}
        </section>

        {error && <div className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-800">{error}</div>}
        <button disabled={loading} className="inline-flex items-center gap-2 rounded-md bg-ink px-5 py-3 text-sm font-semibold text-white disabled:opacity-60">
          <Activity size={18} />
          {loading ? "Analyzing..." : "Analyze project health"}
        </button>
      </form>

      {result && (
        <section className="space-y-4">
          <div className="flex items-center gap-3">
            <h3 className="text-lg font-bold">Analysis Result</h3>
            <ProjectStatusBadge status={analysis?.overallStatus} />
          </div>
          <div className="grid gap-4 lg:grid-cols-[340px_1fr]">
            <HealthScoreCard score={analysis?.overallScore || 0} status={analysis?.overallStatus || "Amber"} title="Live health score" />
            <AIInsightCard title="Why this status" items={analysis?.reasons || []} />
          </div>
          <RecommendationList recommendations={analysis?.recommendations || []} />
          {result.executiveSummary && <div className="rounded-lg border border-line bg-white p-5 shadow-soft"><h4 className="text-sm font-semibold">Executive summary</h4><p className="mt-2 text-sm text-slate-700">{result.executiveSummary}</p></div>}
          {result.llmWarning && <p className="rounded-md border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">{result.llmWarning}</p>}
        </section>
      )}
    </div>
  );
}

function EditableRows({ title, rows, setRows, blank, fields }) {
  function update(index, key, value) {
    setRows(rows.map((row, i) => i === index ? { ...row, [key]: value } : row));
  }
  return (
    <div className="rounded-lg border border-line bg-slate-50 p-4">
      <div className="flex items-center justify-between">
        <h4 className="text-sm font-semibold text-ink">{title}</h4>
        <button type="button" onClick={() => setRows([...rows, blank])} className="rounded-md border border-line bg-white p-2" title={`Add ${title}`}><Plus size={16} /></button>
      </div>
      {!rows.length && <p className="mt-3 text-sm text-slate-500">No {title.toLowerCase()} added.</p>}
      <div className="mt-4 space-y-3">
        {rows.map((row, index) => (
          <div key={index} className="grid gap-3 md:grid-cols-[1fr_1fr_1fr_1fr_auto]">
            {fields.map(([key, label, type]) => (
              <Input key={key} label={label} type={type || "text"} value={row[key] ?? ""} onChange={(v) => update(index, key, v)} />
            ))}
            <button type="button" onClick={() => setRows(rows.filter((_, i) => i !== index))} className="mt-6 rounded-md border border-line bg-white p-2" title="Remove row"><Trash2 size={16} /></button>
          </div>
        ))}
      </div>
    </div>
  );
}

function Input({ label, value, onChange, type = "text", required = false }) {
  return (
    <label>
      <span className="text-sm font-medium text-slate-600">{label}</span>
      <input required={required} type={type} value={value} onChange={(e) => onChange(e.target.value)} className="mt-1 w-full rounded-md border border-line px-3 py-2 focus-ring" />
    </label>
  );
}

function Select({ label, value, onChange, options }) {
  return (
    <label>
      <span className="text-sm font-medium text-slate-600">{label}</span>
      <select value={value} onChange={(e) => onChange(e.target.value)} className="mt-1 w-full rounded-md border border-line px-3 py-2 focus-ring">
        {options.map((option) => <option key={option}>{option}</option>)}
      </select>
    </label>
  );
}

function normalizeNumbers(rows, keys) {
  return rows.map((row) => {
    const next = { ...row };
    keys.forEach((key) => { next[key] = Number(next[key] || 0); });
    return next;
  });
}

function cleanPayload(object) {
  return Object.fromEntries(
    Object.entries(object).filter(([, value]) => value !== "" && value !== undefined && value !== null)
  );
}
