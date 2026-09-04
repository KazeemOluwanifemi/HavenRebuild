import axios, { AxiosError, InternalAxiosRequestConfig } from "axios";

// If browser is running on same origin or using Next.js rewrite /api/v1,
// NEXT_PUBLIC_API_URL defaults to http://localhost:8030/api/v1
const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8030/api/v1";

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

// Interceptor to attach Authorization Bearer Token and x-organization-id
apiClient.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    if (typeof window !== "undefined") {
      const token = localStorage.getItem("carevia_auth_token");
      if (token && config.headers) {
        config.headers.Authorization = `Bearer ${token}`;
      }

      const activeOrgId = localStorage.getItem("carevia_active_org_id");
      if (activeOrgId && config.headers) {
        config.headers["x-organization-id"] = activeOrgId;
      }
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor to handle 401, 403, and format backend errors
apiClient.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    if (error.response) {
      const status = error.response.status;
      const data = error.response.data as any;

      if (status === 401) {
        // Token expired or invalid session
        if (typeof window !== "undefined") {
          // Do not loop redirect if already on login/signup/invitation page
          const pathname = window.location.pathname;
          if (
            !pathname.startsWith("/login") &&
            !pathname.startsWith("/signup") &&
            !pathname.startsWith("/verify-email") &&
            !pathname.startsWith("/accept-invitation") &&
            !pathname.startsWith("/forgot-password") &&
            !pathname.startsWith("/reset-password")
          ) {
            localStorage.removeItem("carevia_auth_token");
            localStorage.removeItem("carevia_auth_user");
            window.location.href = `/login?redirect=${encodeURIComponent(pathname)}`;
          }
        }
      }

      const errorMessage =
        data?.message ||
        data?.error ||
        (Array.isArray(data?.errors) ? data.errors.join(", ") : null) ||
        `Request failed with status ${status}`;

      return Promise.reject(new Error(errorMessage));
    } else if (error.request) {
      return Promise.reject(
        new Error("Network error: Unable to connect to CareVia backend server (http://localhost:8030). Please ensure the backend is running.")
      );
    }
    return Promise.reject(error);
  }
);
