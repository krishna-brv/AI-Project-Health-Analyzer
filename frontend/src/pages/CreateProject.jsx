import React from "react";
import ProjectForm from "../components/projects/ProjectForm";

export default function CreateProject() {
  return (
    <div className="space-y-4">
      <h2 className="text-xl font-bold">Create project</h2>
      <ProjectForm />
    </div>
  );
}
