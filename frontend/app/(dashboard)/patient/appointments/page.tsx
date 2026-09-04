"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Calendar, Plus, Clock, Pill, RefreshCw, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { BackendGapNotice } from "@/components/shared/BackendGapNotice";
import { Dialog } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { patientService } from "@/services/patient.service";
import { useAuthStore } from "@/store/auth.store";

export default function PatientAppointmentsPage() {
  const { user } = useAuthStore();
  const [isCancelModalOpen, setIsCancelModalOpen] = useState(false);
  const [isRescheduleModalOpen, setIsRescheduleModalOpen] = useState(false);

  const [hospitalId, setHospitalId] = useState("");
  const [hmoId, setHmoId] = useState("");
  const [scheduledAt, setScheduledAt] = useState("");
  const [service, setService] = useState<"CONSULTATION" | "IMMUNIZATION" | "MEDICATION">("CONSULTATION");

  const [actionSuccess, setActionSuccess] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleCancelSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!hospitalId || !hmoId || !scheduledAt) {
      setActionError("All fields are required to process cancellation.");
      return;
    }
    setIsSubmitting(true);
    setActionError(null);
    try {
      await patientService.cancelAppointment({
        hospitalId: parseInt(hospitalId, 10),
        hmoId: parseInt(hmoId, 10),
        scheduledAt: new Date(scheduledAt).toISOString(),
        type: "CANCEL",
        service,
        userId: user?.id || 1,
      });
      setActionSuccess("Appointment cancellation logged successfully.");
      setIsCancelModalOpen(false);
    } catch (err: any) {
      setActionError(err.message || "Failed to submit cancellation.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRescheduleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!hospitalId || !hmoId || !scheduledAt) {
      setActionError("All fields are required to reschedule.");
      return;
    }
    setIsSubmitting(true);
    setActionError(null);
    try {
      await patientService.rescheduleAppointment({
        hospitalId: parseInt(hospitalId, 10),
        hmoId: parseInt(hmoId, 10),
        scheduledAt: new Date(scheduledAt).toISOString(),
        type: "RESCHEDULE",
        service,
        userId: user?.id || 1,
      });
      setActionSuccess("Appointment rescheduled successfully.");
      setIsRescheduleModalOpen(false);
    } catch (err: any) {
      setActionError(err.message || "Failed to reschedule appointment.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#e2e8f0] pb-4">
        <div>
          <h1 className="font-display text-xl sm:text-2xl font-bold text-on-surface">
            My Appointments
          </h1>
          <p className="text-xs text-on-surface-variant font-data mt-1">
            Manage your hospital bookings, reschedule, or cancel requests.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link href="/patient/appointments/new">
            <Button variant="primary" size="sm" className="gap-1.5">
              <Plus className="w-4 h-4" />
              <span>Book Appointment</span>
            </Button>
          </Link>
        </div>
      </div>

      {actionSuccess && (
        <div className="p-3 rounded bg-secondary/10 border border-secondary/30 text-secondary text-xs font-semibold">
          {actionSuccess}
        </div>
      )}

      {/* Backend Integration Gap Notice */}
      <BackendGapNotice
        featureName="Patient Appointment History Listing"
        missingEndpoint="GET /api/v1/patient/appointments"
        impactDescription="The backend architecture currently implements appointment mutation endpoints (POST /patient/request-appointment, PUT /patient/cancel-appointment, PUT /patient/reschedule-appointment), but has no endpoint to fetch the list of a patient's unfulfilled appointments. In adherence to zero-dummy-data rules, no mock appointments are fabricated."
        suggestedAction="You can submit new appointment requests, cancel/reschedule existing bookings, and view all confirmed appointments with signed medications under the Prescriptions section (GET /patient/prescriptions)."
      />

      {/* Action Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-5 rounded-lg border border-[#e2e8f0] bg-surface-lowest shadow-sm flex flex-col justify-between space-y-3">
          <div className="space-y-1">
            <div className="w-8 h-8 rounded bg-primary/10 flex items-center justify-center text-primary mb-2">
              <Plus className="w-4 h-4" />
            </div>
            <h3 className="font-display font-semibold text-sm text-on-surface">
              Schedule New Visit
            </h3>
            <p className="text-xs text-on-surface-variant">
              Request a specialist consultation, immunization, or prescription review.
            </p>
          </div>
          <Link href="/patient/appointments/new">
            <Button variant="primary" size="sm" className="w-full">
              Book Appointment
            </Button>
          </Link>
        </div>

        <div className="p-5 rounded-lg border border-[#e2e8f0] bg-surface-lowest shadow-sm flex flex-col justify-between space-y-3">
          <div className="space-y-1">
            <div className="w-8 h-8 rounded bg-secondary/10 flex items-center justify-center text-secondary mb-2">
              <RefreshCw className="w-4 h-4" />
            </div>
            <h3 className="font-display font-semibold text-sm text-on-surface">
              Reschedule Visit
            </h3>
            <p className="text-xs text-on-surface-variant">
              Submit an appointment date or time modification request to the hospital.
            </p>
          </div>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => {
              setActionError(null);
              setIsRescheduleModalOpen(true);
            }}
          >
            Reschedule
          </Button>
        </div>

        <div className="p-5 rounded-lg border border-[#e2e8f0] bg-surface-lowest shadow-sm flex flex-col justify-between space-y-3">
          <div className="space-y-1">
            <div className="w-8 h-8 rounded bg-error/10 flex items-center justify-center text-error mb-2">
              <XCircle className="w-4 h-4" />
            </div>
            <h3 className="font-display font-semibold text-sm text-on-surface">
              Cancel Appointment
            </h3>
            <p className="text-xs text-on-surface-variant">
              Notify the provider and HMO of an appointment cancellation.
            </p>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              setActionError(null);
              setIsCancelModalOpen(true);
            }}
          >
            Cancel Booking
          </Button>
        </div>
      </div>

      {/* Linked Prescriptions Callout */}
      <div className="p-5 rounded-lg border border-[#cbd5e1] bg-surface-low flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-surface-lowest border border-[#cbd5e1] flex items-center justify-center text-primary shrink-0">
            <Pill className="w-5 h-5" />
          </div>
          <div>
            <h4 className="font-display text-sm font-bold text-on-surface">
              View Past Appointments with Prescriptions
            </h4>
            <p className="text-xs text-on-surface-variant font-data">
              Review medications securely signed by doctors from completed consultations.
            </p>
          </div>
        </div>
        <Link href="/patient/prescriptions" className="shrink-0">
          <Button variant="teal" size="sm">
            View Prescriptions History
          </Button>
        </Link>
      </div>

      {/* Cancel Modal */}
      <Dialog
        isOpen={isCancelModalOpen}
        onClose={() => setIsCancelModalOpen(false)}
        title="Cancel Appointment"
        description="Transmit cancellation request to provider and HMO."
      >
        {actionError && (
          <div className="p-2.5 rounded bg-error-container/30 border border-error/30 text-error text-xs mb-3">
            {actionError}
          </div>
        )}
        <form onSubmit={handleCancelSubmit} className="space-y-3 text-xs">
          <div className="space-y-1">
            <label className="text-[11px] font-bold text-on-surface-variant uppercase tracking-wider font-data">
              Hospital ID
            </label>
            <Input
              type="number"
              placeholder="e.g. 1"
              value={hospitalId}
              onChange={(e) => setHospitalId(e.target.value)}
            />
          </div>
          <div className="space-y-1">
            <label className="text-[11px] font-bold text-on-surface-variant uppercase tracking-wider font-data">
              HMO ID
            </label>
            <Input
              type="number"
              placeholder="e.g. 2"
              value={hmoId}
              onChange={(e) => setHmoId(e.target.value)}
            />
          </div>
          <div className="space-y-1">
            <label className="text-[11px] font-bold text-on-surface-variant uppercase tracking-wider font-data">
              Original Scheduled Time
            </label>
            <Input
              type="datetime-local"
              value={scheduledAt}
              onChange={(e) => setScheduledAt(e.target.value)}
            />
          </div>
          <div className="pt-2 flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setIsCancelModalOpen(false)}
            >
              Close
            </Button>
            <Button type="submit" variant="danger" isLoading={isSubmitting}>
              Confirm Cancellation
            </Button>
          </div>
        </form>
      </Dialog>

      {/* Reschedule Modal */}
      <Dialog
        isOpen={isRescheduleModalOpen}
        onClose={() => setIsRescheduleModalOpen(false)}
        title="Reschedule Appointment"
        description="Propose a revised appointment slot."
      >
        {actionError && (
          <div className="p-2.5 rounded bg-error-container/30 border border-error/30 text-error text-xs mb-3">
            {actionError}
          </div>
        )}
        <form onSubmit={handleRescheduleSubmit} className="space-y-3 text-xs">
          <div className="space-y-1">
            <label className="text-[11px] font-bold text-on-surface-variant uppercase tracking-wider font-data">
              Hospital ID
            </label>
            <Input
              type="number"
              placeholder="e.g. 1"
              value={hospitalId}
              onChange={(e) => setHospitalId(e.target.value)}
            />
          </div>
          <div className="space-y-1">
            <label className="text-[11px] font-bold text-on-surface-variant uppercase tracking-wider font-data">
              HMO ID
            </label>
            <Input
              type="number"
              placeholder="e.g. 2"
              value={hmoId}
              onChange={(e) => setHmoId(e.target.value)}
            />
          </div>
          <div className="space-y-1">
            <label className="text-[11px] font-bold text-on-surface-variant uppercase tracking-wider font-data">
              New Date & Time
            </label>
            <Input
              type="datetime-local"
              value={scheduledAt}
              onChange={(e) => setScheduledAt(e.target.value)}
            />
          </div>
          <div className="pt-2 flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setIsRescheduleModalOpen(false)}
            >
              Close
            </Button>
            <Button type="submit" variant="primary" isLoading={isSubmitting}>
              Submit Reschedule
            </Button>
          </div>
        </form>
      </Dialog>
    </div>
  );
}
