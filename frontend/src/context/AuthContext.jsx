import React, { createContext, useContext, useMemo, useState } from "react";
import { api } from "../api/client";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => JSON.parse(localStorage.getItem("pha_user") || "null"));
  const [token, setToken] = useState(() => localStorage.getItem("pha_token"));

  async function login(email, password) {
    const { data } = await api.post("/auth/login", { email, password });
    localStorage.setItem("pha_token", data.token);
    localStorage.setItem("pha_user", JSON.stringify(data.user));
    setToken(data.token);
    setUser(data.user);
  }

  async function register(payload) {
    const { data } = await api.post("/auth/register", payload);
    localStorage.setItem("pha_token", data.token);
    localStorage.setItem("pha_user", JSON.stringify(data.user));
    setToken(data.token);
    setUser(data.user);
  }

  async function updateProfile(payload) {
    const { data } = await api.put("/auth/me", payload);
    localStorage.setItem("pha_token", data.token);
    localStorage.setItem("pha_user", JSON.stringify(data.user));
    setToken(data.token);
    setUser(data.user);
  }

  async function changePassword(payload) {
    await api.put("/auth/me/password", payload);
  }

  async function deleteAccount() {
    await api.delete("/auth/me");
    logout();
  }

  function logout() {
    api.post("/auth/logout").catch(() => {});
    localStorage.removeItem("pha_token");
    localStorage.removeItem("pha_user");
    setToken(null);
    setUser(null);
  }

  const value = useMemo(
    () => ({ user, token, login, register, logout, updateProfile, changePassword, deleteAccount, isAuthenticated: Boolean(user && token) }),
    [user, token]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
