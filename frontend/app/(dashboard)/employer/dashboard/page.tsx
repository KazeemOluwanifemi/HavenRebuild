"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  Building2,
  Handshake,
  Users,
  UserPlus,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
} from "lucide-react";
import { organizationService } from "@/services/organization.service";
import { hmoService } from "@/services/hmo.service";
import { useWorkspaceStore } from "@/store/workspace.store";
import { EmployerHMOPartnership } from "@/types";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { LoadingState } from "@/components/shared/LoadingState";
import { ErrorState } from "@/components/shared/ErrorState";
import { GovernanceBadge } from "@/components/shared/GovernanceBadge";

export default function EmployerDashboardPage() {
  const { activeWorkspace } = useWorkspaceStore();
  const employerId = activeWorkspace?.organizationId;

  const [partnerships, setPartnerships] = useState<EmployerHMOPartnership[]>([]);
  const [orgDetails, setOrgDetails] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const loadOverview = async () => {
    if (!employerId) return;
    setIsLoading(true);
    setErrorMsg(null);
    try {
      const [details, parts] = await Promise.all([
        organizationService.getOrganizationDetails(employerId),
        hmoService.listPartnerships(employerId).catch(() => []),
      ]);
      setOrgDetails(details);
      setPartnerships(parts);
    } catch (err: any) {
      setErrorMsg(err.message || "Failed to load corporate employer dashboard.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadOverview();
  }, [employerId]);

  if (isLoading) {
    return <LoadingState message="Loading employer benefits dashboard..." />;
  }

  if (errorMsg) {
    return <ErrorState message={errorMsg} onRetry={loadOverview} />;
  }

  const activeCount = partnerships.filter((p) => p.status === "ACTIVE").length;
  const pendingCount = partnerships.filter((p) => p.status === "PENDING").length;
  const staffCount = orgDetails?._count?.organizationMembers ?? 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#e2e8f0] pb-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="font-display text-xl sm:text-2xl font-bold text-on-surface">
              {activeWorkspace?.organizationName || "Corporate Employer"}
            </h1>
            <Badge variant="primary" className="text-xs">
              Corporate Employer
            </Badge>
          </div>
          <p className="text-xs text-on-surface-variant font-data mt-1">
            Employee Healthcare Benefits, HMO Coverage & HR Administration
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Link href="/employer/partnerships">
            <Button variant="primary" size="sm" className="gap-1.5">
              <Handshake className="w-4 h-4" />
              <span>HMO Partnerships</span>
            </Button>
          </Link>
          <Link href="/employer/staff">
            <Button variant="secondary" size="sm" className="gap-1.5">
              <UserPlus className="w-4 h-4" />
              <span>HR Team</span>
            </Button>
          </Link>
        </div>
      </div>

      {/* Governance Strip (Informed by Variation 15) */}
      <GovernanceBadge
        score={98.9}
        standardName="Corporate Employee Healthcare Compliance & NHIA Statutory Mandate"
        isStewardshipCompliant={true}
      />

      {/* Metrics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-5 rounded-lg border border-[#e2e8f0] bg-surface-lowest shadow-sm space-y-1">
          <div className="flex items-center justify-between text-on-surface-variant">
            <span className="text-[10px] uppercase font-bold tracking-wider font-data">
              Active HMO Partnerships
            </span>
            <Handshake className="w-4 h-4 text-secondary" />
          </div>
          <div className="font-display text-2xl sm:text-3xl font-bold text-on-surface">
            {activeCount}
          </div>
          <p className="text-[11px] text-secondary font-semibold font-data">
            Approved healthcare coverage agreements
          </p>
        </div>

        <div className="p-5 rounded-lg border border-[#e2e8f0] bg-surface-lowest shadow-sm space-y-1">
          <div className="flex items-center justify-between text-on-surface-variant">
            <span className="text-[10px] uppercase font-bold tracking-wider font-data">
              Pending HMO Requests
            </span>
            <Building2 className="w-4 h-4 text-warning" />
          </div>
          <div className="font-display text-2xl sm:text-3xl font-bold text-on-surface">
            {pendingCount}
          </div>
          <p className="text-[11px] text-on-surface-variant font-data">
            Awaiting your HR review and response
          </p>
        </div>

        <div className="p-5 rounded-lg border border-[#e2e8f0] bg-surface-lowest shadow-sm space-y-1">
          <div className="flex items-center justify-between text-on-surface-variant">
            <span className="text-[10px] uppercase font-bold tracking-wider font-data">
              HR Administrators
            </span>
            <Users className="w-4 h-4 text-primary" />
          </div>
          <div className="font-display text-2xl sm:text-3xl font-bold text-on-surface">
            {staffCount}
          </div>
          <p className="text-[11px] text-on-surface-variant font-data">
            Managing employee health schemes
          </p>
        </div>
      </div>

      {/* Quick Launch Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="p-5 rounded-lg border border-[#e2e8f0] bg-surface-lowest shadow-sm space-y-3 flex flex-col justify-between">
          <div>
            <div className="w-8 h-8 rounded bg-secondary/10 flex items-center justify-center text-secondary mb-2">
              <Handshake className="w-4 h-4" />
            </div>
            <h3 className="font-display font-semibold text-sm text-on-surface">
              Manage HMO Partnerships
            </h3>
            <p className="text-xs text-on-surface-variant mt-1 leading-relaxed">
              Review connection requests from HMO providers. Accept or reject partnership offers to ensure your workforce receives health coverage.
            </p>
          </div>
          <Link href="/employer/partnerships">
            <Button variant="teal" size="sm" className="w-full gap-1">
              <span>View Partnerships</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Button>
          </Link>
        </div>

        <div className="p-5 rounded-lg border border-[#e2e8f0] bg-surface-lowest shadow-sm space-y-3 flex flex-col justify-between">
          <div>
            <div className="w-8 h-8 rounded bg-primary/10 flex items-center justify-center text-primary mb-2">
              <Users className="w-4 h-4" />
            </div>
            <h3 className="font-display font-semibold text-sm text-on-surface">
              HR Administration Team
            </h3>
            <p className="text-xs text-on-surface-variant mt-1 leading-relaxed">
              Invite HR managers and company benefits officers to administer company insurance policies on CareVia.
            </p>
          </div>
          <Link href="/employer/staff">
            <Button variant="secondary" size="sm" className="w-full gap-1">
              <span>Manage HR Staff</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
