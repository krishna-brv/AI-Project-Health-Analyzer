import React, { useEffect, useMemo, useState } from "react";
import { Bot, MessageSquare, Send, Sparkles, UserRound } from "lucide-react";
import { api } from "../api/client";
import { EmptyState, ErrorState, LoadingState } from "../components/StateMessage";
import ProjectStatusBadge from "../components/ProjectStatusBadge";

export default function ProjectCoach() {
  const [projects, setProjects] = useState([]);
  const [projectId, setProjectId] = useState("");
  const [snapshot, setSnapshot] = useState(null);
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      content: "Hey. Pick a project and talk to me normally. You can ask what to update, what went wrong, why the score moved, or what to fix next."
    }
  ]);
  const [question, setQuestion] = useState("");
  const [loading, setLoading] = useState(true);
  const [asking, setAsking] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    api.get("/projects")
      .then((response) => {
        setProjects(response.data || []);
        setProjectId(response.data?.[0]?._id || "");
      })
      .catch((err) => setError(err.response?.data?.message || "Projects API is unavailable."))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (!projectId) return;
    api.get(`/projects/${projectId}/dashboard`)
      .then((response) => setSnapshot(response.data))
      .catch((err) => setError(err.response?.data?.message || "Project dashboard API is unavailable."));
  }, [projectId]);

  const selectedProject = useMemo(() => projects.find((project) => project._id === projectId), [projects, projectId]);
  const latestHealth = snapshot?.latestHealth;

  async function ask(e, override) {
    e?.preventDefault();
    const text = (override || question).trim();
    if (!text || !projectId) return;

    const userMessage = { role: "user", content: text };
    const nextMessages = [...messages, userMessage];
    setMessages(nextMessages);
    setQuestion("");
    setAsking(true);
    setError("");

    try {
      const history = nextMessages.slice(-8).map((message) => ({ role: message.role, content: message.content }));
      const { data } = await api.post(`/projects/${projectId}/chat`, { question: text, chatHistory: history });
      setMessages((current) => [...current, { role: "assistant", content: data.answer, data }]);
    } catch (err) {
      setMessages((current) => [...current, {
        role: "assistant",
        content: err.response?.data?.message || "I could not analyze this project right now. Check the backend and AI service."
      }]);
    } finally {
      setAsking(false);
    }
  }

  if (loading) return <LoadingState title="Loading project coach" />;
  if (error && !projects.length) return <ErrorState title="Coach unavailable" message={error} />;
  if (!projects.length) return <EmptyState title="No projects available" message="Create a project first, then the coach can review its delivery signals." />;

  return (
    <div className="grid gap-5 xl:grid-cols-[320px_1fr]">
      <aside className="space-y-4">
        <div className="rounded-lg border border-line bg-white p-4 shadow-soft">
          <label>
            <span className="text-sm font-semibold text-slate-600">Project</span>
            <select value={projectId} onChange={(event) => setProjectId(event.target.value)} className="mt-2 w-full rounded-md border border-line px-3 py-2 focus-ring">
              {projects.map((project) => <option key={project._id} value={project._id}>{project.name}</option>)}
            </select>
          </label>
          <div className="mt-4 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-sm text-slate-500">Health</span>
              <ProjectStatusBadge status={latestHealth?.overallStatus || selectedProject?.healthStatus || "Not Analyzed"} />
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-slate-500">Score</span>
              <span className="text-sm font-bold text-ink">{latestHealth?.overallScore ?? selectedProject?.healthScore ?? "N/A"}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-slate-500">Open risks</span>
              <span className="text-sm font-bold text-ink">{(snapshot?.risks || []).filter((risk) => risk.status !== "Closed").length}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-slate-500">Open issues</span>
              <span className="text-sm font-bold text-ink">{(snapshot?.issues || []).filter((issue) => issue.status !== "Closed").length}</span>
            </div>
          </div>
        </div>

        <div className="rounded-lg border border-line bg-white p-4 text-sm text-slate-600 shadow-soft">
          The coach reads the selected project context automatically. Just type naturally.
        </div>
      </aside>

      <section className="flex min-h-[640px] flex-col overflow-hidden rounded-lg border border-line bg-white shadow-soft">
        <div className="flex items-center justify-between border-b border-line px-5 py-4">
          <div className="flex items-center gap-3">
            <div className="rounded-md bg-sky-50 p-2 text-sky-800"><Bot size={20} /></div>
            <div>
              <h2 className="text-lg font-bold text-ink">Project Coach</h2>
              <p className="text-sm text-slate-500">Ask about updates, mistakes, risks, and next moves.</p>
            </div>
          </div>
          <span className="inline-flex items-center gap-2 rounded-md border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-sm font-semibold text-emerald-800">
            <Sparkles size={16} />
            Groq coach context
          </span>
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto bg-slate-50 p-5">
          {messages.map((message, index) => <ChatMessage key={index} message={message} />)}
          {asking && <ChatMessage message={{ role: "assistant", content: "Reading project signals..." }} />}
        </div>

        <form onSubmit={ask} className="border-t border-line p-4">
          <div className="flex gap-3">
            <div className="relative flex-1">
              <MessageSquare size={18} className="absolute left-3 top-3 text-slate-400" />
              <input value={question} onChange={(event) => setQuestion(event.target.value)} className="w-full rounded-md border border-line py-2 pl-10 pr-3 focus-ring" placeholder="Message Project Coach..." />
            </div>
            <button disabled={asking || !question.trim()} className="inline-flex items-center gap-2 rounded-md bg-ink px-4 py-2 text-sm font-semibold text-white disabled:opacity-60">
              <Send size={16} />
              Send
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}

