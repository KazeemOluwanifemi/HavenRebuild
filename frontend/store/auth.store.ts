import { create } from "zustand";
import { User, PatientProfile, Workspace } from "@/types";

interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  patientProfile: PatientProfile | null;

  // Actions
  setAuth: (user: User, token: string) => void;
  setPatientProfile: (profile: PatientProfile | null) => void;
  updateUser: (user: Partial<User>) => void;
  logout: () => void;
  initializeFromStorage: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  token: null,
  isAuthenticated: false,
  isLoading: true,
  patientProfile: null,

  setAuth: (user, token) => {
    if (typeof window !== "undefined") {
      localStorage.setItem("carevia_auth_token", token);
      localStorage.setItem("carevia_auth_user", JSON.stringify(user));
    }
    set({
      user,
      token,
      isAuthenticated: true,
      isLoading: false,
    });
  },

  setPatientProfile: (patientProfile) => {
    set({ patientProfile });
  },

  updateUser: (updated) => {
    set((state) => {
      if (!state.user) return state;
      const newUser = { ...state.user, ...updated };
      if (typeof window !== "undefined") {
        localStorage.setItem("carevia_auth_user", JSON.stringify(newUser));
      }
      return { user: newUser };
    });
  },

  logout: () => {
    if (typeof window !== "undefined") {
      localStorage.removeItem("carevia_auth_token");
      localStorage.removeItem("carevia_auth_user");
      localStorage.removeItem("carevia_active_org_id");
      localStorage.removeItem("carevia_active_workspace");
    }
    set({
      user: null,
      token: null,
      isAuthenticated: false,
      isLoading: false,
      patientProfile: null,
    });
  },

  initializeFromStorage: () => {
    if (typeof window === "undefined") {
      set({ isLoading: false });
      return;
    }
    try {
      const token = localStorage.getItem("carevia_auth_token");
      const userRaw = localStorage.getItem("carevia_auth_user");
      if (token && userRaw) {
        const user = JSON.parse(userRaw) as User;
        set({
          token,
          user,
          isAuthenticated: true,
          isLoading: false,
        });
      } else {
        set({
          token: null,
          user: null,
          isAuthenticated: false,
          isLoading: false,
        });
      }
    } catch {
      set({
        token: null,
        user: null,
        isAuthenticated: false,
        isLoading: false,
      });
    }
  },
}));
