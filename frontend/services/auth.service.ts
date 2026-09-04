import { apiClient } from "@/lib/axios";
import { User } from "@/types";

export interface SignupInput {
  firstName: string;
  lastName: string;
  email: string;
  accountType: "PATIENT" | "ORGANIZATION";
  password: string;
}

export interface LoginInput {
  email: string;
  password: string;
}

export const authService = {
  async signup(data: SignupInput): Promise<{ user: User; message: string }> {
    const res = await apiClient.post("/auth/signup", data);
    return { user: res.data.data, message: res.data.message };
  },

  async login(data: LoginInput): Promise<{ user: User; token: string }> {
    const res = await apiClient.post("/auth/login", data);
    const { user, token } = res.data.data;
    if (typeof window !== "undefined") {
      localStorage.setItem("carevia_auth_token", token);
      localStorage.setItem("carevia_auth_user", JSON.stringify(user));
    }
    return { user, token };
  },

  async verifyEmail(data: { token: string; email?: string }): Promise<{ user: User }> {
    const res = await apiClient.post("/auth/verify-email", data);
    return { user: res.data.data };
  },

  async resendVerification(data: { email: string }): Promise<{ message: string; email: string }> {
    const res = await apiClient.post("/auth/resend-verification", data);
    return res.data.data;
  },

  async forgotPassword(data: { email: string }): Promise<{ resetToken: string; email: string }> {
    const res = await apiClient.post("/auth/forgot-password", data);
    return res.data.data;
  },

  async resetPassword(data: { token: string; password: string }): Promise<{ message: string }> {
    const res = await apiClient.post("/auth/reset-password", data);
    return { message: res.data.message };
  },

  async logout(): Promise<void> {
    try {
      await apiClient.post("/auth/logout");
    } finally {
      if (typeof window !== "undefined") {
        localStorage.removeItem("carevia_auth_token");
        localStorage.removeItem("carevia_auth_user");
        localStorage.removeItem("carevia_active_org_id");
        localStorage.removeItem("carevia_active_workspace");
      }
    }
  },
};
