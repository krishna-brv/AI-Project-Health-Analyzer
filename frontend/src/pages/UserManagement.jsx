import React, { useEffect, useState } from "react";
import { api } from "../api/client";
import DataTable from "../components/DataTable";
import { ErrorState, LoadingState } from "../components/StateMessage";

export default function UserManagement() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    api.get("/users")
      .then((r) => setUsers(r.data))
      .catch((err) => setError(err.response?.data?.message || "User management requires an admin account."))
      .finally(() => setLoading(false));
  }, []);

  async function updateRole(user, role) {
    const { data } = await api.put(`/users/${user._id}/role`, { role });
    setUsers((current) => current.map((item) => item._id === data._id ? data : item));
  }

  if (loading) return <LoadingState title="Loading users" />;
  if (error) return <ErrorState title="Users unavailable" message={error} />;

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-bold">User management</h2>
      <DataTable columns={[
        { key: "name", label: "Name" },
        { key: "email", label: "Email" },
        {
          key: "role",
          label: "Role",
          render: (user) => (
            <select value={user.role} onChange={(e) => updateRole(user, e.target.value)} className="rounded-md border border-line px-2 py-1">
              <option value="admin">Admin</option>
              <option value="project_manager">Project Manager</option>
              <option value="pmo">PMO</option>
              <option value="executive">Executive</option>
              <option value="team_member">Team Member</option>
            </select>
          )
        }
      ]} rows={users} />
    </div>
  );
}
