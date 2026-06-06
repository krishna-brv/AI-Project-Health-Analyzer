import React, { useMemo } from "react";
import { NavLink, Outlet } from "react-router-dom";
import { Activity, Bot, Briefcase, LayoutDashboard, LogOut, PlusCircle, UserRound, Users } from "lucide-react";
import { useAuth } from "../context/AuthContext.jsx";
import { canCreateProject } from "../utils/permissions.js";

export default function AppLayout() {
  const { user, logout } = useAuth();

  const nav = useMemo(() => {
    const items = [
      ["Dashboard", "/dashboard", LayoutDashboard],
      ["Projects", "/projects", Briefcase],
      ["Analyze Project", "/analyze-project", Activity],
      ["Project Coach", "/project-coach", Bot],
      ["Profile", "/profile", UserRound]
    ];
    if (canCreateProject(user)) items.splice(2, 0, ["New Project", "/projects/new", PlusCircle]);
    if (user?.role === "admin") items.push(["Users", "/users", Users]);
    return items;
  }, [user?.role]);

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
