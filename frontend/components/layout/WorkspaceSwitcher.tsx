"use client";

import React, { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { Building2, ChevronDown, Check, Plus, UserCircle2 } from "lucide-react";
import { useWorkspaceStore } from "@/store/workspace.store";
import { useAuthStore } from "@/store/auth.store";
import { Badge } from "@/components/ui/badge";
import { Workspace } from "@/types";

export const WorkspaceSwitcher: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const router = useRouter();
  const dropdownRef = useRef<HTMLDivElement>(null);

  const { workspaces, activeWorkspace, setActiveWorkspace, fetchWorkspaces } =
    useWorkspaceStore();
  const { user } = useAuthStore();

  useEffect(() => {
    fetchWorkspaces();
  }, [fetchWorkspaces]);

  // Click outside listener
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSelect = (workspace: Workspace) => {
    setActiveWorkspace(workspace);
    setIsOpen(false);

    // Route to appropriate workspace dashboard
    if (workspace.organizationType === "HOSPITAL") {
      router.push("/hospital/dashboard");
    } else if (workspace.organizationType === "HMO") {
      router.push("/hmo/dashboard");
    } else if (workspace.organizationType === "EMPLOYER") {
      router.push("/employer/dashboard");
    }
  };

  const handleSelectPatient = () => {
    setActiveWorkspace(null);
    setIsOpen(false);
    router.push("/patient/dashboard");
  };

  return (
    <div className="relative w-full" ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between p-2.5 rounded bg-primary-container/80 hover:bg-primary-container text-on-primary border border-white/10 text-left transition-colors"
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded bg-white/15 flex items-center justify-center text-white shrink-0 font-bold text-xs">
            {activeWorkspace ? (
              <Building2 className="w-4 h-4" />
            ) : (
              <UserCircle2 className="w-4 h-4" />
            )}
          </div>
          <div className="min-w-0">
            <div className="text-xs font-bold truncate text-white">
              {activeWorkspace
                ? activeWorkspace.organizationName
                : user?.firstName
                ? `${user.firstName}'s Patient Portal`
                : "Select Workspace"}
            </div>
            <div className="text-[10px] text-on-primary-container font-data tracking-wider uppercase">
              {activeWorkspace
                ? `${activeWorkspace.organizationType} • ${activeWorkspace.role}`
                : "Personal Health Context"}
            </div>
          </div>
        </div>
        <ChevronDown className="w-4 h-4 text-on-primary-container shrink-0 ml-1" />
      </button>

      {isOpen && (
        <div className="absolute top-full left-0 right-0 mt-1.5 rounded-md bg-surface-lowest border border-[#e2e8f0] shadow-xl z-50 p-1.5 text-on-surface max-h-80 overflow-y-auto">
          <div className="text-[10px] font-bold text-on-surface-variant px-2.5 py-1.5 uppercase tracking-wider font-data">
            Personal Context
          </div>
          <button
            onClick={handleSelectPatient}
            className={`w-full flex items-center justify-between p-2 rounded text-xs transition-colors hover:bg-surface-low ${
              !activeWorkspace ? "bg-surface-low font-bold text-primary" : ""
            }`}
          >
            <div className="flex items-center gap-2">
              <UserCircle2 className="w-4 h-4 text-primary" />
              <span>Patient Portal</span>
            </div>
            {!activeWorkspace && <Check className="w-3.5 h-3.5 text-primary" />}
          </button>

          <div className="border-t border-[#f1f5f9] my-1.5" />

          <div className="text-[10px] font-bold text-on-surface-variant px-2.5 py-1.5 uppercase tracking-wider font-data flex justify-between items-center">
            <span>Organization Workspaces</span>
            <span className="font-mono text-[9px] bg-surface-container px-1 rounded">
              {workspaces.length}
            </span>
          </div>

          {workspaces.length === 0 ? (
            <div className="px-2.5 py-2 text-[11px] text-on-surface-variant italic">
              No organization memberships found.
            </div>
          ) : (
            workspaces.map((ws) => (
              <button
                key={ws.organizationId}
                onClick={() => handleSelect(ws)}
                className={`w-full flex items-center justify-between p-2 rounded text-xs transition-colors hover:bg-surface-low text-left ${
                  activeWorkspace?.organizationId === ws.organizationId
                    ? "bg-surface-low font-bold text-primary"
                    : ""
                }`}
              >
                <div className="min-w-0 pr-2">
                  <div className="font-semibold text-on-surface truncate">
                    {ws.organizationName}
                  </div>
                  <div className="flex items-center gap-1.5 mt-0.5">
                    <Badge variant="neutral" className="text-[9px] py-0 px-1.5">
                      {ws.organizationType}
                    </Badge>
                    <span className="text-[10px] text-on-surface-variant font-data">
                      {ws.role}
                    </span>
                  </div>
                </div>
                {activeWorkspace?.organizationId === ws.organizationId && (
                  <Check className="w-4 h-4 text-primary shrink-0" />
                )}
              </button>
            ))
          )}

          <div className="border-t border-[#f1f5f9] my-1.5" />

          <button
            onClick={() => {
              setIsOpen(false);
              router.push("/workspaces");
            }}
            className="w-full flex items-center gap-2 p-2 rounded text-xs font-semibold text-primary hover:bg-surface-low transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Create or Join Workspace</span>
          </button>
        </div>
      )}
    </div>
  );
};
