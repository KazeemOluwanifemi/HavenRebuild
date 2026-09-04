"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  ShieldCheck,
  Layers,
  Building2,
  Hospital,
  Users,
  Plus,
  ArrowRight,
  Sparkles,
} from "lucide-react";
import { organizationService } from "@/services/organization.service";
import { hmoService } from "@/services/hmo.service";
import { useWorkspaceStore } from "@/store/workspace.store";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { LoadingState } from "@/components/shared/LoadingState";
import { ErrorState } from "@/components/shared/ErrorState";
import { GovernanceBadge } from "@/components/shared/GovernanceBadge";
import { TariffSettlementCard } from "@/components/shared/TariffSettlementCard";

export default function HMODashboardPage() {
  const { activeWorkspace } = useWorkspaceStore();
  const hmoId = activeWorkspace?.organizationId;

  const [orgDetails, setOrgDetails] = useState<any>(null);
  const [plansCount, setPlansCount] = useState(0);
  const [partnersCount, setPartnersCount] = useState(0);
  const [providersCount, setProvidersCount] = useState(0);
  const [enrolleesCount, setEnrolleesCount] = useState(0);

  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const loadHMOOverview = async () => {
    if (!hmoId) return;
    setIsLoading(true);
    setErrorMsg(null);
    try {
      const [details, plans, partners, providers, enrollees] = await Promise.all([
        organizationService.getOrganizationDetails(hmoId),
        hmoService.listPlans(hmoId).catch(() => []),
        hmoService.listPartnerships(hmoId).catch(() => []),
        hmoService.listProviders(hmoId).catch(() => []),
        hmoService.listEnrollments(hmoId).catch(() => []),
      ]);

      setOrgDetails(details);
      setPlansCount(plans.length);
      setPartnersCount(partners.length);
      setProvidersCount(providers.length);
      setEnrolleesCount(enrollees.length);
    } catch (err: any) {
      setErrorMsg(err.message || "Failed to load HMO operations dashboard.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadHMOOverview();
  }, [hmoId]);

  if (isLoading) {
    return <LoadingState message="Loading HMO administration console..." />;
  }

  if (errorMsg) {
    return <ErrorState message={errorMsg} onRetry={loadHMOOverview} />;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#e2e8f0] pb-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="font-display text-xl sm:text-2xl font-bold text-on-surface">
              {activeWorkspace?.organizationName || "HMO Workspace"}
            </h1>
            <Badge variant="enrolled" className="text-xs">
              Health Maintenance Organization
            </Badge>
          </div>
          <p className="text-xs text-on-surface-variant font-data mt-1">
            Benefit Plans, Employer Corporate Partnerships & In-Network Hospitals
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Link href="/hmo/plans">
            <Button variant="primary" size="sm" className="gap-1.5">
              <Plus className="w-4 h-4" />
              <span>Create Plan</span>
            </Button>
          </Link>
          <Link href="/hmo/enrollees">
            <Button variant="secondary" size="sm" className="gap-1.5">
              <Users className="w-4 h-4" />
              <span>Enroll Patient</span>
            </Button>
          </Link>
        </div>
      </div>

      {/* Governance & Quality Strip (Informed by Variation 15) */}
      <GovernanceBadge
        score={99.0}
        standardName="NHIA Tier-1 HMO Solvency & Statutory Benefit Adjudication Compliance"
        isStewardshipCompliant={true}
      />

      {/* 4 Operations Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-lg border border-[#e2e8f0] bg-surface-lowest shadow-sm space-y-1">
          <div className="flex items-center justify-between text-on-surface-variant">
            <span className="text-[10px] uppercase font-bold tracking-wider font-data">
              Active Health Plans
            </span>
            <Layers className="w-4 h-4 text-primary" />
          </div>
          <div className="font-display text-2xl sm:text-3xl font-bold text-on-surface">
            {plansCount}
          </div>
          <p className="text-[11px] text-on-surface-variant font-data">
            Corporate & individual tiers
          </p>
        </div>

        <div className="p-5 rounded-lg border border-[#e2e8f0] bg-surface-lowest shadow-sm space-y-1">
          <div className="flex items-center justify-between text-on-surface-variant">
            <span className="text-[10px] uppercase font-bold tracking-wider font-data">
              Employer Partnerships
            </span>
            <Building2 className="w-4 h-4 text-secondary" />
          </div>
          <div className="font-display text-2xl sm:text-3xl font-bold text-on-surface">
            {partnersCount}
          </div>
          <p className="text-[11px] text-secondary font-semibold font-data">
            Corporate health contracts
          </p>
        </div>

        <div className="p-5 rounded-lg border border-[#e2e8f0] bg-surface-lowest shadow-sm space-y-1">
          <div className="flex items-center justify-between text-on-surface-variant">
            <span className="text-[10px] uppercase font-bold tracking-wider font-data">
              Provider Network
            </span>
            <Hospital className="w-4 h-4 text-warning" />
          </div>
          <div className="font-display text-2xl sm:text-3xl font-bold text-on-surface">
            {providersCount}
          </div>
          <p className="text-[11px] text-on-surface-variant font-data">
            In-network accredited hospitals
          </p>
        </div>

        <div className="p-5 rounded-lg border border-[#e2e8f0] bg-surface-lowest shadow-sm space-y-1">
          <div className="flex items-center justify-between text-on-surface-variant">
            <span className="text-[10px] uppercase font-bold tracking-wider font-data">
              Total Enrollees
            </span>
            <Users className="w-4 h-4 text-primary" />
          </div>
          <div className="font-display text-2xl sm:text-3xl font-bold text-on-surface">
            {enrolleesCount}
          </div>
          <p className="text-[11px] text-on-surface-variant font-data">
            Insured beneficiaries with HMO IDs
          </p>
        </div>
      </div>

      {/* 4 Launchpad Domain Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-lg border border-[#e2e8f0] bg-surface-lowest shadow-sm space-y-3 flex flex-col justify-between">
          <div>
            <h3 className="font-display font-semibold text-sm text-on-surface">
              Benefit Health Plans
            </h3>
            <p className="text-xs text-on-surface-variant mt-1 leading-relaxed">
              Create and manage tiered coverage packages.
            </p>
          </div>
          <Link href="/hmo/plans">
            <Button variant="outline" size="sm" className="w-full gap-1">
              <span>View Plans</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Button>
          </Link>
        </div>

        <div className="p-5 rounded-lg border border-[#e2e8f0] bg-surface-lowest shadow-sm space-y-3 flex flex-col justify-between">
          <div>
            <h3 className="font-display font-semibold text-sm text-on-surface">
              Corporate Employers
            </h3>
            <p className="text-xs text-on-surface-variant mt-1 leading-relaxed">
              Request connections and review partnership agreements.
            </p>
          </div>
          <Link href="/hmo/employers">
            <Button variant="outline" size="sm" className="w-full gap-1">
              <span>Partnerships</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Button>
          </Link>
        </div>

        <div className="p-5 rounded-lg border border-[#e2e8f0] bg-surface-lowest shadow-sm space-y-3 flex flex-col justify-between">
          <div>
            <h3 className="font-display font-semibold text-sm text-on-surface">
              Provider Network
            </h3>
            <p className="text-xs text-on-surface-variant mt-1 leading-relaxed">
              Connect hospitals to the authorized directory.
            </p>
          </div>
          <Link href="/hmo/providers">
            <Button variant="outline" size="sm" className="w-full gap-1">
              <span>Hospitals</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Button>
          </Link>
        </div>

        <div className="p-5 rounded-lg border border-[#e2e8f0] bg-surface-lowest shadow-sm space-y-3 flex flex-col justify-between">
          <div>
            <h3 className="font-display font-semibold text-sm text-on-surface">
              Enrollee Registry
            </h3>
            <p className="text-xs text-on-surface-variant mt-1 leading-relaxed">
              Enroll corporate staff and issue valid HMO IDs.
            </p>
          </div>
          <Link href="/hmo/enrollees">
            <Button variant="outline" size="sm" className="w-full gap-1">
              <span>Enrollees</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Button>
          </Link>
        </div>
      </div>

      {/* Harmonized Tariff & Claims Settlement Sample (Informed by Variation 14) */}
      <TariffSettlementCard
        title="HMO Institutional Tariff Schedule (Active Contract Baseline)"
        items={[
          { description: "Primary Care Physician Visit", grossCharge: 12000, contractedTariff: 10000, copayPercent: 10 },
          { description: "Routine Essential Pharmacy Formulary Pack", grossCharge: 22000, contractedTariff: 18000, copayPercent: 10 },
          { description: "Maternity Antenatal Care Package", grossCharge: 180000, contractedTariff: 150000, copayPercent: 0 },
        ]}
      />
    </div>
  );
}
