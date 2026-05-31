import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Save, Trash2 } from "lucide-react";
import { useAuth } from "../context/AuthContext.jsx";

export default function Profile() {
  const { user, updateProfile, changePassword, deleteAccount } = useAuth();
  const navigate = useNavigate();
  const [profile, setProfile] = useState({ name: user?.name || "", email: user?.email || "" });
  const [passwords, setPasswords] = useState({ currentPassword: "", newPassword: "" });
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [confirmDelete, setConfirmDelete] = useState("");

  async function saveProfile(e) {
    e.preventDefault();
    setError("");
    setMessage("");
    try {
      await updateProfile(profile);
      setMessage("Profile updated.");
    } catch (err) {
      setError(err.response?.data?.message || "Profile update failed.");
    }
  }

  async function savePassword(e) {
    e.preventDefault();
    setError("");
    setMessage("");
    try {
      await changePassword(passwords);
      setPasswords({ currentPassword: "", newPassword: "" });
      setMessage("Password changed.");
    } catch (err) {
      setError(err.response?.data?.message || "Password change failed.");
    }
  }

  async function removeAccount() {
    setError("");
    setMessage("");
    if (confirmDelete !== "DELETE") {
      setError("Type DELETE to confirm account deletion.");
      return;
    }
    try {
      await deleteAccount();
      navigate("/register");
    } catch (err) {
      setError(err.response?.data?.message || "Account deletion failed.");
    }
  }

  return (
    <div className="mx-auto max-w-4xl space-y-5">
      <div>
        <h2 className="text-xl font-bold text-ink">Profile</h2>
        <p className="mt-1 text-sm text-slate-500">Manage your account details, password, and account deletion.</p>
      </div>

      {(message || error) && (
        <div className={`rounded-md border p-3 text-sm ${error ? "border-red-200 bg-red-50 text-red-800" : "border-emerald-200 bg-emerald-50 text-emerald-800"}`}>
          {error || message}
        </div>
      )}

      <form onSubmit={saveProfile} className="rounded-lg border border-line bg-white p-5 shadow-soft">
        <h3 className="text-sm font-semibold text-ink">Account details</h3>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <Field label="Name" value={profile.name} onChange={(value) => setProfile({ ...profile, name: value })} />
          <Field label="Email" type="email" value={profile.email} onChange={(value) => setProfile({ ...profile, email: value })} />
        </div>
        <button className="mt-4 inline-flex items-center gap-2 rounded-md bg-ink px-4 py-2 text-sm font-semibold text-white">
          <Save size={16} />
          Save profile
        </button>
      </form>

      <form onSubmit={savePassword} className="rounded-lg border border-line bg-white p-5 shadow-soft">
        <h3 className="text-sm font-semibold text-ink">Change password</h3>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <Field label="Current password" type="password" value={passwords.currentPassword} onChange={(value) => setPasswords({ ...passwords, currentPassword: value })} />
          <Field label="New password" type="password" value={passwords.newPassword} onChange={(value) => setPasswords({ ...passwords, newPassword: value })} />
        </div>
        <button className="mt-4 rounded-md border border-line bg-white px-4 py-2 text-sm font-semibold text-ink">Change password</button>
      </form>

      <section className="rounded-lg border border-red-200 bg-white p-5 shadow-soft">
        <h3 className="text-sm font-semibold text-red-800">Delete account</h3>
        <p className="mt-2 text-sm text-slate-600">This deletes your account and projects you own. Type DELETE to confirm.</p>
        <div className="mt-4 flex flex-col gap-3 sm:flex-row">
          <input value={confirmDelete} onChange={(e) => setConfirmDelete(e.target.value)} className="rounded-md border border-line px-3 py-2 focus-ring" placeholder="DELETE" />
          <button type="button" onClick={removeAccount} className="inline-flex items-center justify-center gap-2 rounded-md bg-red-700 px-4 py-2 text-sm font-semibold text-white">
            <Trash2 size={16} />
            Delete account
          </button>
        </div>
      </section>
    </div>
  );
}

function Field({ label, value, onChange, type = "text" }) {
  return (
    <label>
      <span className="text-sm font-medium text-slate-600">{label}</span>
      <input required type={type} value={value} onChange={(e) => onChange(e.target.value)} className="mt-1 w-full rounded-md border border-line px-3 py-2 focus-ring" />
    </label>
  );
}
