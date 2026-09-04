"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Activity,
  Calendar,
  Users,
  Building2,
  ShieldCheck,
  User,
} from "lucide-react";
import { useWorkspaceStore } from "@/store/workspace.store";

export const MobileNav: React.FC = () => {
  const pathname = usePathname();
  const { activeWorkspace } = useWorkspaceStore();

  const isHospital = activeWorkspace?.organizationType === "HOSPITAL" || pathname.startsWith("/hospital");
  const isHmo = activeWorkspace?.organizationType === "HMO" || pathname.startsWith("/hmo");
  const isEmployer = activeWorkspace?.organizationType === "EMPLOYER" || pathname.startsWith("/employer");
  const isPatient = !isHospital && !isHmo && !isEmployer;

  const isActive = (path: string) => pathname === path || pathname.startsWith(path + "/");

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 h-16 bg-surface-lowest border-t border-[#e2e8f0] flex items-center justify-around z-40 px-2 shadow-[0_-2px_10px_rgba(0,0,0,0.04)]">
      {isPatient && (
        <>
          <Link
            href="/patient/dashboard"
            className={`flex flex-col items-center gap-1 text-[10px] font-semibold font-data ${
              isActive("/patient/dashboard") ? "text-primary" : "text-on-surface-variant"
            }`}
          >
            <Activity className="w-4 h-4" />
            <span>Overview</span>
          </Link>
          <Link
            href="/patient/appointments"
            className={`flex flex-col items-center gap-1 text-[10px] font-semibold font-data ${
              isActive("/patient/appointments") ? "text-primary" : "text-on-surface-variant"
            }`}
          >
            <Calendar className="w-4 h-4" />
            <span>Appointments</span>
          </Link>
          <Link
            href="/patient/profile"
            className={`flex flex-col items-center gap-1 text-[10px] font-semibold font-data ${
              isActive("/patient/profile") ? "text-primary" : "text-on-surface-variant"
            }`}
          >
            <User className="w-4 h-4" />
            <span>Profile</span>
          </Link>
        </>
      )}

      {isHospital && (
        <>
          <Link
            href="/hospital/dashboard"
            className={`flex flex-col items-center gap-1 text-[10px] font-semibold font-data ${
              isActive("/hospital/dashboard") ? "text-primary" : "text-on-surface-variant"
            }`}
          >
            <Activity className="w-4 h-4" />
            <span>Hospital</span>
          </Link>
          <Link
            href="/hospital/patients"
            className={`flex flex-col items-center gap-1 text-[10px] font-semibold font-data ${
              isActive("/hospital/patients") ? "text-primary" : "text-on-surface-variant"
            }`}
          >
            <Users className="w-4 h-4" />
            <span>Patients</span>
          </Link>
          <Link
            href="/hospital/eligibility"
            className={`flex flex-col items-center gap-1 text-[10px] font-semibold font-data ${
              isActive("/hospital/eligibility") ? "text-primary" : "text-on-surface-variant"
            }`}
          >
            <ShieldCheck className="w-4 h-4" />
            <span>HMO Check</span>
          </Link>
        </>
      )}

      {isHmo && (
        <>
          <Link
            href="/hmo/dashboard"
            className={`flex flex-col items-center gap-1 text-[10px] font-semibold font-data ${
              isActive("/hmo/dashboard") ? "text-primary" : "text-on-surface-variant"
            }`}
          >
            <Activity className="w-4 h-4" />
            <span>HMO</span>
          </Link>
          <Link
            href="/hmo/enrollees"
            className={`flex flex-col items-center gap-1 text-[10px] font-semibold font-data ${
              isActive("/hmo/enrollees") ? "text-primary" : "text-on-surface-variant"
            }`}
          >
            <Users className="w-4 h-4" />
            <span>Enrollees</span>
          </Link>
          <Link
            href="/hmo/providers"
            className={`flex flex-col items-center gap-1 text-[10px] font-semibold font-data ${
              isActive("/hmo/providers") ? "text-primary" : "text-on-surface-variant"
            }`}
          >
            <Building2 className="w-4 h-4" />
            <span>Network</span>
          </Link>
        </>
      )}

      {isEmployer && (
        <>
          <Link
            href="/employer/dashboard"
            className={`flex flex-col items-center gap-1 text-[10px] font-semibold font-data ${
              isActive("/employer/dashboard") ? "text-primary" : "text-on-surface-variant"
            }`}
          >
            <Activity className="w-4 h-4" />
            <span>Employer</span>
          </Link>
          <Link
            href="/employer/partnerships"
            className={`flex flex-col items-center gap-1 text-[10px] font-semibold font-data ${
              isActive("/employer/partnerships") ? "text-primary" : "text-on-surface-variant"
            }`}
          >
            <Building2 className="w-4 h-4" />
            <span>HMOs</span>
          </Link>
        </>
      )}
    </nav>
  );
};
