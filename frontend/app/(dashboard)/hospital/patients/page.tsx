"use client";

import React, { useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Users, Search, UserPlus, CheckCircle2, ShieldCheck, Mail, Phone } from "lucide-react";
import { onboardPatientSchema } from "@/schemas";
import { patientService } from "@/services/patient.service";
import { useWorkspaceStore } from "@/store/workspace.store";
import { HospitalPatientItem } from "@/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Dialog } from "@/components/ui/dialog";
import { LoadingState } from "@/components/shared/LoadingState";
import { ErrorState } from "@/components/shared/ErrorState";
import { EmptyState } from "@/components/shared/EmptyState";
import { formatDate } from "@/lib/utils";

type OnboardFormData = z.infer<typeof onboardPatientSchema>;

export default function HospitalPatientsPage() {
  const searchParams = useSearchParams();
  const initialSearch = searchParams.get("search") || "";

  const { activeWorkspace } = useWorkspaceStore();
  const hospitalId = activeWorkspace?.organizationId;

  const [patients, setPatients] = useState<HospitalPatientItem[]>([]);
  const [search, setSearch] = useState(initialSearch);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [onboardSuccess, setOnboardSuccess] = useState<any>(null);
  const [onboardError, setOnboardError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<OnboardFormData>({
    resolver: zodResolver(onboardPatientSchema),
  });

  const loadPatients = async (query = search) => {
    if (!hospitalId) return;
    setIsLoading(true);
    setErrorMsg(null);
    try {
      const res = await patientService.listHospitalPatients(hospitalId, query);
      setPatients(res);
    } catch (err: any) {
      setErrorMsg(err.message || "Failed to load hospital patient registry.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadPatients();
  }, [hospitalId]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    loadPatients(search);
  };

  const onOnboardSubmit = async (data: OnboardFormData) => {
    if (!hospitalId) return;
    setIsSubmitting(true);
    setOnboardError(null);
    try {
      const res = await patientService.onboardHospitalPatient(hospitalId, data);
      setOnboardSuccess(res);
      reset();
      await loadPatients("");
    } catch (err: any) {
      setOnboardError(err.message || "Failed to onboard patient.");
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
            Hospital Patient Registry
          </h1>
          <p className="text-xs text-on-surface-variant font-data mt-1">
            Registered patients, hospital numbers, and clinical onboarding.
          </p>
        </div>

        <Button
          variant="primary"
          onClick={() => {
            setOnboardSuccess(null);
            setOnboardError(null);
            setIsModalOpen(true);
          }}
          className="gap-1.5 shrink-0"
        >
          <UserPlus className="w-4 h-4" />
          <span>Onboard New Patient</span>
        </Button>
      </div>

      {/* Search Bar */}
      <form
        onSubmit={handleSearchSubmit}
        className="flex items-center gap-2 max-w-lg"
      >
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant/60" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by Hospital Number, Name, Email..."
            className="pl-9"
          />
        </div>
        <Button type="submit" variant="secondary" size="default">
          Search
        </Button>
        {search && (
          <Button
            type="button"
            variant="ghost"
            onClick={() => {
              setSearch("");
              loadPatients("");
            }}
          >
            Clear
          </Button>
        )}
      </form>

      {/* Patients Table */}
      {isLoading ? (
        <LoadingState message="Querying hospital patient directory..." />
      ) : errorMsg ? (
        <ErrorState message={errorMsg} onRetry={() => loadPatients()} />
      ) : patients.length === 0 ? (
        <EmptyState
          title={search ? "No Matching Patients Found" : "No Patients Registered"}
          description={
            search
              ? `No patient records match the query "${search}". Try searching by another keyword.`
              : "No patients are registered under this hospital organization yet. Click 'Onboard New Patient' to register your first patient."
          }
          actionLabel={search ? "Reset Search" : "Onboard Patient"}
          onAction={
            search
              ? () => {
                  setSearch("");
                  loadPatients("");
                }
              : () => setIsModalOpen(true)
          }
          icon={<Users className="w-6 h-6 text-on-surface-variant" />}
        />
      ) : (
        <div className="rounded-lg border border-[#e2e8f0] bg-surface-lowest shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-surface-low border-b border-[#e2e8f0] text-on-surface-variant font-data uppercase tracking-wider text-[11px]">
                  <th className="py-3 px-4">Hospital Number</th>
                  <th className="py-3 px-4">Patient Full Name</th>
                  <th className="py-3 px-4">Contact Details</th>
                  <th className="py-3 px-4">Demographics</th>
                  <th className="py-3 px-4">Registered Date</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#f1f5f9]">
                {patients.map((item) => (
                  <tr key={item.id} className="hover:bg-surface-low/50 transition-colors">
                    <td className="py-3 px-4 font-mono font-bold text-primary">
                      {item.hospitalNumber}
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-semibold text-on-surface">
                        {item.patient.firstName} {item.patient.lastName}
                      </div>
                      <div className="text-[11px] text-on-surface-variant font-data">
                        ID: {item.patient.id}
                      </div>
                    </td>
                    <td className="py-3 px-4 space-y-0.5">
                      <div className="flex items-center gap-1.5 text-on-surface-variant">
                        <Mail className="w-3 h-3 text-primary" />
                        <span>{item.patient.email}</span>
                      </div>
                      {item.patient.phone && (
                        <div className="flex items-center gap-1.5 text-on-surface-variant">
                          <Phone className="w-3 h-3 text-primary" />
                          <span>{item.patient.phone}</span>
                        </div>
                      )}
                    </td>
                    <td className="py-3 px-4 text-on-surface-variant">
                      <div>Gender: {item.patient.gender || "Unspecified"}</div>
                      <div>DOB: {formatDate(item.patient.dateOfBirth)}</div>
                    </td>
                    <td className="py-3 px-4 font-data text-on-surface-variant">
                      {formatDate(item.createdAt)}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <Badge variant="enrolled">In-System</Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Onboard Patient Modal */}
      <Dialog
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Onboard Patient to Hospital Registry"
        description="Register a patient and automatically generate their hospital-scoped medical record number."
      >
        {onboardSuccess ? (
          <div className="text-center py-4 space-y-3">
            <div className="w-12 h-12 rounded-full bg-secondary/15 flex items-center justify-center text-secondary mx-auto">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <h3 className="font-display text-base font-bold text-on-surface">
              Patient Successfully Onboarded
            </h3>
            <div className="p-3 rounded bg-surface-low border border-[#cbd5e1] text-xs font-mono text-center">
              <span className="text-[10px] uppercase text-on-surface-variant block font-data">
                Assigned Hospital Number
              </span>
              <strong className="text-primary text-base font-bold">
                {onboardSuccess.hospitalNumber}
              </strong>
            </div>
            <p className="text-xs text-on-surface-variant">
              An onboarding activation notification was dispatched to{" "}
              <strong>{onboardSuccess.email}</strong>.
            </p>
            <Button
              variant="primary"
              className="w-full"
              onClick={() => {
                setOnboardSuccess(null);
                setIsModalOpen(false);
              }}
            >
              Done
            </Button>
          </div>
        ) : (
          <form onSubmit={handleSubmit(onOnboardSubmit)} className="space-y-3 text-xs">
            {onboardError && (
              <div className="p-2.5 rounded bg-error-container/30 border border-error/30 text-error">
                {onboardError}
              </div>
            )}

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-on-surface-variant uppercase tracking-wider font-data">
                  First Name *
                </label>
                <Input
                  placeholder="e.g. Chiamaka"
                  {...register("firstName")}
                  error={!!errors.firstName}
                />
                {errors.firstName && (
                  <p className="text-[11px] text-error">{errors.firstName.message}</p>
                )}
              </div>
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-on-surface-variant uppercase tracking-wider font-data">
                  Last Name *
                </label>
                <Input
                  placeholder="e.g. Nwabueze"
                  {...register("lastName")}
                  error={!!errors.lastName}
                />
                {errors.lastName && (
                  <p className="text-[11px] text-error">{errors.lastName.message}</p>
                )}
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-bold text-on-surface-variant uppercase tracking-wider font-data">
                Email Address *
              </label>
              <Input
                type="email"
                placeholder="patient@domain.com"
                {...register("email")}
                error={!!errors.email}
              />
              {errors.email && (
                <p className="text-[11px] text-error">{errors.email.message}</p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-on-surface-variant uppercase tracking-wider font-data">
                  Phone Number
                </label>
                <Input placeholder="08012345678" {...register("phone")} />
              </div>
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-on-surface-variant uppercase tracking-wider font-data">
                  Gender
                </label>
                <select
                  className="w-full h-10 px-3 rounded border border-[#cbd5e1] bg-surface-lowest text-xs text-on-surface font-sans"
                  {...register("gender")}
                >
                  <option value="MALE">Male</option>
                  <option value="FEMALE">Female</option>
                  <option value="OTHER">Other</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-on-surface-variant uppercase tracking-wider font-data">
                  Date of Birth
                </label>
                <Input type="date" {...register("dateOfBirth")} />
              </div>
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-on-surface-variant uppercase tracking-wider font-data">
                  Custom Hospital # (Optional)
                </label>
                <Input
                  placeholder="Auto-generated if empty"
                  {...register("hospitalNumber")}
                />
              </div>
            </div>

            <div className="pt-2 flex justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsModalOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit" variant="primary" isLoading={isSubmitting}>
                Register Patient
              </Button>
            </div>
          </form>
        )}
      </Dialog>
    </div>
  );
}
