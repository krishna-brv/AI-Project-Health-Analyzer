import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Activity } from "lucide-react";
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
    <AuthShell title="Welcome back" subtitle="Sign in to continue monitoring your delivery portfolio." submit={submit} error={error} cta={loading ? "Signing in..." : "Sign in"}>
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
    <AuthShell title="Create your workspace" subtitle="Set up your account and start tracking project health." submit={submit} error={error} cta={loading ? "Creating..." : "Create account"}>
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

function AuthShell({ title, subtitle, submit, children, error, cta }) {
  return (
    <main className="grid min-h-screen bg-slate-950 lg:grid-cols-[1fr_520px]">
      <section className="relative hidden overflow-hidden lg:block">
        <img src="https://images.unsplash.com/photo-1551836022-d5d88e9218df?auto=format&fit=crop&w=1400&q=80" alt="" className="absolute inset-0 h-full w-full object-cover opacity-45" />
        <div className="absolute inset-0 bg-slate-950/65" />
        <div className="relative flex h-full flex-col justify-between p-10 text-white">
          <Link to="/" className="inline-flex items-center gap-2 text-sm font-semibold">
            <Activity size={18} />
            Project Health
          </Link>
          <div>
            <h1 className="max-w-xl text-4xl font-bold">A cleaner way to see delivery risk, act early, and keep leaders aligned.</h1>
            <p className="mt-4 max-w-lg text-sm leading-6 text-slate-200">Use live project signals and AI coaching to understand what changed, what is blocked, and what needs attention next.</p>
          </div>
        </div>
      </section>
      <section className="flex items-center justify-center bg-panel p-4">
        <form onSubmit={submit} className="w-full max-w-md rounded-lg border border-line bg-white p-6 shadow-soft">
          <Link to="/" className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-sky-800 lg:hidden">
            <Activity size={18} />
            Project Health
          </Link>
          <h1 className="text-2xl font-bold text-ink">{title}</h1>
          <p className="mt-1 text-sm text-slate-500">{subtitle}</p>
          {error && <div className="mt-4 rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-800">{error}</div>}
          {children}
          <button className="mt-6 w-full rounded-md bg-ink px-4 py-2.5 text-sm font-semibold text-white">{cta}</button>
        </form>
      </section>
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
