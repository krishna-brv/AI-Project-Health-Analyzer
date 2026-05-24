import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../../api/client";

export default function ProjectForm() {
  const navigate = useNavigate();
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    name: "",
    description: "",
    methodology: "Hybrid",
    status: "Active",
    startDate: "",
    plannedEndDate: "",
    budget: "",
    actualCost: ""
  });

  function setField(key, value) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  async function submit(e) {
    e.preventDefault();
    setError("");
    try {
      const payload = {
        ...form,
        startDate: form.startDate || undefined,
        plannedEndDate: form.plannedEndDate || undefined,
        budget: form.budget === "" ? undefined : Number(form.budget),
        actualCost: form.actualCost === "" ? undefined : Number(form.actualCost)
      };
      const { data } = await api.post("/projects", payload);
      navigate(`/projects/${data._id}/overview`);
    } catch (err) {
      setError(err.response?.data?.message || "Project creation failed.");
    }
  }

  return (
    <form onSubmit={submit} className="grid gap-4 rounded-lg border border-line bg-white p-5 shadow-soft md:grid-cols-2">
      {error && <div className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-800 md:col-span-2">{error}</div>}
      <Input label="Project name" value={form.name} onChange={(v) => setField("name", v)} required />
      <label>
        <span className="text-sm font-medium text-slate-600">Methodology</span>
        <select value={form.methodology} onChange={(e) => setField("methodology", e.target.value)} className="mt-1 w-full rounded-md border border-line px-3 py-2 focus-ring">
          <option>Agile</option>
          <option>Waterfall</option>
          <option>Hybrid</option>
        </select>
      </label>
      <Input label="Start date" type="date" value={form.startDate} onChange={(v) => setField("startDate", v)} />
      <Input label="Planned end date" type="date" value={form.plannedEndDate} onChange={(v) => setField("plannedEndDate", v)} />
      <Input label="Budget" type="number" value={form.budget} onChange={(v) => setField("budget", v)} />
      <Input label="Actual cost" type="number" value={form.actualCost} onChange={(v) => setField("actualCost", v)} />
      <label className="md:col-span-2">
        <span className="text-sm font-medium text-slate-600">Description</span>
        <textarea value={form.description} onChange={(e) => setField("description", e.target.value)} className="mt-1 min-h-28 w-full rounded-md border border-line px-3 py-2 focus-ring" />
      </label>
      <button className="rounded-md bg-ink px-4 py-2 text-sm font-semibold text-white md:w-max">Create project</button>
    </form>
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
