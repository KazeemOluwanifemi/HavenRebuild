"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  UserCheck,
  ShieldCheck,
  Mail,
  Phone,
  Calendar,
  Hospital,
  Building2,
  LogOut,
  ArrowRight,
  Shield,
  Layers,
} from "lucide-react";
import { patientService } from "@/services/patient.service";
import { organizationService } from "@/services/organization.service";
import { useWorkspaceStore } from "@/store/workspace.store";
import { User, PatientProfile, Workspace } from "@/types";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog } from "@/components/ui/dialog";
import { LoadingState } from "@/components/shared/LoadingState";
import { ErrorState } from "@/components/shared/ErrorState";
import { formatDate } from "@/lib/utils";

export default function PatientProfilePage() {
  const { activeWorkspace, setActiveWorkspace, fetchWorkspaces } = useWorkspaceStore();

  const [data, setData] = useState<{
    user: User;
    patientProfile: PatientProfile | null;
  } | null>(null);
  const [workspaces, setWorkspaces] = useState<Workspace[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Leave organization modal state
  const [leaveTarget, setLeaveTarget] = useState<Workspace | null>(null);
  const [leaveError, setLeaveError] = useState<string | null>(null);
  const [leaveSuccess, setLeaveSuccess] = useState<string | null>(null);
  const [isLeaving, setIsLeaving] = useState(false);

  const loadProfileAndWorkspaces = async () => {
    setIsLoading(true);
    setErrorMsg(null);
    try {
      const [profileRes, wsRes] = await Promise.all([
        patientService.getMyProfile().catch(() => null),
        organizationService.getMyWorkspaces().catch(() => []),
      ]);
      setData(profileRes);
      setWorkspaces(wsRes);
    } catch (err: any) {
      setErrorMsg(err.message || "Failed to load profile.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadProfileAndWorkspaces();
  }, []);

  const handleConfirmLeave = async () => {
    if (!leaveTarget) return;
    setIsLeaving(true);
    setLeaveError(null);
    setLeaveSuccess(null);
    try {
      const res = await organizationService.leaveOrganization(leaveTarget.organizationId);
      setLeaveSuccess(res.message || `Successfully left ${leaveTarget.organizationName}.`);
      if (activeWorkspace?.organizationId === leaveTarget.organizationId) {
        setActiveWorkspace(null);
      }
      await fetchWorkspaces();
      const updatedWs = await organizationService.getMyWorkspaces();
      setWorkspaces(updatedWs);
      setLeaveTarget(null);
    } catch (err: any) {
      setLeaveError(err.message || "Failed to leave organization workspace.");
    } finally {
      setIsLeaving(false);
    }
  };

  if (isLoading) {
    return <LoadingState message="Loading your profile data..." />;
  }

  if (errorMsg && !data) {
    return <ErrorState message={errorMsg} onRetry={loadProfileAndWorkspaces} />;
  }

  const user = data?.user;
  const profile = data?.patientProfile;

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="border-b border-[#e2e8f0] pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-xl sm:text-2xl font-bold text-on-surface">
            Profile & Organization Memberships
          </h1>
          <p className="text-xs text-on-surface-variant font-data mt-1">
            Identity records, clinical role affiliations, and healthcare credentials.
          </p>
        </div>
        <Link href="/workspaces">
          <Button variant="outline" size="sm" className="gap-1 text-xs shrink-0">
            <Building2 className="w-3.5 h-3.5" />
            <span>Manage Workspaces</span>
          </Button>
        </Link>
      </div>

      {leaveSuccess && (
        <div className="p-3 rounded bg-secondary/10 border border-secondary/20 text-secondary text-xs font-semibold flex items-center justify-between">
          <span>{leaveSuccess}</span>
          <button
            onClick={() => setLeaveSuccess(null)}
            className="text-secondary/70 hover:text-secondary text-xs ml-2"
          >
            &times;
          </button>
        </div>
      )}

      {/* Main Identity Card */}
      <div className="p-6 rounded-lg border border-[#e2e8f0] bg-surface-lowest shadow-sm space-y-5">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-full bg-primary flex items-center justify-center font-display font-bold text-white text-xl shadow">
            {user?.firstName ? user.firstName[0] : "U"}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="font-display text-lg font-bold text-on-surface">
                {user?.firstName} {user?.lastName}
              </h2>
              <Badge variant={user?.isEmailVerified ? "enrolled" : "pending"}>
                {user?.isEmailVerified ? "Verified Email" : "Unverified"}
              </Badge>
            </div>
            <p className="text-xs text-on-surface-variant font-data">
              Account Type: <strong>{user?.accountType}</strong> &bull; UUID:{" "}
              <code className="text-[11px] font-mono">{user?.uuid}</code>
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-[#f1f5f9] text-xs">
          <div className="space-y-1">
            <span className="text-[10px] uppercase font-bold text-on-surface-variant font-data block">
              Email Address
            </span>
            <div className="flex items-center gap-2 font-medium text-on-surface">
              <Mail className="w-3.5 h-3.5 text-primary" />
              <span>{user?.email}</span>
            </div>
          </div>

          <div className="space-y-1">
            <span className="text-[10px] uppercase font-bold text-on-surface-variant font-data block">
              Phone Number
            </span>
            <div className="flex items-center gap-2 font-medium text-on-surface">
              <Phone className="w-3.5 h-3.5 text-primary" />
              <span>{profile?.phone || "Not recorded"}</span>
            </div>
          </div>

          {profile?.gender && (
            <div className="space-y-1">
              <span className="text-[10px] uppercase font-bold text-on-surface-variant font-data block">
                Gender
              </span>
              <span className="font-medium text-on-surface">
                {profile.gender}
              </span>
            </div>
          )}

          {profile?.dateOfBirth && (
            <div className="space-y-1">
              <span className="text-[10px] uppercase font-bold text-on-surface-variant font-data block">
                Date of Birth
              </span>
              <div className="flex items-center gap-2 font-medium text-on-surface">
                <Calendar className="w-3.5 h-3.5 text-primary" />
                <span>{formatDate(profile.dateOfBirth)}</span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Organization Memberships & Staff Roles Section */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-bold uppercase tracking-wider text-on-surface-variant font-data">
            Organization Memberships & Workspaces ({workspaces.length})
          </h3>
        </div>

        {workspaces.length === 0 ? (
          <div className="p-4 rounded border border-dashed border-[#cbd5e1] bg-surface-lowest text-xs text-on-surface-variant text-center">
            You do not currently belong to any healthcare provider, HMO, or employer organizations.
          </div>
        ) : (
          <div className="space-y-2.5">
            {workspaces.map((ws) => (
              <div
                key={ws.organizationId}
                className="p-4 rounded-lg border border-[#e2e8f0] bg-surface-lowest shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded bg-primary/10 flex items-center justify-center text-primary font-bold shrink-0 mt-0.5">
                    <Building2 className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-display font-bold text-sm text-on-surface">
                        {ws.organizationName}
                      </span>
                      <Badge variant="primary" className="text-[10px]">
                        {ws.organizationType}
                      </Badge>
                      <Badge variant="teal" className="text-[10px]">
                        {ws.role}
                      </Badge>
                    </div>
                    <p className="text-xs text-on-surface-variant font-data mt-0.5">
                      Status: <strong className="text-secondary">{ws.status}</strong>
                      {ws.details?.city && ` • ${ws.details.city}, ${ws.details.state}`}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 pt-2 sm:pt-0 self-end sm:self-center">
                  <Button
                    variant="outline"
                    size="sm"
                    className="text-error hover:bg-error-container/20 hover:text-error hover:border-error/40 text-xs gap-1 h-8"
                    onClick={() => {
                      setLeaveError(null);
                      setLeaveTarget(ws);
                    }}
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Leave Organization</span>
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Patient Specific: Hospital Registrations */}
      {profile?.hospitalPatients && profile.hospitalPatients.length > 0 && (
        <div className="space-y-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-on-surface-variant font-data">
            Hospital Medical Record Numbers (MRN)
          </h3>
          <div className="space-y-2">
            {profile.hospitalPatients.map((hp, idx) => (
              <div
                key={idx}
                className="p-3.5 rounded border border-[#e2e8f0] bg-surface-lowest flex items-center justify-between text-xs"
              >
                <div className="flex items-center gap-2.5">
                  <Hospital className="w-4 h-4 text-primary" />
                  <span className="font-semibold text-on-surface">
                    {hp.hospital.name}
                  </span>
                </div>
                <div className="font-mono text-primary font-bold">
                  {hp.hospitalNumber}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Patient Specific: HMO Insurance Cards */}
      {profile?.enrollments && profile.enrollments.length > 0 && (
        <div className="space-y-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-on-surface-variant font-data">
            HMO Health Insurance Enrollments
          </h3>
          <div className="space-y-2">
            {profile.enrollments.map((en, idx) => (
              <div
                key={idx}
                className="p-3.5 rounded border border-[#e2e8f0] bg-surface-lowest flex items-center justify-between text-xs"
              >
                <div>
                  <span className="font-bold text-on-surface block">
                    {en.plan?.hmo?.name} — {en.plan?.name}
                  </span>
                  {en.employerHmo?.employer && (
                    <span className="text-[11px] text-on-surface-variant font-data">
                      Sponsored by {en.employerHmo.employer.name}
                    </span>
                  )}
                </div>
                <div className="font-mono text-secondary font-bold">
                  {en.hmoNumber}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Leave Organization Confirmation Dialog */}
      <Dialog
        isOpen={!!leaveTarget}
        onClose={() => {
          if (!isLeaving) {
            setLeaveTarget(null);
            setLeaveError(null);
          }
        }}
        title="Leave Organization Workspace"
        description="Confirm departure and resignation from this organization workspace team."
      >
        {leaveError && (
          <div className="p-3 rounded bg-error-container/30 border border-error/30 text-error text-xs mb-3">
            {leaveError}
          </div>
        )}

        <div className="space-y-4 text-xs">
          <p className="text-on-surface-variant leading-relaxed">
            Are you sure you want to leave <strong>{leaveTarget?.organizationName}</strong>?
            You will forfeit your <strong>{leaveTarget?.role}</strong> role and lose access to all clinical/operational records in this organization.
          </p>

          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setLeaveTarget(null);
                setLeaveError(null);
              }}
              disabled={isLeaving}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="primary"
              className="bg-error hover:bg-error/90 text-white border-none"
              onClick={handleConfirmLeave}
              isLoading={isLeaving}
            >
              Confirm & Leave
            </Button>
          </div>
        </div>
      </Dialog>
    </div>
  );
}
