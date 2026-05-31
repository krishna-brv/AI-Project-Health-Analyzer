import React, { useEffect, useMemo, useState } from "react";
import { NavLink, Outlet } from "react-router-dom";
import { Activity, AlertTriangle, BarChart3, Bot, Brain, Briefcase, ClipboardList, FileText, Gauge, GitBranch, LayoutDashboard, LogOut, Settings, Shield, Users } from "lucide-react";
import { useAuth } from "../context/AuthContext.jsx";
import { api } from "../api/client";

export default function AppLayout() {
  const { user, logout } = useAuth();
  const [activeProjectId, setActiveProjectId] = useState("");

  useEffect(() => {
    api.get("/projects")
      .then((r) => setActiveProjectId(r.data?.[0]?._id || ""))
      .catch(() => setActiveProjectId(""));
  }, []);

  const nav = useMemo(() => {
    const projectBase = activeProjectId ? `/projects/${activeProjectId}` : "/projects";
    return [
      ["Dashboard", "/dashboard", LayoutDashboard],
      ["Analyze Project", "/analyze-project", Activity],
      ["Project Coach", "/project-coach", Bot],
      ["Projects", "/projects", Briefcase],
      ["Health", activeProjectId ? `${projectBase}/health` : "/projects", Gauge],
      ["Milestones", activeProjectId ? `${projectBase}/milestones` : "/projects", ClipboardList],
      ["Sprints", activeProjectId ? `${projectBase}/sprints` : "/projects", BarChart3],
      ["Risks", activeProjectId ? `${projectBase}/risks` : "/projects", AlertTriangle],
      ["Issues", activeProjectId ? `${projectBase}/issues` : "/projects", Shield],
      ["Dependencies", activeProjectId ? `${projectBase}/dependencies` : "/projects", GitBranch],
      ["Defects", activeProjectId ? `${projectBase}/defects` : "/projects", Shield],
      ["Reports", activeProjectId ? `${projectBase}/status-reports` : "/projects", FileText],
      ["AI Analysis", activeProjectId ? `${projectBase}/ai-analysis` : "/projects", Brain],
      ["Users", "/users", Users],
      ["Settings", "/settings", Settings]
    ];
  }, [activeProjectId]);

  return (
    <div className="flex min-h-screen bg-panel">
      <aside className="hidden w-72 shrink-0 border-r border-line bg-white p-4 lg:block">
        <div className="mb-6 rounded-lg bg-ink p-4 text-white">
          <p className="text-sm font-semibold">AI Project Health</p>
          <p className="mt-1 text-xs text-slate-300">Signal-driven PMO command center</p>
        </div>
        <nav className="space-y-1">
          {nav.map(([label, to, Icon]) => (
            <NavLink key={`${label}-${to}`} to={to} className={({ isActive }) => `flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium ${isActive ? "bg-sky-50 text-sky-800" : "text-slate-600 hover:bg-slate-50"}`}>
              <Icon size={18} />
              {label}
            </NavLink>
          ))}
        </nav>
      </aside>
      <main className="min-w-0 flex-1">
        <header className="sticky top-0 z-10 flex items-center justify-between border-b border-line bg-white/95 px-4 py-3 backdrop-blur">
          <div>
            <p className="text-xs font-semibold uppercase text-slate-500">Real-time delivery intelligence</p>
            <h1 className="text-lg font-bold text-ink">AI Project Health Status Analyzer</h1>
          </div>
          <div className="flex items-center gap-3">
            <div className="text-right">
              <p className="text-sm font-semibold">{user?.name}</p>
              <p className="text-xs text-slate-500">{user?.role}</p>
            </div>
            <button onClick={logout} className="rounded-md border border-line p-2 hover:bg-slate-50" title="Log out"><LogOut size={18} /></button>
          </div>
        </header>
        <div className="p-4 md:p-6">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
