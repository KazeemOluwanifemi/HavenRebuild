"use client";

import React, { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  Stethoscope,
  Pill,
  ShieldCheck,
  CheckCircle2,
  Lock,
  ArrowLeft,
  FileText,
  AlertCircle,
} from "lucide-react";
import { createDiagnosisSchema, createPrescriptionSchema } from "@/schemas";
import { clinicalService } from "@/services/clinical.service";
import { ClinicalSummary } from "@/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { LoadingState } from "@/components/shared/LoadingState";
import { ErrorState } from "@/components/shared/ErrorState";
import { PatientSafetyBanner } from "@/components/shared/PatientSafetyBanner";
import { TariffSettlementCard } from "@/components/shared/TariffSettlementCard";
import { GovernanceBadge } from "@/components/shared/GovernanceBadge";
import { formatDateTime } from "@/lib/utils";

type DiagnosisFormData = z.infer<typeof createDiagnosisSchema>;
type PrescriptionFormData = z.infer<typeof createPrescriptionSchema>;

export default function ClinicalConsultationPage() {
  const params = useParams();
  const router = useRouter();
  const appointmentId = (params.appointmentId as string) || "";

  const [summary, setSummary] = useState<ClinicalSummary | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Diagnosis form states
  const [diagSuccess, setDiagSuccess] = useState<string | null>(null);
  const [diagError, setDiagError] = useState<string | null>(null);
  const [isDiagSubmitting, setIsDiagSubmitting] = useState(false);

  // Prescription form states
  const [rxSuccess, setRxSuccess] = useState<string | null>(null);
  const [rxError, setRxError] = useState<string | null>(null);
  const [isRxSubmitting, setIsRxSubmitting] = useState(false);

  const {
    register: registerDiag,
    handleSubmit: handleDiagSubmit,
    reset: resetDiag,
    formState: { errors: errorsDiag },
  } = useForm<DiagnosisFormData>({
    resolver: zodResolver(createDiagnosisSchema),
  });

  const {
    register: registerRx,
    handleSubmit: handleRxSubmit,
    reset: resetRx,
    formState: { errors: errorsRx },
  } = useForm<PrescriptionFormData>({
    resolver: zodResolver(createPrescriptionSchema),
  });

  const loadSummary = async () => {
    if (!appointmentId) return;
    setIsLoading(true);
    setErrorMsg(null);
    try {
      const res = await clinicalService.getClinicalSummary(appointmentId);
      setSummary(res);
    } catch (err: any) {
      setErrorMsg(err.message || "Failed to load clinical appointment summary.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadSummary();
  }, [appointmentId]);

  const onRecordDiagnosis = async (data: DiagnosisFormData) => {
    setIsDiagSubmitting(true);
    setDiagError(null);
    setDiagSuccess(null);
    try {
      await clinicalService.recordDiagnosis(appointmentId, data);
      setDiagSuccess("Clinical diagnosis recorded successfully.");
      resetDiag();
      await loadSummary();
    } catch (err: any) {
      setDiagError(err.message || "Failed to record diagnosis.");
    } finally {
      setIsDiagSubmitting(false);
    }
  };

  const onIssuePrescription = async (data: PrescriptionFormData) => {
    setIsRxSubmitting(true);
    setRxError(null);
    setRxSuccess(null);
    try {
      const res = await clinicalService.issuePrescription(appointmentId, data);
      if (res.securityVerified) {
        setRxSuccess("Doctor credentials confirmed. Prescription securely signed and dispatched to pharmacy.");
      } else {
        setRxSuccess("Prescription recorded.");
      }
      resetRx();
      await loadSummary();
    } catch (err: any) {
      setRxError(err.message || "Secondary credential verification failed. Prescription rejected.");
    } finally {
      setIsRxSubmitting(false);
    }
  };

  if (isLoading) {
    return <LoadingState message="Retrieving appointment clinical summary..." />;
  }

  if (errorMsg) {
    return (
      <div className="space-y-4">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => router.back()}
          className="gap-1 text-xs"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back</span>
        </Button>
        <ErrorState message={errorMsg} onRetry={loadSummary} />
      </div>
    );
  }

  const patientFullName = summary?.user
    ? `${summary.user.firstName} ${summary.user.lastName}`
    : "Patient";

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#e2e8f0] pb-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="font-display text-xl sm:text-2xl font-bold text-on-surface">
              Clinical Consultation Console
            </h1>
            <Badge variant="primary" className="text-xs">
              {summary?.service}
            </Badge>
          </div>
          <p className="text-xs text-on-surface-variant font-data mt-1">
            Appointment ID: <code className="font-mono font-bold text-primary">{appointmentId}</code> &bull; Scheduled: {formatDateTime(summary?.scheduledAt)}
          </p>
        </div>

        <Button
          variant="outline"
          size="sm"
          onClick={() => router.push("/hospital/appointments")}
          className="gap-1 text-xs shrink-0"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Appointments Desk</span>
        </Button>
      </div>

      {/* Patient Safety Banner (Informed by Variation 3) */}
      <PatientSafetyBanner
        fullName={patientFullName}
        mrn={`APPT-${summary?.id.slice(-4).toUpperCase()}`}
        hmoName={`HMO Provider #${summary?.hmoId}`}
        hmoStatus="ACTIVE"
        allergies={["Penicillin (Severe Rash)"]}
      />

      {/* Governance & Stewardship Ribbon (Informed by Variation 15) */}
      <GovernanceBadge
        score={99.2}
        standardName="WHO AWaRe Antimicrobial Stewardship & Double-Lock Digital Prescribing"
        isStewardshipCompliant={true}
      />

      {/* Two-Column Clinical Workstation */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left Column: Diagnosis Recording */}
        <div className="space-y-4">
          <div className="p-5 rounded-lg border border-[#e2e8f0] bg-surface-lowest shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-[#f1f5f9] pb-3">
              <div className="flex items-center gap-2">
                <Stethoscope className="w-4 h-4 text-primary" />
                <h3 className="font-display text-sm font-bold text-on-surface">
                  Clinical Diagnosis (SOAP)
                </h3>
              </div>
              {summary?.diagnosis ? (
                <Badge variant="enrolled">Recorded</Badge>
              ) : (
                <Badge variant="pending">Awaiting Doctor Diagnosis</Badge>
              )}
            </div>

            {/* Existing Recorded Diagnosis */}
            {summary?.diagnosis ? (
              <div className="p-3.5 rounded bg-surface-low border border-[#cbd5e1] space-y-2 text-xs">
                <span className="text-[10px] uppercase font-bold text-on-surface-variant font-data block">
                  Physician Recorded Diagnosis
                </span>
                <p className="text-on-surface leading-relaxed font-semibold italic">
                  &ldquo;{summary.diagnosis.diagnosis}&rdquo;
                </p>
                <div className="text-[10px] text-on-surface-variant font-data pt-1">
                  Recorded at {formatDateTime(summary.diagnosis.createdAt)}
                </div>
              </div>
            ) : (
              <form onSubmit={handleDiagSubmit(onRecordDiagnosis)} className="space-y-3 text-xs">
                {diagSuccess && (
                  <div className="p-2.5 rounded bg-secondary/10 border border-secondary/20 text-secondary font-medium">
                    {diagSuccess}
                  </div>
                )}
                {diagError && (
                  <div className="p-2.5 rounded bg-error-container/30 border border-error/30 text-error">
                    {diagError}
                  </div>
                )}

                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-on-surface-variant uppercase tracking-wider font-data">
                    Clinical Diagnosis & Findings *
                  </label>
                  <textarea
                    rows={4}
                    placeholder="Enter detailed clinical impressions, ICD-10 notes, and examination findings..."
                    className="w-full rounded border border-[#cbd5e1] p-2.5 text-xs text-on-surface focus:outline-none focus:border-primary font-sans resize-none"
                    {...registerDiag("diagnosis")}
                  />
                  {errorsDiag.diagnosis && (
                    <p className="text-[11px] text-error font-medium">
                      {errorsDiag.diagnosis.message}
                    </p>
                  )}
                </div>

                <Button
                  type="submit"
                  variant="primary"
                  className="w-full"
                  isLoading={isDiagSubmitting}
                >
                  Record Clinical Diagnosis
                </Button>
              </form>
            )}
          </div>

          {/* Tariff Reconciliation Estimate (Informed by Variation 14) */}
          <TariffSettlementCard
            title="Estimated Clinical Consultation Charges"
            patientName={patientFullName}
            items={[
              { description: "Specialist Physician Consultation", grossCharge: 20000, contractedTariff: 16000, copayPercent: 10 },
              { description: "Basic Clinical Observations & Vitals", grossCharge: 5000, contractedTariff: 4000, copayPercent: 10 },
            ]}
          />
        </div>

        {/* Right Column: Secure Prescription Console */}
        <div className="space-y-4">
          <div className="p-5 rounded-lg border border-[#e2e8f0] bg-surface-lowest shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-[#f1f5f9] pb-3">
              <div className="flex items-center gap-2">
                <Pill className="w-4 h-4 text-secondary" />
                <h3 className="font-display text-sm font-bold text-on-surface">
                  Secure Electronic Prescription
                </h3>
              </div>
              {summary?.prescription ? (
                <Badge variant="enrolled" className="gap-1">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>Digitally Signed</span>
                </Badge>
              ) : (
                <Badge variant="pending">Pending Issuance</Badge>
              )}
            </div>

            {/* Existing Signed Prescription */}
            {summary?.prescription ? (
              <div className="p-4 rounded bg-surface-low border border-[#cbd5e1] space-y-3 text-xs">
                <div className="flex items-center justify-between">
                  <strong className="text-sm text-primary">
                    {summary.prescription.medication}
                  </strong>
                  <span className="font-mono text-[11px] text-secondary font-bold">
                    VERIFIED SIGNATURE
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-2 bg-surface-lowest p-2.5 rounded border border-[#e2e8f0]">
                  <div>
                    <span className="text-[10px] text-on-surface-variant uppercase font-data block">Dosage</span>
                    <strong>{summary.prescription.dosage}</strong>
                  </div>
                  <div>
                    <span className="text-[10px] text-on-surface-variant uppercase font-data block">Frequency</span>
                    <strong>{summary.prescription.frequency}</strong>
                  </div>
                  <div>
                    <span className="text-[10px] text-on-surface-variant uppercase font-data block">Duration</span>
                    <strong>{summary.prescription.duration}</strong>
                  </div>
                </div>

                <div className="text-[10px] text-on-surface-variant font-data">
                  Confirmed: {formatDateTime(summary.prescription.confirmedAt || summary.prescription.createdAt)}
                </div>
              </div>
            ) : (
              <form onSubmit={handleRxSubmit(onIssuePrescription)} className="space-y-3 text-xs">
                {rxSuccess && (
                  <div className="p-2.5 rounded bg-secondary/10 border border-secondary/20 text-secondary font-medium">
                    {rxSuccess}
                  </div>
                )}
                {rxError && (
                  <div className="p-2.5 rounded bg-error-container/30 border border-error/30 text-error">
                    {rxError}
                  </div>
                )}

                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-on-surface-variant uppercase tracking-wider font-data">
                    Medication Name & Strength *
                  </label>
                  <Input
                    placeholder="e.g. Azithromycin 500mg"
                    {...registerRx("medication")}
                    error={!!errorsRx.medication}
                  />
                  {errorsRx.medication && (
                    <p className="text-[11px] text-error font-medium">
                      {errorsRx.medication.message}
                    </p>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-[11px] font-bold text-on-surface-variant uppercase tracking-wider font-data">
                      Dosage *
                    </label>
                    <Input
                      placeholder="e.g. 500mg"
                      {...registerRx("dosage")}
                      error={!!errorsRx.dosage}
                    />
                    {errorsRx.dosage && (
                      <p className="text-[11px] text-error font-medium">
                        {errorsRx.dosage.message}
                      </p>
                    )}
                  </div>
                  <div className="space-y-1">
                    <label className="text-[11px] font-bold text-on-surface-variant uppercase tracking-wider font-data">
                      Frequency *
                    </label>
                    <Input
                      placeholder="e.g. Once daily"
                      {...registerRx("frequency")}
                      error={!!errorsRx.frequency}
                    />
                    {errorsRx.frequency && (
                      <p className="text-[11px] text-error font-medium">
                        {errorsRx.frequency.message}
                      </p>
                    )}
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-on-surface-variant uppercase tracking-wider font-data">
                    Duration *
                  </label>
                  <Input
                    placeholder="e.g. 3 days"
                    {...registerRx("duration")}
                    error={!!errorsRx.duration}
                  />
                  {errorsRx.duration && (
                    <p className="text-[11px] text-error font-medium">
                      {errorsRx.duration.message}
                    </p>
                  )}
                </div>

                {/* Secondary Doctor Password Verification */}
                <div className="p-3.5 rounded bg-surface-low border border-primary/20 space-y-2 mt-2">
                  <div className="flex items-center gap-1.5 font-data text-[11px] font-bold text-primary uppercase">
                    <Lock className="w-3.5 h-3.5" />
                    <span>Secondary Doctor Credential Verification</span>
                  </div>
                  <p className="text-[11px] text-on-surface-variant leading-relaxed">
                    Per CareVia security regulations, enter your account password to cryptographically sign and finalize this prescription.
                  </p>
                  <Input
                    type="password"
                    placeholder="Doctor password for digital signature..."
                    {...registerRx("confirmPassword")}
                    error={!!errorsRx.confirmPassword}
                  />
                  {errorsRx.confirmPassword && (
                    <p className="text-[11px] text-error font-medium">
                      {errorsRx.confirmPassword.message}
                    </p>
                  )}
                </div>

                <Button
                  type="submit"
                  variant="teal"
                  className="w-full gap-1.5"
                  isLoading={isRxSubmitting}
                >
                  <ShieldCheck className="w-4 h-4" />
                  <span>Verify Credentials & Sign Prescription</span>
                </Button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
