import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  async function submit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await login(email, password);
      navigate("/dashboard");
    } catch (err) {
      setError(err.response?.data?.message || "Login failed. Check your backend, MongoDB, and credentials.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthShell title="Login" submit={submit} error={error} cta={loading ? "Signing in..." : "Sign in"}>
      <TextField label="Email" value={email} setValue={setEmail} type="email" />
      <TextField label="Password" value={password} setValue={setPassword} type="password" />
      <p className="mt-4 text-center text-sm text-slate-500"><Link to="/register">Create an account</Link></p>
    </AuthShell>
  );
}

export function Register() {
  const [form, setForm] = useState({ name: "", email: "", password: "", role: "project_manager" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  async function submit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await register(form);
      navigate("/dashboard");
    } catch (err) {
      setError(err.response?.data?.message || "Registration failed. Check that the backend is running.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthShell title="Register" submit={submit} error={error} cta={loading ? "Creating..." : "Create account"}>
      <TextField label="Name" value={form.name} setValue={(name) => setForm({ ...form, name })} />
      <TextField label="Email" value={form.email} setValue={(email) => setForm({ ...form, email })} type="email" />
      <TextField label="Password" value={form.password} setValue={(password) => setForm({ ...form, password })} type="password" />
      <label className="mt-4 block">
        <span className="text-sm font-medium">Role</span>
        <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} className="mt-1 w-full rounded-md border border-line px-3 py-2 focus-ring">
          <option value="project_manager">Project Manager</option>
          <option value="pmo">PMO</option>
          <option value="executive">Executive</option>
          <option value="team_member">Team Member</option>
        </select>
      </label>
      <p className="mt-4 text-center text-sm text-slate-500"><Link to="/login">Already registered?</Link></p>
    </AuthShell>
  );
}

function AuthShell({ title, submit, children, error, cta }) {
  return (
    <main className="grid min-h-screen place-items-center bg-panel p-4">
      <form onSubmit={submit} className="w-full max-w-md rounded-lg border border-line bg-white p-6 shadow-soft">
        <h1 className="text-2xl font-bold text-ink">{title}</h1>
        <p className="mt-1 text-sm text-slate-500">Connects to the local Express API and MongoDB instance.</p>
        {error && <div className="mt-4 rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-800">{error}</div>}
        {children}
        <button className="mt-6 w-full rounded-md bg-ink px-4 py-2.5 text-sm font-semibold text-white">{cta}</button>
      </form>
    </main>
  );
}

function TextField({ label, value, setValue, type = "text" }) {
  return (
    <label className="mt-4 block">
      <span className="text-sm font-medium">{label}</span>
      <input required type={type} value={value} onChange={(e) => setValue(e.target.value)} className="mt-1 w-full rounded-md border border-line px-3 py-2 focus-ring" />
    </label>
  );
}
