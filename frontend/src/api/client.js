import axios from "axios";

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api",
  withCredentials: true
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("pha_token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

let refreshPromise = null;

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config;
    const isAuthCall = original?.url?.startsWith("/auth/login")
      || original?.url?.startsWith("/auth/register")
      || original?.url?.startsWith("/auth/refresh");

    if (error.response?.status === 401 && original && !original._retry && !isAuthCall) {
      original._retry = true;
      try {
        refreshPromise ||= api.post("/auth/refresh");
        const { data } = await refreshPromise;
        refreshPromise = null;
        localStorage.setItem("pha_token", data.token);
        localStorage.setItem("pha_user", JSON.stringify(data.user));
        original.headers.Authorization = `Bearer ${data.token}`;
        return api(original);
      } catch (refreshError) {
        refreshPromise = null;
        localStorage.removeItem("pha_token");
        localStorage.removeItem("pha_user");
        return Promise.reject(refreshError);
      }
    }

    if (error.response?.status === 401 && !isAuthCall) {
      localStorage.removeItem("pha_token");
      localStorage.removeItem("pha_user");
    }
    return Promise.reject(error);
  }
);
