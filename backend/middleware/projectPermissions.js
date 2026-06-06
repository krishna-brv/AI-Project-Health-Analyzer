import mongoose from "mongoose";
import { Project } from "../models/Project.js";

const CREATE_PROJECT_ROLES = ["admin", "pmo", "project_manager"];

function sameId(a, b) {
  return String(a || "") === String(b || "");
}

function hasMember(project, userId) {
  return (project.teamMembers || []).some((member) => sameId(member, userId));
}

export function canCreateProject(user) {
  return CREATE_PROJECT_ROLES.includes(user.role);
}

export function projectAccessFilter(user) {
  if (["admin", "pmo", "executive"].includes(user.role)) return {};
  if (user.role === "project_manager") {
    return { $or: [{ owner: user._id }, { teamMembers: user._id }] };
  }
  return { teamMembers: user._id };
}

export function getProjectPermission(user, project) {
  const isOwner = sameId(project.owner, user._id);
  const isTeamMember = hasMember(project, user._id);
  const isPortfolioRole = ["admin", "pmo"].includes(user.role);
  const canView = isPortfolioRole || user.role === "executive" || isOwner || isTeamMember;
  const canManageProject = isPortfolioRole || isOwner;
  const canContribute = canManageProject || (["project_manager", "team_member"].includes(user.role) && isTeamMember);

  return {
    canView,
    canContribute,
    canManageProject,
    canDeleteProject: canManageProject
  };
}

export function requireCreateProject(req, res, next) {
  if (!canCreateProject(req.user)) {
    return res.status(403).json({ message: "Only admins, PMO, and project managers can create projects" });
  }
  next();
}

export function requireProjectPermission(action, idParam = "projectId") {
  return async (req, res, next) => {
    try {
      const projectId = req.params[idParam];
      if (!mongoose.Types.ObjectId.isValid(projectId)) {
        return res.status(404).json({ message: "Project not found" });
      }

      const project = await Project.findById(projectId);
      if (!project) return res.status(404).json({ message: "Project not found" });

      const permissions = getProjectPermission(req.user, project);
      if (!permissions[action]) {
        return res.status(403).json({ message: "You do not have permission to access this project" });
      }

      req.project = project;
      req.projectPermissions = permissions;
      next();
    } catch (error) {
      next(error);
    }
  };
}
