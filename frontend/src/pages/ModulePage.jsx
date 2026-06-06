import React, { useEffect, useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import { Activity, ClipboardCheck, Pencil, Plus, Trash2, X } from "lucide-react";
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
import { useAuth } from "../context/AuthContext.jsx";
import { projectPermissions } from "../utils/permissions.js";

const config = {
  health: { title: "Project health dashboard", key: "health" },
  milestones: {
    title: "Milestones",
    key: "milestones",
    endpoint: "milestones",
    columns: ["title", "status", "progress", "slippageDays", "plannedDate"],
    fields: [
      ["title", "Title", "text", true],
      ["description", "Description"],
      ["status", "Status", "select", false, ["Not Started", "In Progress", "Delayed", "Completed"]],
      ["progress", "Progress %", "number"],
      ["slippageDays", "Slippage days", "number"],
      ["plannedDate", "Planned date", "date"],
      ["actualDate", "Actual date", "date"]
    ]
  },
  sprints: {
    title: "Sprint metrics",
    key: "sprints",
    endpoint: "sprints",
    columns: ["name", "plannedStoryPoints", "completedStoryPoints", "velocity", "spillover"],
    fields: [
      ["name", "Name", "text", true],
      ["startDate", "Start date", "date"],
      ["endDate", "End date", "date"],
      ["plannedStoryPoints", "Planned SP", "number"],
      ["completedStoryPoints", "Completed SP", "number"],
      ["velocity", "Velocity", "number"],
      ["spillover", "Spillover", "number"],
      ["blockers", "Blockers", "tags"]
    ]
  },
  risks: {
    title: "Risks",
    key: "risks",
    endpoint: "risks",
    columns: ["title", "category", "probability", "impact", "severity", "status"],
    fields: [
      ["title", "Title", "text", true],
      ["description", "Description"],
      ["category", "Category"],
      ["probability", "Probability", "number"],
      ["impact", "Impact", "number"],
      ["severity", "Severity", "select", false, ["Low", "Medium", "High", "Critical"]],
      ["status", "Status", "select", false, ["Open", "Watching", "Mitigating", "Closed"]],
      ["mitigationPlan", "Mitigation plan"]
    ]
  },
  issues: {
    title: "Issues",
    key: "issues",
    endpoint: "issues",
    columns: ["title", "severity", "status", "dueDate"],
    fields: [
      ["title", "Title", "text", true],
      ["description", "Description"],
      ["severity", "Severity", "select", false, ["Low", "Medium", "High", "Critical"]],
      ["status", "Status", "select", false, ["Open", "In Progress", "Blocked", "Closed"]],
      ["dueDate", "Due date", "date"]
    ]
  },
  dependencies: {
    title: "Dependencies",
    key: "dependencies",
    endpoint: "dependencies",
    columns: ["title", "externalTeam", "status", "dueDate", "delayReason"],
    fields: [
      ["title", "Title", "text", true],
      ["externalTeam", "External team"],
      ["status", "Status", "select", false, ["Open", "In Progress", "Delayed", "Blocked", "Closed"]],
      ["dueDate", "Due date", "date"],
      ["delayReason", "Delay reason"]
    ]
  },
  defects: {
    title: "Defects",
    key: "defects",
    endpoint: "defects",
    columns: ["title", "module", "severity", "status", "detectedDate"],
    fields: [
      ["title", "Title", "text", true],
      ["module", "Module"],
      ["severity", "Severity", "select", false, ["Low", "Medium", "High", "Critical"]],
      ["status", "Status", "select", false, ["Open", "In Progress", "Resolved", "Closed"]],
      ["detectedDate", "Detected date", "date"],
      ["resolvedDate", "Resolved date", "date"]
    ]
  },
  "status-reports": {
    title: "Status reports",
    key: "statusReports",
    endpoint: "status-reports",
    columns: ["title", "sentiment", "aiSummary"],
    fields: [
      ["title", "Title", "text", true],
      ["reportText", "Report text", "textarea", true]
    ]
  },
  upload: { title: "Upload reports", key: "upload" },
  "ai-analysis": { title: "AI analysis", key: "ai" },
  recommendations: { title: "Recommendations", key: "recommendations" },
  alerts: { title: "Alerts", key: "alerts", columns: ["title", "message", "severity"] },
  "executive-summary": { title: "Executive summary", key: "summary" },
  "historical-comparison": { title: "Historical comparison", key: "history" }
};

export default function ModulePage({ type }) {
  const { id } = useParams();
  const { user } = useAuth();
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
  const artifactRows = snapshot?.[page.key] || [];
  const isArtifactPage = Boolean(page.endpoint && page.fields);

  if (loading) return <LoadingState title={`Loading ${page.title.toLowerCase()}`} />;
  if (error) return <ErrorState title={`${page.title} unavailable`} message={error} />;
  if (!snapshot?.project) return <EmptyState title="Project not found" message="Select an existing project from the projects page." />;

  const health = snapshot.latestHealth;
  const permissions = projectPermissions(user, snapshot.project);

  if (page.key === "health") {
    return (
      <Section title={page.title} action={permissions.canContribute ? <button onClick={analyzeHealth} className="rounded-md bg-ink px-4 py-2 text-sm font-semibold text-white">Run AI analysis</button> : null}>
        {actionMessage && <div className="rounded-md border border-line bg-white p-3 text-sm text-slate-700">{actionMessage}</div>}
        <div className="grid gap-4 lg:grid-cols-[340px_1fr]">
          {typeof (health?.overallScore ?? snapshot.project.healthScore) === "number" ? (
            <HealthScoreCard score={health?.overallScore ?? snapshot.project.healthScore} status={health?.overallStatus || snapshot.project.healthStatus || "Not Analyzed"} title="Weighted health score" />
          ) : (
            <div className="rounded-lg border border-line bg-white p-5 shadow-soft">
              <h3 className="text-sm font-semibold text-ink">Weighted health score</h3>
              <p className="mt-3 text-sm text-slate-600">No health score exists yet. Run AI analysis to generate one from current project signals.</p>
            </div>
          )}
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

  if (page.key === "upload") return <Section title={page.title}>{permissions.canContribute ? <FileUploadBox projectId={id} /> : <ReadOnlyNotice />}</Section>;
  if (page.key === "ai") return <Section title={page.title}><AIInsightCard title="Detected risks and blockers" items={health?.reasons || []} /><RecommendationList recommendations={health?.recommendations || []} /></Section>;
  if (page.key === "recommendations") return <Section title={page.title}><RecommendationList recommendations={health?.recommendations || []} /></Section>;
  if (page.key === "summary") return <Section title={page.title}><ExecutiveSummaryCard health={health} /></Section>;
  if (page.key === "history") return <Section title={page.title}><HistoryComparison projectId={id} /></Section>;
  if (isArtifactPage) {
    return (
      <ArtifactManager
        page={page}
        projectId={id}
        rows={artifactRows}
        columns={columns}
        reload={load}
        analyzeHealth={analyzeHealth}
        actionMessage={actionMessage}
        canContribute={permissions.canContribute}
      />
    );
  }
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

function ArtifactManager({ page, projectId, rows, columns, reload, analyzeHealth, actionMessage, canContribute }) {
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({});
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);

  const tableColumns = useMemo(() => [
    ...columns.map((column) => ({
      ...column,
      render: (row) => formatValue(row[column.key])
    })),
    ...(canContribute ? [{
      key: "actions",
      label: "",
      render: (row) => (
        <div className="flex justify-end gap-2">
          {page.endpoint === "status-reports" && (
            <IconButton title="Analyze report" onClick={() => analyzeReport(row._id)}>
              <ClipboardCheck size={16} />
            </IconButton>
          )}
          <IconButton title="Edit" onClick={() => startEdit(row)}>
            <Pencil size={16} />
          </IconButton>
          <IconButton title="Delete" danger onClick={() => remove(row._id)}>
            <Trash2 size={16} />
          </IconButton>
        </div>
      )
    }] : [])
  ], [canContribute, columns, page.endpoint]);

  function startCreate() {
    setEditing(null);
    setMessage("");
    setForm(defaultForm(page.fields));
  }

  function startEdit(row) {
    setEditing(row);
    setMessage("");
    setForm(normalizeForForm(row, page.fields));
  }

  function closeForm() {
    setEditing(null);
    setForm({});
  }

  async function save(e) {
    e.preventDefault();
    setSaving(true);
    setMessage("");
    try {
      const payload = cleanArtifactPayload(form, page.fields);
      if (editing?._id) {
        await api.put(`/projects/${projectId}/${page.endpoint}/${editing._id}`, payload);
        setMessage(`${page.title} updated.`);
      } else {
        await api.post(`/projects/${projectId}/${page.endpoint}`, payload);
        setMessage(`${page.title.slice(0, -1) || "Record"} added.`);
      }
      closeForm();
      await reload();
    } catch (err) {
      setMessage(err.response?.data?.details || err.response?.data?.message || "Save failed.");
    } finally {
      setSaving(false);
    }
  }

  async function remove(id) {
    setMessage("");
    try {
      await api.delete(`/projects/${projectId}/${page.endpoint}/${id}`);
      setMessage("Record deleted.");
      await reload();
    } catch (err) {
      setMessage(err.response?.data?.message || "Delete failed.");
    }
  }

  async function analyzeReport(id) {
    setMessage("Analyzing status report...");
    try {
      await api.post(`/projects/${projectId}/status-reports/${id}/analyze`);
      setMessage("Status report analyzed.");
      await reload();
    } catch (err) {
      setMessage(err.response?.data?.message || "Report analysis failed.");
    }
  }

  return (
    <Section
      title={page.title}
      action={canContribute ? (
        <div className="flex flex-wrap justify-end gap-2">
          <button onClick={analyzeHealth} className="inline-flex items-center gap-2 rounded-md border border-line bg-white px-3 py-2 text-sm font-semibold text-ink">
            <Activity size={16} />
            Re-score
          </button>
          <button onClick={startCreate} className="inline-flex items-center gap-2 rounded-md bg-ink px-3 py-2 text-sm font-semibold text-white">
            <Plus size={16} />
            Add
          </button>
        </div>
      ) : null}
    >
      {(message || actionMessage) && <div className="rounded-md border border-line bg-white p-3 text-sm text-slate-700">{message || actionMessage}</div>}
      {!canContribute && <ReadOnlyNotice />}
      {page.key === "milestones" && <MilestoneTimeline milestones={rows} />}
      {page.key === "sprints" && <VelocityChart data={rows} />}
      {page.key === "defects" && <DefectTrendChart data={rows} />}
      {page.key === "risks" && <RiskHeatmap risks={rows} />}
      {Object.keys(form).length > 0 && (
        <form onSubmit={save} className="rounded-lg border border-line bg-white p-5 shadow-soft">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-sm font-semibold text-ink">{editing ? `Edit ${page.title.toLowerCase()}` : `Add ${page.title.toLowerCase()}`}</h3>
            <button type="button" onClick={closeForm} className="rounded-md border border-line p-2" title="Close form"><X size={16} /></button>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            {page.fields.map(([key, label, type = "text", required = false, options]) => (
              <ArtifactField
                key={key}
                fieldKey={key}
                label={label}
                type={type}
                required={required}
                options={options}
                value={form[key] ?? ""}
                onChange={(value) => setForm((current) => ({ ...current, [key]: value }))}
              />
            ))}
          </div>
          <div className="mt-4 flex justify-end gap-2">
            <button type="button" onClick={closeForm} className="rounded-md border border-line bg-white px-4 py-2 text-sm font-semibold">Cancel</button>
            <button disabled={saving} className="rounded-md bg-ink px-4 py-2 text-sm font-semibold text-white disabled:opacity-60">{saving ? "Saving..." : "Save"}</button>
          </div>
        </form>
      )}
      <DataTable columns={tableColumns} rows={rows} />
    </Section>
  );
}

function ReadOnlyNotice() {
  return <div className="rounded-md border border-line bg-white p-3 text-sm text-slate-600">You can view this project, but only the owner, PMO, admin, or assigned contributors can change delivery data.</div>;
}

function ArtifactField({ fieldKey, label, type, required, options, value, onChange }) {
  const span = type === "textarea" || fieldKey === "description" || fieldKey === "mitigationPlan" || fieldKey === "delayReason" || fieldKey === "reportText" ? "md:col-span-2" : "";
  return (
    <label className={span}>
      <span className="text-sm font-medium text-slate-600">{label}</span>
      {type === "textarea" ? (
        <textarea required={required} value={value} onChange={(e) => onChange(e.target.value)} className="mt-1 min-h-32 w-full rounded-md border border-line px-3 py-2 focus-ring" />
      ) : type === "select" ? (
        <select required={required} value={value} onChange={(e) => onChange(e.target.value)} className="mt-1 w-full rounded-md border border-line px-3 py-2 focus-ring">
          {options.map((option) => <option key={option}>{option}</option>)}
        </select>
      ) : (
        <input required={required} type={type === "tags" ? "text" : type} value={value} onChange={(e) => onChange(e.target.value)} className="mt-1 w-full rounded-md border border-line px-3 py-2 focus-ring" placeholder={type === "tags" ? "Comma-separated blockers" : undefined} />
      )}
    </label>
  );
}

function IconButton({ title, danger = false, onClick, children }) {
  return (
    <button type="button" title={title} onClick={onClick} className={`rounded-md border border-line p-2 ${danger ? "text-red-700 hover:bg-red-50" : "text-slate-700 hover:bg-slate-50"}`}>
      {children}
    </button>
  );
}

function defaultForm(fields) {
  return Object.fromEntries(fields.map(([key, , type, , options]) => [key, type === "select" ? options[0] : ""]));
}

function normalizeForForm(row, fields) {
  return Object.fromEntries(fields.map(([key, , type]) => {
    const value = row[key];
    if (type === "date") return [key, value ? String(value).slice(0, 10) : ""];
    if (type === "tags") return [key, Array.isArray(value) ? value.join(", ") : value || ""];
    return [key, value ?? ""];
  }));
}

function cleanArtifactPayload(form, fields) {
  const typeByKey = Object.fromEntries(fields.map(([key, , type = "text"]) => [key, type]));
  return Object.fromEntries(
    Object.entries(form)
      .map(([key, value]) => {
        if (typeByKey[key] === "number") return [key, value === "" ? undefined : Number(value)];
        if (typeByKey[key] === "tags") return [key, String(value || "").split(",").map((item) => item.trim()).filter(Boolean)];
        return [key, value === "" ? undefined : value];
      })
      .filter(([, value]) => value !== undefined)
  );
}

function formatValue(value) {
  if (Array.isArray(value)) return value.join(", ");
  if (typeof value === "string" && /^\d{4}-\d{2}-\d{2}T/.test(value)) return value.slice(0, 10);
  return value;
}
