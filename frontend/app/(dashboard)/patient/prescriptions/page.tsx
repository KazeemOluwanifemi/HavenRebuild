"use client";

import React, { useState, useEffect } from "react";
import { Pill, ShieldCheck, Calendar, Activity, AlertCircle } from "lucide-react";
import { patientService } from "@/services/patient.service";
import { PatientPrescriptionItem, PatientProfile, User } from "@/types";
import { Badge } from "@/components/ui/badge";
import { LoadingState } from "@/components/shared/LoadingState";
import { ErrorState } from "@/components/shared/ErrorState";
import { EmptyState } from "@/components/shared/EmptyState";
import { PatientSafetyBanner } from "@/components/shared/PatientSafetyBanner";
import { formatDateTime } from "@/lib/utils";

export default function PatientPrescriptionsPage() {
  const [prescriptions, setPrescriptions] = useState<PatientPrescriptionItem[]>([]);
  const [profileData, setProfileData] = useState<{
    user: User;
    patientProfile: PatientProfile | null;
  } | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const loadData = async () => {
    setIsLoading(true);
    setErrorMsg(null);
    try {
      const [rxList, prof] = await Promise.all([
        patientService.getMyPrescriptions(),
        patientService.getMyProfile(),
      ]);
      setPrescriptions(rxList);
      setProfileData(prof);
    } catch (err: any) {
      setErrorMsg(err.message || "Failed to load prescription history.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  if (isLoading) {
    return <LoadingState message="Loading your signed prescriptions..." />;
  }

  if (errorMsg) {
    return <ErrorState message={errorMsg} onRetry={loadData} />;
  }

  const hp = profileData?.patientProfile?.hospitalPatients?.[0];
  const en = profileData?.patientProfile?.enrollments?.[0];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="border-b border-[#e2e8f0] pb-4">
        <h1 className="font-display text-xl sm:text-2xl font-bold text-on-surface">
          My Prescriptions History
        </h1>
        <p className="text-xs text-on-surface-variant font-data mt-1">
          Review medications securely authorized and signed by your attending doctors.
        </p>
      </div>

      {/* Patient Safety Banner (Informed by Variation 3) */}
      <PatientSafetyBanner
        fullName={`${profileData?.user?.firstName || "Patient"} ${profileData?.user?.lastName || ""}`}
        mrn={hp?.hospitalNumber || "UNLINKED"}
        hmoName={en?.plan?.hmo?.name || "Self-Pay"}
        hmoNumber={en?.hmoNumber}
        hmoStatus={en?.status || "ACTIVE"}
        allergies={[]}
      />

      {prescriptions.length === 0 ? (
        <EmptyState
          title="No Prescriptions Issued"
          description="You currently have no electronic prescriptions recorded on your account. When a doctor issues a prescription following a clinical consultation, it will appear here."
          icon={<Pill className="w-6 h-6 text-on-surface-variant" />}
        />
      ) : (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-on-surface-variant font-data">
              Total Prescriptions Recorded: {prescriptions.length}
            </span>
          </div>

          <div className="grid grid-cols-1 gap-4">
            {prescriptions.map((item, idx) => (
              <div
                key={idx}
                className="p-5 rounded-lg border border-[#e2e8f0] bg-surface-lowest shadow-sm space-y-4 hover:border-primary/40 transition-all"
              >
                {/* Prescription Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#f1f5f9] pb-3">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded bg-primary/10 flex items-center justify-center text-primary">
                      <Pill className="w-4 h-4" />
                    </div>
                    <div>
                      <h3 className="font-display text-base font-bold text-on-surface">
                        {item.prescription.medication}
                      </h3>
                      <div className="text-xs text-on-surface-variant font-data">
                        Appointment ID: <code className="font-mono text-primary font-bold">{item.appointmentId}</code>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    {item.prescription.securityVerified ? (
                      <Badge variant="enrolled" className="gap-1">
                        <ShieldCheck className="w-3.5 h-3.5" />
                        <span>Doctor Cryptographically Signed</span>
                      </Badge>
                    ) : (
                      <Badge variant="pending">Pending Verification</Badge>
                    )}
                  </div>
                </div>

                {/* Dosage Grid */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-surface-low p-3.5 rounded">
                  <div>
                    <span className="text-[10px] uppercase font-bold text-on-surface-variant font-data block">
                      Dosage
                    </span>
                    <strong className="text-xs text-on-surface">
                      {item.prescription.dosage}
                    </strong>
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-bold text-on-surface-variant font-data block">
                      Frequency
                    </span>
                    <strong className="text-xs text-on-surface">
                      {item.prescription.frequency}
                    </strong>
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-bold text-on-surface-variant font-data block">
                      Duration
                    </span>
                    <strong className="text-xs text-on-surface">
                      {item.prescription.duration}
                    </strong>
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-bold text-on-surface-variant font-data block">
                      Signed At
                    </span>
                    <strong className="text-xs text-on-surface font-data">
                      {formatDateTime(item.prescription.confirmedAt || item.prescription.createdAt)}
                    </strong>
                  </div>
                </div>

                {/* Diagnosis section */}
                {item.diagnosis && (
                  <div className="text-xs space-y-1">
                    <span className="text-[10px] uppercase font-bold text-on-surface-variant font-data block">
                      Associated Clinical Diagnosis
                    </span>
                    <p className="text-on-surface bg-surface-lowest p-2.5 rounded border border-[#e2e8f0] italic leading-relaxed">
                      &ldquo;{item.diagnosis}&rdquo;
                    </p>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