function ChatMessage({ message }) {
  const isUser = message.role === "user";
  return (
    <div className={`flex items-end gap-3 ${isUser ? "justify-end" : "justify-start"}`}>
      {!isUser && <Avatar tone="coach" />}
      <div className={`max-w-[78%] rounded-2xl px-4 py-3 shadow-sm ${isUser ? "rounded-br-md bg-sky-700 text-white" : "rounded-bl-md border border-line bg-white text-slate-800"}`}>
        <p className="whitespace-pre-wrap text-sm leading-6">{message.content}</p>
        {message.data && <StructuredAdvice data={message.data} />}
      </div>
      {isUser && <Avatar tone="user" />}
    </div>
  );
}

function Avatar({ tone }) {
  const user = tone === "user";
  return (
    <div className={`h-9 w-9 shrink-0 rounded-full p-2 ${user ? "bg-sky-700 text-white" : "bg-ink text-white"}`}>
      {user ? <UserRound size={20} /> : <Bot size={20} />}
    </div>
  );
}

function StructuredAdvice({ data }) {
  const hasUpdates = data.updatesToMake?.length;
  const hasMistakes = data.mistakesFound?.length;
  const hasActions = data.nextActions?.length;
  if (!hasUpdates && !hasMistakes && !hasActions && !data.llmWarning) return null;
  return (
    <div className="mt-3 space-y-2 border-t border-slate-200 pt-3">
      <AdviceList title="Updates" items={data.updatesToMake} />
      <AdviceList title="Mistakes" items={data.mistakesFound} />
      <AdviceList title="Next" items={data.nextActions} />
      {data.llmWarning && <p className="rounded-md border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">{data.llmWarning}</p>}
    </div>
  );
}

function AdviceList({ title, items = [] }) {
  if (!items.length) return null;
  return (
    <div className="rounded-md bg-slate-50 px-3 py-2">
      <h4 className="text-xs font-bold uppercase text-slate-500">{title}</h4>
      <ul className="mt-1 space-y-1 text-sm text-slate-700">
        {items.slice(0, 3).map((item) => <li key={item}>{item}</li>)}
      </ul>
    </div>
  );
}
