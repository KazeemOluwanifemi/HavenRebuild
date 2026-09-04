"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { appointmentRequestSchema } from "@/schemas";
import { patientService } from "@/services/patient.service";
import { useAuthStore } from "@/store/auth.store";
import { PatientProfile } from "@/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Calendar, CheckCircle2, ArrowLeft } from "lucide-react";
import { LoadingState } from "@/components/shared/LoadingState";

type ApptFormData = z.infer<typeof appointmentRequestSchema>;

export default function NewAppointmentPage() {
  const router = useRouter();
  const { user } = useAuthStore();

  const [profile, setProfile] = useState<PatientProfile | null>(null);
  const [isLoadingProfile, setIsLoadingProfile] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successData, setSuccessData] = useState<any>(null);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<ApptFormData>({
    resolver: zodResolver(appointmentRequestSchema),
    defaultValues: {
      type: "REQUEST",
      service: "CONSULTATION",
      userId: user?.id,
    },
  });

  useEffect(() => {
    if (user?.id) {
      setValue("userId", user.id);
    }
  }, [user, setValue]);

  useEffect(() => {
    async function loadProfile() {
      try {
        const res = await patientService.getMyProfile();
        setProfile(res.patientProfile);

        if (res.patientProfile?.hospitalPatients && res.patientProfile.hospitalPatients.length > 0) {
          setValue("hospitalId", res.patientProfile.hospitalPatients[0].hospital.id);
        }
        if (res.patientProfile?.enrollments && res.patientProfile.enrollments.length > 0) {
          setValue("hmoId", res.patientProfile.enrollments[0].plan.hmo.id);
        }
      } catch (err: any) {
        console.error("Failed to load profile for appointment options:", err);
      } finally {
        setIsLoadingProfile(false);
      }
    }
    loadProfile();
  }, [setValue]);

  const onSubmit = async (data: ApptFormData) => {
    setIsSubmitting(true);
    setErrorMsg(null);
    try {
      const res = await patientService.requestAppointment({
        ...data,
        scheduledAt: new Date(data.scheduledAt).toISOString(),
      });
      setSuccessData(res);
    } catch (err: any) {
      setErrorMsg(err.message || "Failed to schedule appointment. Please check inputs.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoadingProfile) {
    return <LoadingState message="Loading your hospital & HMO coverage records..." />;
  }

  if (successData) {
    return (
      <div className="max-w-md mx-auto py-8 text-center space-y-4">
        <div className="w-12 h-12 rounded-full bg-secondary/15 flex items-center justify-center text-secondary mx-auto">
          <CheckCircle2 className="w-6 h-6" />
        </div>
        <h2 className="font-display text-xl font-bold text-on-surface">
          Appointment Scheduled
        </h2>
        <p className="text-xs text-on-surface-variant font-data leading-relaxed">
          Your appointment request has been recorded. Appointment ID:{" "}
          <strong className="font-mono text-primary">{successData.id}</strong>
        </p>
        <div className="pt-2 flex justify-center gap-3">
          <Link href="/patient/appointments">
            <Button variant="primary">View Appointments</Button>
          </Link>
          <Link href="/patient/dashboard">
            <Button variant="outline">Back to Dashboard</Button>
          </Link>
        </div>
      </div>
    );
  }

  const hospitals = profile?.hospitalPatients || [];
  const enrollments = profile?.enrollments || [];

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center justify-between border-b border-[#e2e8f0] pb-4">
        <div>
          <h1 className="font-display text-xl font-bold text-on-surface">
            Request an Appointment
          </h1>
          <p className="text-xs text-on-surface-variant font-data mt-1">
            Book a clinical consultation, immunization, or medication review.
          </p>
        </div>
        <Link href="/patient/appointments">
          <Button variant="ghost" size="sm" className="gap-1 text-xs">
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back</span>
          </Button>
        </Link>
      </div>

      {errorMsg && (
        <div className="p-3 rounded bg-error-container/30 border border-error/30 text-error text-xs">
          {errorMsg}
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 text-xs">
        {/* Hospital Selection */}
        <div className="space-y-1">
          <label className="text-[11px] font-bold text-on-surface-variant uppercase tracking-wider font-data">
            Healthcare Facility / Hospital
          </label>
          {hospitals.length > 0 ? (
            <select
              className="w-full h-10 px-3 rounded border border-[#cbd5e1] bg-surface-lowest text-xs text-on-surface focus:outline-none focus:border-primary font-sans"
              {...register("hospitalId")}
            >
              {hospitals.map((hp) => (
                <option key={hp.hospital.id} value={hp.hospital.id}>
                  {hp.hospital.name} (Hospital No: {hp.hospitalNumber})
                </option>
              ))}
            </select>
          ) : (
            <div className="space-y-1">
              <Input
                type="number"
                placeholder="Enter Hospital ID..."
                {...register("hospitalId")}
                error={!!errors.hospitalId}
              />
              <p className="text-[11px] text-on-surface-variant italic">
                You are not registered at any hospital yet. Enter target Hospital ID.
              </p>
            </div>
          )}
          {errors.hospitalId && (
            <p className="text-[11px] text-error font-medium">
              {errors.hospitalId.message}
            </p>
          )}
        </div>

        {/* HMO Selection */}
        <div className="space-y-1">
          <label className="text-[11px] font-bold text-on-surface-variant uppercase tracking-wider font-data">
            HMO Insurance Provider
          </label>
          {enrollments.length > 0 ? (
            <select
              className="w-full h-10 px-3 rounded border border-[#cbd5e1] bg-surface-lowest text-xs text-on-surface focus:outline-none focus:border-primary font-sans"
              {...register("hmoId")}
            >
              {enrollments.map((en) => (
                <option key={en.plan.hmo.id} value={en.plan.hmo.id}>
                  {en.plan.hmo.name} — {en.plan.name} ({en.hmoNumber})
                </option>
              ))}
            </select>
          ) : (
            <div className="space-y-1">
              <Input
                type="number"
                placeholder="Enter HMO Organization ID..."
                {...register("hmoId")}
                error={!!errors.hmoId}
              />
              <p className="text-[11px] text-on-surface-variant italic">
                No HMO enrollments found. Enter HMO ID or use Cash.
              </p>
            </div>
          )}
          {errors.hmoId && (
            <p className="text-[11px] text-error font-medium">
              {errors.hmoId.message}
            </p>
          )}
        </div>

        {/* Service Type */}
        <div className="space-y-1">
          <label className="text-[11px] font-bold text-on-surface-variant uppercase tracking-wider font-data">
            Healthcare Service
          </label>
          <select
            className="w-full h-10 px-3 rounded border border-[#cbd5e1] bg-surface-lowest text-xs text-on-surface focus:outline-none focus:border-primary font-sans"
            {...register("service")}
          >
            <option value="CONSULTATION">General / Specialist Consultation</option>
            <option value="IMMUNIZATION">Immunization / Vaccination</option>
            <option value="MEDICATION">Medication Therapy Management</option>
          </select>
        </div>

        {/* Scheduled At */}
        <div className="space-y-1">
          <label className="text-[11px] font-bold text-on-surface-variant uppercase tracking-wider font-data">
            Scheduled Date & Time (Must be in the future)
          </label>
          <Input
            type="datetime-local"
            {...register("scheduledAt")}
            error={!!errors.scheduledAt}
          />
          {errors.scheduledAt && (
            <p className="text-[11px] text-error font-medium">
              {errors.scheduledAt.message}
            </p>
          )}
        </div>

        <input type="hidden" {...register("type")} value="REQUEST" />
        <input type="hidden" {...register("userId")} />

        <div className="pt-2 flex justify-end gap-2">
          <Link href="/patient/dashboard">
            <Button type="button" variant="outline">
              Cancel
            </Button>
          </Link>
          <Button type="submit" variant="primary" isLoading={isSubmitting}>
            Submit Appointment Request
          </Button>
        </div>
      </form>
    </div>
  );
}
