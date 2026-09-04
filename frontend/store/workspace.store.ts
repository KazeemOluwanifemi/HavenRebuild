import { create } from "zustand";
import { Workspace } from "@/types";
import { organizationService } from "@/services/organization.service";

interface WorkspaceState {
  workspaces: Workspace[];
  activeWorkspace: Workspace | null;
  isLoading: boolean;
  error: string | null;

  // Actions
  fetchWorkspaces: () => Promise<Workspace[]>;
  setActiveWorkspace: (workspace: Workspace | null) => void;
  initializeActiveWorkspace: () => void;
}

export const useWorkspaceStore = create<WorkspaceState>((set, get) => ({
  workspaces: [],
  activeWorkspace: null,
  isLoading: false,
  error: null,

  fetchWorkspaces: async () => {
    set({ isLoading: true, error: null });
    try {
      const workspaces = await organizationService.getMyWorkspaces();
      set({ workspaces, isLoading: false });

      // If active workspace is not set or not in list, auto-select first or restore from storage
      const currentActive = get().activeWorkspace;
      if (typeof window !== "undefined") {
        const storedOrgId = localStorage.getItem("carevia_active_org_id");
        if (storedOrgId) {
          const match = workspaces.find(
            (w) => w.organizationId.toString() === storedOrgId
          );
          if (match) {
            get().setActiveWorkspace(match);
            return workspaces;
          }
        }
      }

      if (!currentActive && workspaces.length > 0) {
        get().setActiveWorkspace(workspaces[0]);
      } else if (workspaces.length === 0) {
        get().setActiveWorkspace(null);
      }

      return workspaces;
    } catch (err: any) {
      set({ error: err.message || "Failed to load workspaces", isLoading: false });
      return [];
    }
  },

  setActiveWorkspace: (workspace) => {
    if (typeof window !== "undefined") {
      if (workspace) {
        localStorage.setItem(
          "carevia_active_org_id",
          workspace.organizationId.toString()
        );
        localStorage.setItem(
          "carevia_active_workspace",
          JSON.stringify(workspace)
        );
      } else {
        localStorage.removeItem("carevia_active_org_id");
        localStorage.removeItem("carevia_active_workspace");
      }
    }
    set({ activeWorkspace: workspace });
  },

  initializeActiveWorkspace: () => {
    if (typeof window === "undefined") return;
    try {
      const stored = localStorage.getItem("carevia_active_workspace");
      if (stored) {
        const workspace = JSON.parse(stored) as Workspace;
        set({ activeWorkspace: workspace });
      }
    } catch {
      // ignore
    }
  },
}));
