import React, { useEffect, useMemo, useState } from "react";
import { Plus, Search, UserPlus, X } from "lucide-react";
import { api } from "../../api/client";

export default function TeamMemberPicker({ selected = [], onChange, disabled = false, onRoleChange, showRoles = false }) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [adding, setAdding] = useState(false);
  const [loading, setLoading] = useState(false);
  const selectedIds = useMemo(() => new Set(selected.map((user) => user._id)), [selected]);
  const addableResults = useMemo(() => results.filter((user) => !selectedIds.has(user._id)), [results, selectedIds]);

  useEffect(() => {
    if (!adding) return;
    let active = true;
    setLoading(true);
    const timer = setTimeout(() => {
      api.get("/users/collaborators", { params: { q: query, limit: 20 } })
        .then((response) => {
          if (active) setResults(response.data || []);
        })
        .catch(() => {
          if (active) setResults([]);
        })
        .finally(() => {
          if (active) setLoading(false);
        });
    }, 250);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [adding, query]);

  function addUser(user) {
    if (selectedIds.has(user._id)) return;
    onChange([...selected, user]);
    setQuery("");
    setAdding(false);
  }

  function removeUser(id) {
    onChange(selected.filter((user) => user._id !== id));
  }

  return (
    <div className="space-y-3">
      {selected.length > 0 ? (
        <div className="space-y-2">
          {selected.map((user) => (
            <div key={user._id} className="grid gap-2 rounded-md border border-line bg-white px-3 py-2 text-sm md:grid-cols-[1fr_auto_auto] md:items-center">
              <div>
                <p className="font-semibold text-ink">{user.name}</p>
                <p className="text-xs text-slate-500">{user.email}</p>
              </div>
              {showRoles && (
                <select
                  value={user.role}
                  onChange={(event) => onRoleChange?.(user, event.target.value)}
                  disabled={disabled}
                  className="rounded-md border border-line px-2 py-1 text-sm disabled:bg-slate-50"
                >
                  <option value="project_manager">Project Manager</option>
                  <option value="team_member">Team Member</option>
                </select>
              )}
              <button
                type="button"
                onClick={() => removeUser(user._id)}
                disabled={disabled}
                className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-line text-slate-600 hover:bg-slate-50 disabled:opacity-50"
                title="Remove from team"
              >
                <X size={15} />
              </button>
            </div>
          ))}
        </div>
      ) : (
        <div className="rounded-md border border-dashed border-line bg-white p-3 text-sm text-slate-500">
          No team members selected.
        </div>
      )}

      {!adding ? (
        <button
          type="button"
          onClick={() => setAdding(true)}
          disabled={disabled}
          className="inline-flex items-center gap-2 rounded-md border border-line bg-white px-3 py-2 text-sm font-semibold text-ink hover:bg-slate-50 disabled:opacity-50"
        >
          <Plus size={16} />
          Add member
        </button>
      ) : (
        <div className="space-y-2 rounded-md border border-line bg-panel p-3">
          <div className="flex gap-2">
            <div className="relative min-w-0 flex-1">
              <Search className="pointer-events-none absolute left-3 top-2.5 text-slate-400" size={16} />
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                disabled={disabled}
                className="w-full rounded-md border border-line py-2 pl-9 pr-3 text-sm focus-ring disabled:bg-slate-50"
                placeholder="Search people by name or email"
              />
            </div>
            <button
              type="button"
              onClick={() => setAdding(false)}
              className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-line bg-white text-slate-600 hover:bg-slate-50"
              title="Close add member"
            >
              <X size={16} />
            </button>
          </div>

          <div className="max-h-56 overflow-auto rounded-md border border-line bg-white">
            {loading ? (
              <p className="p-3 text-sm text-slate-500">Searching...</p>
            ) : addableResults.length ? (
              addableResults.map((user) => (
                <button
                  key={user._id}
                  type="button"
                  onClick={() => addUser(user)}
                  disabled={disabled}
                  className="flex w-full items-center justify-between gap-3 border-b border-line px-3 py-2 text-left text-sm last:border-b-0 hover:bg-slate-50 disabled:bg-slate-50 disabled:text-slate-400"
                >
                  <span>
                    <span className="font-medium text-ink">{user.name}</span>
                    <span className="ml-2 text-xs text-slate-500">{user.email}</span>
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs text-slate-500">
                    <UserPlus size={14} />
                    {user.role}
                  </span>
                </button>
              ))
            ) : (
              <p className="p-3 text-sm text-slate-500">No matching collaborators to add.</p>
            )}
          </div>
        </div>
        )}
    </div>
  );
}
