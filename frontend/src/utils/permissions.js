export function canCreateProject(user) {
  return ["admin", "pmo", "project_manager"].includes(user?.role);
}

export function projectPermissions(user, project = {}) {
  const userId = String(user?._id || "");
  const ownerId = String(project.owner?._id || project.owner || "");
  const teamMembers = project.teamMembers || [];
  const isOwner = ownerId === userId;
  const isTeamMember = teamMembers.some((member) => String(member?._id || member) === userId);
  const isPortfolioRole = ["admin", "pmo"].includes(user?.role);
  const canView = isPortfolioRole || user?.role === "executive" || isOwner || isTeamMember;
  const canManageProject = isPortfolioRole || isOwner;
  const canContribute = canManageProject || (["project_manager", "team_member"].includes(user?.role) && isTeamMember);

  return {
    canView,
    canContribute,
    canManageProject,
    canDeleteProject: canManageProject
  };
}
