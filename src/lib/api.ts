import axios from "axios";
import { API_BASE_URL } from "@/lib/constants";
import type { PaginationMeta } from "@/types";

// Create Axios instance — mirrors moveng-mobile/lib/api.ts
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: { "Content-Type": "application/json" },
});

// Endpoints that should NOT trigger token refresh
const AUTH_ENDPOINTS = ["/auth/login", "/auth/register", "/auth/verify-otp", "/auth/forgot-password", "/auth/reset-password"];

// Refresh state
let isRefreshing = false;
let refreshSubscribers: ((token: string) => void)[] = [];

function subscribeTokenRefresh(cb: (token: string) => void) {
  refreshSubscribers.push(cb);
}

function onTokenRefreshed(token: string) {
  refreshSubscribers.forEach((cb) => cb(token));
  refreshSubscribers = [];
}

// Request interceptor: attach Bearer token
apiClient.interceptors.request.use(
  (config) => {
    if (typeof window !== "undefined") {
      const token = sessionStorage.getItem("moveng_access_token");
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor: auto-refresh on 401
apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // Don't retry auth endpoints or already-retried requests
    if (
      !error.response ||
      error.response.status !== 401 ||
      originalRequest._retry ||
      AUTH_ENDPOINTS.some((ep) => originalRequest.url?.includes(ep))
    ) {
      return Promise.reject(error);
    }

    if (isRefreshing) {
      // Queue this request until refresh completes
      return new Promise((resolve) => {
        subscribeTokenRefresh((token) => {
          originalRequest.headers.Authorization = `Bearer ${token}`;
          resolve(apiClient(originalRequest));
        });
      });
    }

    originalRequest._retry = true;
    isRefreshing = true;

    try {
      const refreshToken = sessionStorage.getItem("moveng_refresh_token");
      if (!refreshToken) throw new Error("No refresh token");

      const res = await axios.post(
        `${API_BASE_URL}/auth/refresh-token`,
        { refreshToken },
        { headers: { "Content-Type": "application/json" } }
      );

      if (res.data.success && res.data.data?.accessToken) {
        const newAccess = res.data.data.accessToken;
        const newRefresh = res.data.data.refreshToken || refreshToken;
        sessionStorage.setItem("moveng_access_token", newAccess);
        sessionStorage.setItem("moveng_refresh_token", newRefresh);

        onTokenRefreshed(newAccess);
        originalRequest.headers.Authorization = `Bearer ${newAccess}`;
        return apiClient(originalRequest);
      }
      throw new Error("Refresh failed");
    } catch {
      // Refresh failed — clear tokens and redirect to login
      refreshSubscribers.forEach((cb) => cb(""));
      refreshSubscribers = [];
      sessionStorage.removeItem("moveng_access_token");
      sessionStorage.removeItem("moveng_refresh_token");
      if (typeof window !== "undefined") {
        window.location.href = "/auth/login";
      }
      return Promise.reject(error);
    } finally {
      isRefreshing = false;
    }
  }
);

// Convenience methods that unwrap the data envelope
export const api = {
  get: <T = unknown>(url: string, params?: Record<string, unknown>) =>
    apiClient.get<{ success: boolean; data: T; message: string; meta?: PaginationMeta }>(url, { params }).then((r) => {
      const res = r.data;
      if (res.data && typeof res.data === "object" && !Array.isArray(res.data) && "data" in res.data) {
        const nested = res.data as { data: T; meta?: PaginationMeta };
        res.meta = nested.meta ?? res.meta;
        res.data = nested.data;
      }
      return res;
    }),

  post: <T = unknown>(url: string, data?: unknown) =>
    apiClient.post<{ success: boolean; data: T; message: string }>(url, data).then((r) => r.data),

  put: <T = unknown>(url: string, data?: unknown) =>
    apiClient.put<{ success: boolean; data: T; message: string }>(url, data).then((r) => r.data),

  patch: <T = unknown>(url: string, data?: unknown) =>
    apiClient.patch<{ success: boolean; data: T; message: string }>(url, data).then((r) => r.data),

  delete: <T = unknown>(url: string) =>
    apiClient.delete<{ success: boolean; data: T; message: string }>(url).then((r) => r.data),

  upload: <T = unknown>(url: string, formData: FormData) =>
    apiClient.post<{ success: boolean; data: T; message: string }>(url, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    }).then((r) => r.data),
};

export default apiClient;
