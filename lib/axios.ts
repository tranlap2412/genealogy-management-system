import { clearStoredAuth, getStoredToken } from "@/lib/auth/session";
import { isDemoToken } from "@/lib/demo/auth";
import { DEFAULT_API_BASE_URL, DEMO_MODE } from "@/lib/public-env";
import axios, { type AxiosError } from "axios";

const BASE_URL = (process.env.NEXT_PUBLIC_API_BASE_URL || DEFAULT_API_BASE_URL).replace(/\/$/, "");

export const api = axios.create({
  baseURL: BASE_URL,
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
  timeout: 15_000,
});

api.interceptors.request.use((config) => {
  if (typeof window === "undefined") return config;
  if (BASE_URL.includes("ngrok")) {
    config.headers["ngrok-skip-browser-warning"] = "true";
  }
  const token = getStoredToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    if (error.response?.status === 401 && typeof window !== "undefined") {
      if (DEMO_MODE || isDemoToken(getStoredToken())) {
        return Promise.reject(error);
      }
      clearStoredAuth();
      window.dispatchEvent(new CustomEvent("auth:logout"));
      const path = window.location.pathname ?? "";
      const redirect = encodeURIComponent(path || "/dashboard");
      window.location.replace(`/login?redirect=${redirect}`);
    }
    return Promise.reject(error);
  }
);

export default api;
