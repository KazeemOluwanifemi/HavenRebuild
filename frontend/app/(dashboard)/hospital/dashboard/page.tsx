"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  Users,
  ShieldCheck,
  Calendar,
  Activity,
  UserPlus,
  Stethoscope,
  ArrowRight,
  Sparkles,
} from "lucide-react";
import { organizationService } from "@/services/organization.service";
import { useWorkspaceStore } from "@/store/workspace.store";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { LoadingState } from "@/components/shared/LoadingState";
import { ErrorState } from "@/components/shared/ErrorState";
import { GovernanceBadge } from "@/components/shared/GovernanceBadge";
import { TariffSettlementCard } from "@/components/shared/TariffSettlementCard";

export default function HospitalDashboardPage() {
  const { activeWorkspace } = useWorkspaceStore();
  const [orgDetails, setOrgDetails] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const loadDetails = async () => {
    if (!activeWorkspace?.organizationId) return;
    setIsLoading(true);
    setErrorMsg(null);
    try {
      const res = await organizationService.getOrganizationDetails(
        activeWorkspace.organizationId
      );
      setOrgDetails(res);
    } catch (err: any) {
      setErrorMsg(err.message || "Failed to load hospital workspace details.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadDetails();
  }, [activeWorkspace?.organizationId]);

  if (isLoading) {
    return <LoadingState message="Loading hospital operations dashboard..." />;
  }

  if (errorMsg) {
    return <ErrorState message={errorMsg} onRetry={loadDetails} />;
  }

  const role = activeWorkspace?.role;
  const isDoctor = role === "DOCTOR";
  const isStaff = role === "STAFF";
  const isHospitalAdmin = role === "PROVIDER_ADMIN" || role === "ORG_ADMIN";

  const patientCount = orgDetails?._count?.hospitalPatients ?? 0;
  const staffCount = orgDetails?._count?.organizationMembers ?? 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#e2e8f0] pb-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="font-display text-xl sm:text-2xl font-bold text-on-surface">
              {isDoctor
                ? "Doctor Clinical Dashboard"
                : isStaff
                ? "Hospital Operations & Intake"
                : activeWorkspace?.organizationName || "Hospital Overview"}
            </h1>
            <Badge variant={isDoctor ? "teal" : isStaff ? "outline" : "primary"} className="text-xs">
              {isDoctor ? "Attending Physician" : isStaff ? "Clinical Operations" : "Provider Admin"}
            </Badge>
          </div>
          <p className="text-xs text-on-surface-variant font-data mt-1">
            {isDoctor
              ? "Patient Consultations, SOAP Diagnoses & Password-Secured Prescriptions"
              : isStaff
              ? "Patient Intake, Hospital Number Assignment & HMO Pre-Verification"
              : "Executive Hospital Administration, Clinical Roster & HMO Partnerships"}
          </p>
        </div>

        <div className="flex items-center gap-2">
          {isDoctor ? (
            <>
              <Link href="/hospital/appointments">
                <Button variant="primary" size="sm" className="gap-1.5">
                  <Calendar className="w-4 h-4" />
                  <span>Consultations Queue</span>
                </Button>
              </Link>
              <Link href="/hospital/eligibility">
                <Button variant="teal" size="sm" className="gap-1.5">
                  <ShieldCheck className="w-4 h-4" />
                  <span>Verify HMO</span>
                </Button>
              </Link>
            </>
          ) : (
            <>
              <Link href="/hospital/patients">
                <Button variant="primary" size="sm" className="gap-1.5">
                  <UserPlus className="w-4 h-4" />
                  <span>Onboard Patient</span>
                </Button>
              </Link>
              <Link href="/hospital/eligibility">
                <Button variant="secondary" size="sm" className="gap-1.5">
                  <ShieldCheck className="w-4 h-4" />
                  <span>HMO Check</span>
                </Button>
              </Link>
            </>
          )}
        </div>
      </div>

      {/* Governance & Quality Strip (Informed by Variation 15) */}
      <GovernanceBadge
        score={98.6}
        standardName={
          isDoctor
            ? "Doctor Clinical Governance & NHIA e-Prescription Safeguard Protocol"
            : "Federal Ministry of Health & NHIA In-Network Clinical Facility Accreditation"
        }
        isStewardshipCompliant={true}
      />

      {/* Operational / Clinical Metrics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-lg border border-[#e2e8f0] bg-surface-lowest shadow-sm space-y-1">
          <div className="flex items-center justify-between text-on-surface-variant">
            <span className="text-[10px] uppercase font-bold tracking-wider font-data">
              {isDoctor ? "Assigned Patients" : "Registered Patients"}
            </span>
            <Users className="w-4 h-4 text-primary" />
          </div>
          <div className="font-display text-2xl sm:text-3xl font-bold text-on-surface">
            {patientCount}
          </div>
          <p className="text-[11px] text-on-surface-variant font-data">
            {isDoctor ? "Encounter files available" : "Active hospital numbers assigned"}
          </p>
        </div>

        {/* Staff / Doctor Credential Card */}
        {isHospitalAdmin ? (
          <div className="p-5 rounded-lg border border-[#e2e8f0] bg-surface-lowest shadow-sm space-y-1">
            <div className="flex items-center justify-between text-on-surface-variant">
              <span className="text-[10px] uppercase font-bold tracking-wider font-data">
                Medical & Admin Staff
              </span>
              <Stethoscope className="w-4 h-4 text-secondary" />
            </div>
            <div className="font-display text-2xl sm:text-3xl font-bold text-on-surface">
              {staffCount}
            </div>
            <p className="text-[11px] text-secondary font-semibold font-data">
              Doctors, Provider Admins & Nurses
            </p>
          </div>
        ) : (
          <div className="p-5 rounded-lg border border-[#e2e8f0] bg-surface-lowest shadow-sm space-y-1">
            <div className="flex items-center justify-between text-on-surface-variant">
              <span className="text-[10px] uppercase font-bold tracking-wider font-data">
                Clinical Authority
              </span>
              <Stethoscope className="w-4 h-4 text-secondary" />
            </div>
            <div className="font-display text-2xl sm:text-3xl font-bold text-on-surface">
              {isDoctor ? "Prescribing" : "Intake Desk"}
            </div>
            <p className="text-[11px] text-secondary font-semibold font-data">
              {isDoctor ? "Authorized for SOAP & Rx Pad" : "Patient intake & triage"}
            </p>
          </div>
        )}

        <div className="p-5 rounded-lg border border-[#e2e8f0] bg-surface-lowest shadow-sm space-y-1">
          <div className="flex items-center justify-between text-on-surface-variant">
            <span className="text-[10px] uppercase font-bold tracking-wider font-data">
              HMO Network Status
            </span>
            <ShieldCheck className="w-4 h-4 text-warning" />
          </div>
          <div className="font-display text-2xl sm:text-3xl font-bold text-on-surface">
            Active
          </div>
          <p className="text-[11px] text-on-surface-variant font-data">
            Connected to NHIA gateway
          </p>
        </div>

        <div className="p-5 rounded-lg border border-[#e2e8f0] bg-surface-lowest shadow-sm space-y-1">
          <div className="flex items-center justify-between text-on-surface-variant">
            <span className="text-[10px] uppercase font-bold tracking-wider font-data">
              {isDoctor ? "Prescription Security" : "Clinical Security"}
            </span>
            <Sparkles className="w-4 h-4 text-primary" />
          </div>
          <div className="font-display text-2xl sm:text-3xl font-bold text-on-surface">
            Enabled
          </div>
          <p className="text-[11px] text-on-surface-variant font-data">
            Secondary credential verification
          </p>
        </div>
      </div>

      {/* Quick Launchpad Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Card 1 */}
        {isDoctor ? (
          <div className="p-5 rounded-lg border border-[#e2e8f0] bg-surface-lowest shadow-sm space-y-3 flex flex-col justify-between">
            <div>
              <div className="w-8 h-8 rounded bg-warning/10 flex items-center justify-center text-warning mb-2">
                <Calendar className="w-4 h-4" />
              </div>
              <h3 className="font-display font-semibold text-sm text-on-surface">
                Consultations & Appointments
              </h3>
              <p className="text-xs text-on-surface-variant mt-1 leading-relaxed">
                Open patient encounter, review history, document SOAP diagnoses, and sign e-prescriptions.
              </p>
            </div>
            <Link href="/hospital/appointments">
              <Button variant="primary" size="sm" className="w-full gap-1">
                <span>Access Consultation Queue</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Button>
            </Link>
          </div>
        ) : (
          <div className="p-5 rounded-lg border border-[#e2e8f0] bg-surface-lowest shadow-sm space-y-3 flex flex-col justify-between">
            <div>
              <div className="w-8 h-8 rounded bg-primary/10 flex items-center justify-center text-primary mb-2">
                <Users className="w-4 h-4" />
              </div>
              <h3 className="font-display font-semibold text-sm text-on-surface">
                Patient Registry & Onboarding
              </h3>
              <p className="text-xs text-on-surface-variant mt-1 leading-relaxed">
                Look up patient files by hospital number or onboard new walk-in patients.
              </p>
            </div>
            <Link href="/hospital/patients">
              <Button variant="primary" size="sm" className="w-full gap-1">
                <span>Open Patient Directory</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Button>
            </Link>
          </div>
        )}

        {/* Card 2 */}
        <div className="p-5 rounded-lg border border-[#e2e8f0] bg-surface-lowest shadow-sm space-y-3 flex flex-col justify-between">
          <div>
            <div className="w-8 h-8 rounded bg-secondary/10 flex items-center justify-center text-secondary mb-2">
              <ShieldCheck className="w-4 h-4" />
            </div>
            <h3 className="font-display font-semibold text-sm text-on-surface">
              HMO Instant Eligibility Checker
            </h3>
            <p className="text-xs text-on-surface-variant mt-1 leading-relaxed">
              Verify enrollee coverage, in-network validity, and corporate plan benefits in real-time.
            </p>
          </div>
          <Link href="/hospital/eligibility">
            <Button variant="teal" size="sm" className="w-full gap-1">
              <span>Verify HMO Coverage</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Button>
          </Link>
        </div>

        {/* Card 3 */}
        {isDoctor ? (
          <div className="p-5 rounded-lg border border-[#e2e8f0] bg-surface-lowest shadow-sm space-y-3 flex flex-col justify-between">
            <div>
              <div className="w-8 h-8 rounded bg-primary/10 flex items-center justify-center text-primary mb-2">
                <Users className="w-4 h-4" />
              </div>
              <h3 className="font-display font-semibold text-sm text-on-surface">
                Patient Medical Histories
              </h3>
              <p className="text-xs text-on-surface-variant mt-1 leading-relaxed">
                Review existing diagnoses, clinical notes, and previous medication summaries.
              </p>
            </div>
            <Link href="/hospital/patients">
              <Button variant="secondary" size="sm" className="w-full gap-1">
                <span>Search Patient Records</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Button>
            </Link>
          </div>
        ) : (
          <div className="p-5 rounded-lg border border-[#e2e8f0] bg-surface-lowest shadow-sm space-y-3 flex flex-col justify-between">
            <div>
              <div className="w-8 h-8 rounded bg-warning/10 flex items-center justify-center text-warning mb-2">
                <Calendar className="w-4 h-4" />
              </div>
              <h3 className="font-display font-semibold text-sm text-on-surface">
                Clinic Appointments Queue
              </h3>
              <p className="text-xs text-on-surface-variant mt-1 leading-relaxed">
                Check-in scheduled patients and view upcoming doctor consultations.
              </p>
            </div>
            <Link href="/hospital/appointments">
              <Button variant="secondary" size="sm" className="w-full gap-1">
                <span>View Queue</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Button>
            </Link>
          </div>
        )}
      </div>

      {/* Contracted Tariff Breakdown (Admin only) */}
      {isHospitalAdmin && (
        <TariffSettlementCard
          title="Standard Hospital Tariff Schedule & HMO Co-pay Harmonization"
          items={[
            { description: "General Clinical Consultation", grossCharge: 15000, contractedTariff: 12000, copayPercent: 10 },
            { description: "Routine Diagnostic Lab Screen (FBC, Urinalysis)", grossCharge: 25000, contractedTariff: 20000, copayPercent: 10 },
            { description: "Pharmacy Dispensing & Generic Drug Formulary", grossCharge: 35000, contractedTariff: 30000, copayPercent: 10 },
          ]}
        />
      )}
    </div>
  );
}
