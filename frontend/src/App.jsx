import React from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import Landing from "./pages/Landing.jsx";
import { Login, Register } from "./pages/Auth.jsx";
import AppLayout from "./layouts/AppLayout.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import Projects from "./pages/Projects.jsx";
import CreateProject from "./pages/CreateProject.jsx";
import ProjectIntake from "./pages/ProjectIntake.jsx";
import ProjectCoach from "./pages/ProjectCoach.jsx";
import ProjectOverview from "./pages/ProjectOverview.jsx";
import ModulePage from "./pages/ModulePage.jsx";
import Profile from "./pages/Profile.jsx";
import UserManagement from "./pages/UserManagement.jsx";
import Settings from "./pages/Settings.jsx";
import { ProtectedRoute, RoleBasedRoute } from "./routes/ProtectedRoute.jsx";

export default function App() {
  const modules = ["health", "milestones", "sprints", "risks", "issues", "dependencies", "defects", "status-reports", "upload", "ai-analysis", "recommendations", "alerts", "executive-summary", "historical-comparison"];
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route element={<ProtectedRoute><AppLayout /></ProtectedRoute>}>
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/analyze-project" element={<ProjectIntake />} />
        <Route path="/project-coach" element={<ProjectCoach />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/projects" element={<Projects />} />
        <Route path="/projects/new" element={<RoleBasedRoute roles={["admin", "pmo", "project_manager"]}><CreateProject /></RoleBasedRoute>} />
        <Route path="/projects/:id/overview" element={<ProjectOverview />} />
        {modules.map((m) => <Route key={m} path={`/projects/:id/${m}`} element={<ModulePage type={m} />} />)}
        <Route path="/users" element={<RoleBasedRoute roles={["admin"]}><UserManagement /></RoleBasedRoute>} />
        <Route path="/settings" element={<Settings />} />
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Route>
    </Routes>
  );
}
