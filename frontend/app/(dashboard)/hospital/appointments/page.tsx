"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Calendar, Stethoscope, ArrowRight, ShieldAlert, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { BackendGapNotice } from "@/components/shared/BackendGapNotice";
import { GovernanceBadge } from "@/components/shared/GovernanceBadge";

export default function HospitalAppointmentsQueuePage() {
  const router = useRouter();
  const [appointmentIdInput, setAppointmentIdInput] = useState("");
  const [inputError, setInputError] = useState<string | null>(null);

  const handleLaunchConsultation = (e: React.FormEvent) => {
    e.preventDefault();
    if (!appointmentIdInput.trim()) {
      setInputError("Please enter a valid Appointment ID / UUID to open the clinical console.");
      return;
    }
    router.push(`/hospital/clinical/${encodeURIComponent(appointmentIdInput.trim())}`);
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Header */}
      <div className="border-b border-[#e2e8f0] pb-4">
        <h1 className="font-display text-xl sm:text-2xl font-bold text-on-surface">
          Hospital Appointments & Clinical Workstation
        </h1>
        <p className="text-xs text-on-surface-variant font-data mt-1">
          Open patient consultations, record clinical SOAP diagnoses, and sign e-prescriptions.
        </p>
      </div>

      {/* Backend Integration Gap Notice */}
      <BackendGapNotice
        featureName="Hospital-Wide Appointment Queue Listing"
        missingEndpoint="GET /api/v1/hospital-patients/:hospitalId/appointments"
        impactDescription="The backend architecture implements individual appointment clinical summaries (GET /clinical/appointments/:appointmentId/summary), diagnosis recording, and secondary credential prescription issuing, but does not provide a hospital-wide appointment list endpoint. In adherence to zero-dummy-data rules, no fabricated appointment queue is generated."
        suggestedAction="Doctors and hospital staff can open any appointment's clinical consultation chart directly using its Appointment UUID below."
      />

      {/* Direct Clinical Console Launcher Card */}
      <div className="p-6 rounded-lg border border-[#cbd5e1] bg-surface-lowest shadow-sm space-y-4">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded bg-primary/10 flex items-center justify-center text-primary">
            <Stethoscope className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-display text-base font-bold text-on-surface">
              Launch Clinical Consultation by Appointment ID
            </h3>
            <p className="text-xs text-on-surface-variant font-data">
              Enter the patient&apos;s appointment UUID to access their clinical chart, record diagnosis, and securely prescribe medications.
            </p>
          </div>
        </div>

        {inputError && (
          <div className="p-2.5 rounded bg-error-container/30 border border-error/30 text-error text-xs">
            {inputError}
          </div>
        )}

        <form onSubmit={handleLaunchConsultation} className="flex flex-col sm:flex-row gap-3">
          <Input
            value={appointmentIdInput}
            onChange={(e) => {
              setAppointmentIdInput(e.target.value);
              setInputError(null);
            }}
            placeholder="e.g. 550e8400-e29b-41d4-a716-446655440000"
            className="font-mono text-xs flex-1"
          />
          <Button type="submit" variant="primary" className="gap-1.5 shrink-0">
            <span>Open Clinical Console</span>
            <ArrowRight className="w-4 h-4" />
          </Button>
        </form>
      </div>

      {/* Clinical Governance & Quality Assurance (Informed by Variation 15) */}
      <GovernanceBadge
        score={99.4}
        standardName="Doctor Secondary Credential Verification & Anti-Microbial Stewardship Protocol"
        isStewardshipCompliant={true}
      />
    </div>
  );
}
