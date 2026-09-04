"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Activity,
  Calendar,
  Pill,
  Users,
  ShieldCheck,
  Building2,
  FileText,
  UserPlus,
  Hospital,
  Handshake,
  UserCheck,
  Clock,
  Layers,
  Sparkles,
  Stethoscope,
} from "lucide-react";
import { WorkspaceSwitcher } from "./WorkspaceSwitcher";
import { useWorkspaceStore } from "@/store/workspace.store";
import { useAuthStore } from "@/store/auth.store";

export const Sidebar: React.FC = () => {
  const pathname = usePathname();
  const { user } = useAuthStore();
  const { activeWorkspace } = useWorkspaceStore();

  const role = activeWorkspace?.role;
  const isHospitalAdmin = role === "PROVIDER_ADMIN" || role === "ORG_ADMIN";
  const isHmoAdmin = role === "HMO_ADMIN" || role === "ORG_ADMIN";
  const isEmployerAdmin = role === "ORG_ADMIN";
  const isDoctor = role === "DOCTOR";
  const isStaff = role === "STAFF";

  const isHospital = activeWorkspace?.organizationType === "HOSPITAL" || pathname.startsWith("/hospital");
  const isHmo = activeWorkspace?.organizationType === "HMO" || pathname.startsWith("/hmo");
  const isEmployer = activeWorkspace?.organizationType === "EMPLOYER" || pathname.startsWith("/employer");
  const isOrgUnselected = user?.accountType === "ORGANIZATION" && !activeWorkspace && !isHospital && !isHmo && !isEmployer;
  const isPatient = !isHospital && !isHmo && !isEmployer && !isOrgUnselected;

  const isActive = (path: string) => {
    return pathname === path || pathname.startsWith(path + "/");
  };

  return (
    <aside className="w-[280px] bg-primary text-white flex flex-col flex-shrink-0 min-h-screen border-r border-primary-container shadow-sm select-none">
      {/* Workspace Identity Header */}
      <div className="p-4 bg-[#002856] border-b border-white/10 space-y-3">
        <div className="flex items-center gap-2.5">
          <div>
            <span className="font-display font-bold text-base tracking-tight text-white block">
              CareVia
            </span>
            <span className="font-data text-[10px] text-on-primary-container tracking-wider uppercase block">
              Healthcare Coordination Platform
            </span>
          </div>
        </div>

        <WorkspaceSwitcher />
      </div>

      {/* Navigation Sections */}
      <nav className="flex-1 p-3 space-y-5 overflow-y-auto">
        {/* ORGANIZATION UNSELECTED / SETUP */}
        {isOrgUnselected && (
          <div>
            <div className="text-[10px] font-bold uppercase tracking-wider text-on-primary-container px-3 pb-1 font-data">
              Organization Console
            </div>
            <div className="space-y-1">
              <Link
                href="/workspaces"
                className={`flex items-center gap-2.5 px-3 py-2 rounded text-xs font-semibold transition-colors ${
                  pathname === "/workspaces"
                    ? "bg-white/15 text-white border-l-2 border-secondary-container font-bold"
                    : "text-[#d1e2f7] hover:bg-white/8 hover:text-white"
                }`}
              >
                <Building2 className="w-4 h-4 opacity-85" />
                <span>My Workspaces</span>
              </Link>
            </div>
          </div>
        )}

        {/* PATIENT WORKSPACE */}
        {isPatient && (
          <div>
            <div className="text-[10px] font-bold uppercase tracking-wider text-on-primary-container px-3 pb-1 font-data">
              Patient Portal
            </div>
            <div className="space-y-1">
              <Link
                href="/patient/dashboard"
                className={`flex items-center gap-2.5 px-3 py-2 rounded text-xs font-semibold transition-colors ${
                  isActive("/patient/dashboard")
                    ? "bg-white/15 text-white border-l-2 border-secondary-container font-bold"
                    : "text-[#d1e2f7] hover:bg-white/8 hover:text-white"
                }`}
              >
                <Activity className="w-4 h-4 opacity-85" />
                <span>My Dashboard</span>
              </Link>
              <Link
                href="/patient/appointments"
                className={`flex items-center gap-2.5 px-3 py-2 rounded text-xs font-semibold transition-colors ${
                  pathname === "/patient/appointments"
                    ? "bg-white/15 text-white border-l-2 border-secondary-container font-bold"
                    : "text-[#d1e2f7] hover:bg-white/8 hover:text-white"
                }`}
              >
                <Calendar className="w-4 h-4 opacity-85" />
                <span>Appointments</span>
              </Link>
              <Link
                href="/patient/appointments/new"
                className={`flex items-center gap-2.5 px-3 py-2 rounded text-xs font-semibold transition-colors ${
                  isActive("/patient/appointments/new")
                    ? "bg-white/15 text-white border-l-2 border-secondary-container font-bold"
                    : "text-[#d1e2f7] hover:bg-white/8 hover:text-white"
                }`}
              >
                <Clock className="w-4 h-4 opacity-85" />
                <span>Request Appointment</span>
              </Link>
              <Link
                href="/patient/prescriptions"
                className={`flex items-center gap-2.5 px-3 py-2 rounded text-xs font-semibold transition-colors ${
                  isActive("/patient/prescriptions")
                    ? "bg-white/15 text-white border-l-2 border-secondary-container font-bold"
                    : "text-[#d1e2f7] hover:bg-white/8 hover:text-white"
                }`}
              >
                <Pill className="w-4 h-4 opacity-85" />
                <span>Prescriptions History</span>
              </Link>
              <Link
                href="/patient/profile"
                className={`flex items-center gap-2.5 px-3 py-2 rounded text-xs font-semibold transition-colors ${
                  isActive("/patient/profile")
                    ? "bg-white/15 text-white border-l-2 border-secondary-container font-bold"
                    : "text-[#d1e2f7] hover:bg-white/8 hover:text-white"
                }`}
              >
                <UserCheck className="w-4 h-4 opacity-85" />
                <span>My Profile</span>
              </Link>
            </div>
          </div>
        )}

        {/* HOSPITAL WORKSPACE */}
        {isHospital && (
          <div>
            <div className="text-[10px] font-bold uppercase tracking-wider text-on-primary-container px-3 pb-1 font-data">
              {isDoctor
                ? "Doctor Clinical Console"
                : isStaff
                ? "Hospital Operations Console"
                : "Hospital Clinical Operations"}
            </div>
            <div className="space-y-1">
              <Link
                href="/hospital/dashboard"
                className={`flex items-center gap-2.5 px-3 py-2 rounded text-xs font-semibold transition-colors ${
                  isActive("/hospital/dashboard")
                    ? "bg-white/15 text-white border-l-2 border-secondary-container font-bold"
                    : "text-[#d1e2f7] hover:bg-white/8 hover:text-white"
                }`}
              >
                {isDoctor ? (
                  <>
                    <Stethoscope className="w-4 h-4 opacity-85" />
                    <span>Doctor Dashboard</span>
                  </>
                ) : (
                  <>
                    <Activity className="w-4 h-4 opacity-85" />
                    <span>{isStaff ? "Operations Overview" : "Hospital Overview"}</span>
                  </>
                )}
              </Link>
              <Link
                href="/hospital/appointments"
                className={`flex items-center gap-2.5 px-3 py-2 rounded text-xs font-semibold transition-colors ${
                  isActive("/hospital/appointments")
                    ? "bg-white/15 text-white border-l-2 border-secondary-container font-bold"
                    : "text-[#d1e2f7] hover:bg-white/8 hover:text-white"
                }`}
              >
                <Calendar className="w-4 h-4 opacity-85" />
                <span>Appointments Queue</span>
              </Link>
              <Link
                href="/hospital/patients"
                className={`flex items-center gap-2.5 px-3 py-2 rounded text-xs font-semibold transition-colors ${
                  isActive("/hospital/patients")
                    ? "bg-white/15 text-white border-l-2 border-secondary-container font-bold"
                    : "text-[#d1e2f7] hover:bg-white/8 hover:text-white"
                }`}
              >
                <Users className="w-4 h-4 opacity-85" />
                <span>Patient Registry</span>
              </Link>
              <Link
                href="/hospital/eligibility"
                className={`flex items-center gap-2.5 px-3 py-2 rounded text-xs font-semibold transition-colors ${
                  isActive("/hospital/eligibility")
                    ? "bg-white/15 text-white border-l-2 border-secondary-container font-bold"
                    : "text-[#d1e2f7] hover:bg-white/8 hover:text-white"
                }`}
              >
                <ShieldCheck className="w-4 h-4 opacity-85" />
                <span>HMO Eligibility Check</span>
              </Link>
              {isHospitalAdmin && (
                <Link
                  href="/hospital/staff"
                  className={`flex items-center gap-2.5 px-3 py-2 rounded text-xs font-semibold transition-colors ${
                    isActive("/hospital/staff")
                      ? "bg-white/15 text-white border-l-2 border-secondary-container font-bold"
                      : "text-[#d1e2f7] hover:bg-white/8 hover:text-white"
                  }`}
                >
                  <UserPlus className="w-4 h-4 opacity-85" />
                  <span>Staff & Roles</span>
                </Link>
              )}
            </div>
          </div>
        )}

        {/* HMO WORKSPACE */}
        {isHmo && (
          <div>
            <div className="text-[10px] font-bold uppercase tracking-wider text-on-primary-container px-3 pb-1 font-data">
              HMO Administration
            </div>
            <div className="space-y-1">
              <Link
                href="/hmo/dashboard"
                className={`flex items-center gap-2.5 px-3 py-2 rounded text-xs font-semibold transition-colors ${
                  isActive("/hmo/dashboard")
                    ? "bg-white/15 text-white border-l-2 border-secondary-container font-bold"
                    : "text-[#d1e2f7] hover:bg-white/8 hover:text-white"
                }`}
              >
                <Activity className="w-4 h-4 opacity-85" />
                <span>HMO Overview</span>
              </Link>
              <Link
                href="/hmo/plans"
                className={`flex items-center gap-2.5 px-3 py-2 rounded text-xs font-semibold transition-colors ${
                  isActive("/hmo/plans")
                    ? "bg-white/15 text-white border-l-2 border-secondary-container font-bold"
                    : "text-[#d1e2f7] hover:bg-white/8 hover:text-white"
                }`}
              >
                <Layers className="w-4 h-4 opacity-85" />
                <span>Health Plans</span>
              </Link>
              <Link
                href="/hmo/employers"
                className={`flex items-center gap-2.5 px-3 py-2 rounded text-xs font-semibold transition-colors ${
                  isActive("/hmo/employers")
                    ? "bg-white/15 text-white border-l-2 border-secondary-container font-bold"
                    : "text-[#d1e2f7] hover:bg-white/8 hover:text-white"
                }`}
              >
                <Building2 className="w-4 h-4 opacity-85" />
                <span>Employer Partnerships</span>
              </Link>
              <Link
                href="/hmo/providers"
                className={`flex items-center gap-2.5 px-3 py-2 rounded text-xs font-semibold transition-colors ${
                  isActive("/hmo/providers")
                    ? "bg-white/15 text-white border-l-2 border-secondary-container font-bold"
                    : "text-[#d1e2f7] hover:bg-white/8 hover:text-white"
                }`}
              >
                <Hospital className="w-4 h-4 opacity-85" />
                <span>Provider Network</span>
              </Link>
              <Link
                href="/hmo/enrollees"
                className={`flex items-center gap-2.5 px-3 py-2 rounded text-xs font-semibold transition-colors ${
                  isActive("/hmo/enrollees")
                    ? "bg-white/15 text-white border-l-2 border-secondary-container font-bold"
                    : "text-[#d1e2f7] hover:bg-white/8 hover:text-white"
                }`}
              >
                <Users className="w-4 h-4 opacity-85" />
                <span>Enrollees Directory</span>
              </Link>
              {isHmoAdmin && (
                <Link
                  href="/hmo/staff"
                  className={`flex items-center gap-2.5 px-3 py-2 rounded text-xs font-semibold transition-colors ${
                    isActive("/hmo/staff")
                      ? "bg-white/15 text-white border-l-2 border-secondary-container font-bold"
                      : "text-[#d1e2f7] hover:bg-white/8 hover:text-white"
                  }`}
                >
                  <UserPlus className="w-4 h-4 opacity-85" />
                  <span>Staff & Roles</span>
                </Link>
              )}
            </div>
          </div>
        )}

        {/* EMPLOYER WORKSPACE */}
        {isEmployer && (
          <div>
            <div className="text-[10px] font-bold uppercase tracking-wider text-on-primary-container px-3 pb-1 font-data">
              Corporate Health Portal
            </div>
            <div className="space-y-1">
              <Link
                href="/employer/dashboard"
                className={`flex items-center gap-2.5 px-3 py-2 rounded text-xs font-semibold transition-colors ${
                  isActive("/employer/dashboard")
                    ? "bg-white/15 text-white border-l-2 border-secondary-container font-bold"
                    : "text-[#d1e2f7] hover:bg-white/8 hover:text-white"
                }`}
              >
                <Activity className="w-4 h-4 opacity-85" />
                <span>Employer Overview</span>
              </Link>
              <Link
                href="/employer/partnerships"
                className={`flex items-center gap-2.5 px-3 py-2 rounded text-xs font-semibold transition-colors ${
                  isActive("/employer/partnerships")
                    ? "bg-white/15 text-white border-l-2 border-secondary-container font-bold"
                    : "text-[#d1e2f7] hover:bg-white/8 hover:text-white"
                }`}
              >
                <Handshake className="w-4 h-4 opacity-85" />
                <span>HMO Partnerships</span>
              </Link>
              {isEmployerAdmin && (
                <Link
                  href="/employer/staff"
                  className={`flex items-center gap-2.5 px-3 py-2 rounded text-xs font-semibold transition-colors ${
                    isActive("/employer/staff")
                      ? "bg-white/15 text-white border-l-2 border-secondary-container font-bold"
                      : "text-[#d1e2f7] hover:bg-white/8 hover:text-white"
                  }`}
                >
                  <UserPlus className="w-4 h-4 opacity-85" />
                  <span>Staff & Roles</span>
                </Link>
              )}
            </div>
          </div>
        )}
      </nav>

      {/* Footer / System Compliance Notice */}
      <div className="p-3 border-t border-white/10 bg-[#002856] text-[11px] text-on-primary-container flex items-center justify-between">
        <div className="flex items-center gap-1.5 font-data">
          <Sparkles className="w-3.5 h-3.5 text-secondary-container" />
          <span>CareVia Live MVP</span>
        </div>
        <span className="font-mono text-[9px] bg-white/10 px-1.5 py-0.5 rounded text-white">
          v1.0
        </span>
      </div>
    </aside>
  );
};
