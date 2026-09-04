"use client";

import React, { useEffect } from "react";
import { useAuthStore } from "@/store/auth.store";
import { useWorkspaceStore } from "@/store/workspace.store";

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { initializeFromStorage } = useAuthStore();
  const { initializeActiveWorkspace } = useWorkspaceStore();

  useEffect(() => {
    initializeFromStorage();
    initializeActiveWorkspace();
  }, [initializeFromStorage, initializeActiveWorkspace]);

  return <>{children}</>;
};
