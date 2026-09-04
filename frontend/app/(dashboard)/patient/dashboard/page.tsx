"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  Hospital,
  ShieldCheck,
  Calendar,
  Pill,
  ArrowRight,
  UserCheck,
  Plus,
} from "lucide-react";
import { patientService } from "@/services/patient.service";
import { User, PatientProfile } from "@/types";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { LoadingState } from "@/components/shared/LoadingState";
import { ErrorState } from "@/components/shared/ErrorState";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/store/auth.store";
import { EmptyState } from "@/components/shared/EmptyState";
import { PatientSafetyBanner } from "@/components/shared/PatientSafetyBanner";
import { GovernanceBadge } from "@/components/shared/GovernanceBadge";

export default function PatientDashboardPage() {
  const router = useRouter();
  const { user } = useAuthStore();
  const [data, setData] = useState<{
    user: User;
    patientProfile: PatientProfile | null;
  } | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const fetchProfile = async () => {
    setIsLoading(true);
    setErrorMsg(null);
    try {
      const res = await patientService.getMyProfile();
      setData(res);
    } catch (err: any) {
      setErrorMsg(err.message || "Failed to load patient profile.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (user?.accountType === "ORGANIZATION") {
      router.replace("/workspaces");
      return;
    }
    fetchProfile();
  }, [user, router]);

  if (isLoading) {
    return <LoadingState message="Retrieving your patient portal profile..." />;
  }

  if (errorMsg) {
    return <ErrorState message={errorMsg} onRetry={fetchProfile} />;
  }

  const profile = data?.patientProfile;
  const hospitals = profile?.hospitalPatients || [];
  const enrollments = profile?.enrollments || [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#e2e8f0] pb-4">
        <div>
          <h1 className="font-display text-xl sm:text-2xl font-bold text-on-surface">
            Welcome, {data?.user?.firstName} {data?.user?.lastName}
          </h1>
          <p className="text-xs text-on-surface-variant font-data mt-1">
            Personal Health Portal &bull; Medical Records & HMO Insurance Coverage
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <Link href="/patient/appointments/new">
            <Button variant="primary" size="sm" className="gap-1.5">
              <Plus className="w-4 h-4" />
              <span>Book Appointment</span>
            </Button>
          </Link>
          <Link href="/patient/prescriptions">
            <Button variant="secondary" size="sm" className="gap-1.5">
              <Pill className="w-4 h-4" />
              <span>Prescriptions</span>
            </Button>
          </Link>
        </div>
      </div>

      {/* Patient Safety Banner (Informed by Variation 3) */}
      <PatientSafetyBanner
        fullName={`${data?.user?.firstName} ${data?.user?.lastName}`}
        mrn={hospitals[0]?.hospitalNumber || "UNLINKED"}
        hmoName={enrollments[0]?.plan?.hmo?.name || "Self-Pay"}
        hmoNumber={enrollments[0]?.hmoNumber}
        hmoStatus={enrollments[0]?.status || "PENDING"}
        allergies={[]}
      />

      {/* Governance & Quality Strip (Informed by Variation 15) */}
      <GovernanceBadge
        score={98.8}
        standardName="Federal Ministry of Health & NHIA Data Privacy Standards"
        isStewardshipCompliant={true}
      />

      {/* 2-Column Grid: Hospital Registrations & HMO Coverages */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Hospital Registrations */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-bold uppercase tracking-wider text-on-surface-variant font-data flex items-center gap-1.5">
              <Hospital className="w-4 h-4 text-primary" />
              <span>Hospital Registrations ({hospitals.length})</span>
            </h2>
          </div>

          {hospitals.length === 0 ? (
            <EmptyState
              title="No Registered Hospitals"
              description="You are not yet registered at any CareVia network hospital. When you visit or are onboarded by a hospital staff, your record will appear here."
              icon={<Hospital className="w-6 h-6 text-on-surface-variant" />}
            />
          ) : (
            <div className="space-y-3">
              {hospitals.map((hp, idx) => (
                <div
                  key={idx}
                  className="p-4 rounded-lg border border-[#e2e8f0] bg-surface-lowest shadow-sm flex items-start justify-between"
                >
                  <div className="space-y-1">
                    <h3 className="font-display text-sm font-bold text-on-surface">
                      {hp.hospital.name}
                    </h3>
                    <div className="text-xs text-on-surface-variant font-data">
                      Hospital Number:{" "}
                      <strong className="font-mono text-primary font-bold">
                        {hp.hospitalNumber}
                      </strong>
                    </div>
                    {hp.hospital.city && (
                      <p className="text-[11px] text-on-surface-variant">
                        {hp.hospital.address}, {hp.hospital.city}, {hp.hospital.state}
                      </p>
                    )}
                  </div>
                  <Badge variant="enrolled">Active Record</Badge>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* HMO Health Coverage */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-bold uppercase tracking-wider text-on-surface-variant font-data flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-secondary" />
              <span>HMO Health Insurance Coverage ({enrollments.length})</span>
            </h2>
          </div>

          {enrollments.length === 0 ? (
            <EmptyState
              title="No Active HMO Enrollments"
              description="You do not currently have an active HMO policy attached. When your employer or HMO registers your enrollment, your card will appear here."
              icon={<ShieldCheck className="w-6 h-6 text-on-surface-variant" />}
            />
          ) : (
            <div className="space-y-3">
              {enrollments.map((en, idx) => (
                <div
                  key={idx}
                  className="p-4 rounded-lg border border-secondary/20 bg-gradient-to-r from-surface-lowest to-surface-low shadow-sm space-y-3"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-secondary font-data">
                        {en.plan?.hmo?.name}
                      </span>
                      <h3 className="font-display text-base font-bold text-on-surface">
                        {en.plan?.name}
                      </h3>
                    </div>
                    <Badge variant="enrolled">{en.status}</Badge>
                  </div>

                  <div className="p-3 rounded bg-surface-lowest border border-[#cbd5e1] font-mono text-xs flex justify-between items-center">
                    <div>
                      <span className="text-[10px] text-on-surface-variant uppercase font-data block">
                        HMO Member ID
                      </span>
                      <strong className="text-primary font-bold text-sm">
                        {en.hmoNumber}
                      </strong>
                    </div>
                    {en.employerHmo?.employer && (
                      <div className="text-right">
                        <span className="text-[10px] text-on-surface-variant uppercase font-data block">
                          Corporate Sponsor
                        </span>
                        <strong className="text-on-surface text-xs">
                          {en.employerHmo.employer.name}
                        </strong>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
