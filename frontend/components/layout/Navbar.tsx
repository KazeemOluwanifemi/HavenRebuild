"use client";

import React, { useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";
import { Search, LogOut, User, Bell, ChevronRight } from "lucide-react";
import { useAuthStore } from "@/store/auth.store";
import { useWorkspaceStore } from "@/store/workspace.store";
import { authService } from "@/services/auth.service";
import { Badge } from "@/components/ui/badge";

export const Navbar: React.FC = () => {
  const router = useRouter();
  const pathname = usePathname();
  const { user, logout } = useAuthStore();
  const { activeWorkspace } = useWorkspaceStore();
  const [searchQuery, setSearchQuery] = useState("");

  const handleLogout = async () => {
    await authService.logout();
    logout();
    router.push("/login");
  };

  // Format breadcrumb segments
  const pathSegments = pathname.split("/").filter(Boolean);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    // If in hospital context, route to patients search
    if (activeWorkspace?.organizationType === "HOSPITAL") {
      router.push(`/hospital/patients?search=${encodeURIComponent(searchQuery)}`);
    } else if (activeWorkspace?.organizationType === "HMO") {
      router.push(`/hmo/enrollees?search=${encodeURIComponent(searchQuery)}`);
    }
  };

  return (
    <header className="h-14 bg-surface-lowest border-b border-[#e2e8f0] flex items-center justify-between px-4 sm:px-6 shrink-0 sticky top-0 z-30 shadow-[0_1px_2px_rgba(11,28,48,0.02)]">
      {/* Breadcrumbs */}
      <div className="flex items-center gap-1.5 text-xs text-on-surface-variant min-w-0">
        <span className="font-semibold text-primary">CareVia</span>
        {pathSegments.map((segment, idx) => (
          <React.Fragment key={idx}>
            <ChevronRight className="w-3 h-3 text-outline-variant shrink-0" />
            <span
              className={`capitalize truncate ${
                idx === pathSegments.length - 1
                  ? "font-bold text-on-surface"
                  : ""
              }`}
            >
              {segment.replace(/-/g, " ")}
            </span>
          </React.Fragment>
        ))}
      </div>

      {/* Global Search Center */}
      <form
        onSubmit={handleSearch}
        className="hidden md:flex items-center relative w-72 lg:w-96"
      >
        <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant/60" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search Enrolment ID, Hospital #, Name..."
          className="w-full bg-surface-low border border-[#cbd5e1] rounded px-3 py-1.5 pl-9 text-xs text-on-surface placeholder:text-on-surface-variant/60 focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/10 transition-all font-sans"
        />
      </form>

      {/* User Actions */}
      <div className="flex items-center gap-3">
        {activeWorkspace && (
          <div className="hidden sm:flex items-center gap-1.5">
            <Badge variant="enrolled" className="text-[10px] py-0 px-2">
              {activeWorkspace.role}
            </Badge>
          </div>
        )}

        <div className="flex items-center gap-2 pl-2 border-l border-[#f1f5f9]">
          <Link
            href="/patient/profile"
            title="View Profile & Organization Memberships"
            className="flex items-center gap-2 p-1 rounded hover:bg-surface-low transition-colors"
          >
            <div className="w-7 h-7 rounded-full bg-surface-container flex items-center justify-center text-primary font-bold text-xs border border-primary/20">
              {user?.firstName ? user.firstName[0] : "U"}
            </div>
            <div className="hidden sm:block text-left">
              <div className="text-xs font-bold text-on-surface leading-none">
                {user?.firstName} {user?.lastName}
              </div>
              <div className="text-[10px] text-on-surface-variant font-data truncate max-w-[120px]">
                {user?.email}
              </div>
            </div>
          </Link>

          <button
            onClick={handleLogout}
            title="Sign out of CareVia"
            className="p-1.5 rounded hover:bg-surface-low text-on-surface-variant hover:text-error transition-colors"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
};
