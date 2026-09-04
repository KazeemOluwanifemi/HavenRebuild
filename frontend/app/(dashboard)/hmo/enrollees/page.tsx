"use client";

import React, { useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Users, UserPlus, Search, ShieldCheck, CheckCircle2, Building2 } from "lucide-react";
import { enrollPatientSchema } from "@/schemas";
import { hmoService } from "@/services/hmo.service";
import { useWorkspaceStore } from "@/store/workspace.store";
import { HMOEnrollmentItem, HMOPlanItem, EmployerHMOPartnership } from "@/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Dialog } from "@/components/ui/dialog";
import { LoadingState } from "@/components/shared/LoadingState";
import { ErrorState } from "@/components/shared/ErrorState";
import { EmptyState } from "@/components/shared/EmptyState";
import { formatDate } from "@/lib/utils";

type EnrollFormData = z.infer<typeof enrollPatientSchema>;

export default function HMOEnrolleesPage() {
  const searchParams = useSearchParams();
  const initialSearch = searchParams.get("search") || "";

  const { activeWorkspace } = useWorkspaceStore();
  const hmoId = activeWorkspace?.organizationId;

  const [enrollees, setEnrollees] = useState<HMOEnrollmentItem[]>([]);
  const [plans, setPlans] = useState<HMOPlanItem[]>([]);
  const [partnerships, setPartnerships] = useState<EmployerHMOPartnership[]>([]);
  const [search, setSearch] = useState(initialSearch);

  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Enroll modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [enrollSuccess, setEnrollSuccess] = useState<any>(null);
  const [enrollError, setEnrollError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    reset,
    formState: { errors },
  } = useForm<EnrollFormData>({
    resolver: zodResolver(enrollPatientSchema),
  });

  const loadData = async (query = search) => {
    if (!hmoId) return;
    setIsLoading(true);
    setErrorMsg(null);
    try {
      const [enrolleeList, planList, partnerList] = await Promise.all([
        hmoService.listEnrollments(hmoId, query),
        hmoService.listPlans(hmoId).catch(() => []),
        hmoService.listPartnerships(hmoId).catch(() => []),
      ]);
      setEnrollees(enrolleeList);
      setPlans(planList);
      setPartnerships(partnerList);

      if (planList.length > 0) {
        setValue("planId", planList[0].id);
      }
      if (partnerList.length > 0) {
        setValue("employerHmoId", partnerList[0].id);
      }
    } catch (err: any) {
      setErrorMsg(err.message || "Failed to load HMO enrollees.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [hmoId]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    loadData(search);
  };

  const onEnrollSubmit = async (data: EnrollFormData) => {
    if (!hmoId) return;
    setIsSubmitting(true);
    setEnrollError(null);
    try {
      const res = await hmoService.enrollPatient(hmoId, data);
      setEnrollSuccess(res);
      reset();
      await loadData("");
    } catch (err: any) {
      setEnrollError(err.message || "Failed to enroll patient.");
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
            HMO Enrollee Directory
          </h1>
          <p className="text-xs text-on-surface-variant font-data mt-1">
            Enrolled corporate beneficiaries, insurance card numbers, and policy status.
          </p>
        </div>

        <Button
          variant="primary"
          onClick={() => {
            setEnrollSuccess(null);
            setEnrollError(null);
            setIsModalOpen(true);
          }}
          className="gap-1.5 shrink-0"
        >
          <UserPlus className="w-4 h-4" />
          <span>Enroll Beneficiary</span>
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
            placeholder="Search by HMO Member Number..."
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
              loadData("");
            }}
          >
            Clear
          </Button>
        )}
      </form>

      {/* Enrollees Table */}
      {isLoading ? (
        <LoadingState message="Loading HMO enrolled members..." />
      ) : errorMsg ? (
        <ErrorState message={errorMsg} onRetry={() => loadData()} />
      ) : enrollees.length === 0 ? (
        <EmptyState
          title={search ? "No Matching Enrollees" : "No Enrollees Registered"}
          description={
            search
              ? `No enrollee records match the query "${search}". Try searching by another member number.`
              : "This HMO does not have any active enrollees registered yet. Click 'Enroll Beneficiary' to attach a patient to a corporate plan."
          }
          actionLabel={search ? "Clear Search" : "Enroll Beneficiary"}
          onAction={
            search
              ? () => {
                  setSearch("");
                  loadData("");
                }
              : () => setIsModalOpen(true)
          }
          icon={<Users className="w-6 h-6 text-on-surface-variant" />}
        />
      ) : (
        <div className="rounded-lg border border-[#e2e8f0] bg-surface-lowest shadow-sm overflow-hidden">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-surface-low border-b border-[#e2e8f0] text-on-surface-variant font-data uppercase tracking-wider text-[11px]">
                <th className="py-3 px-4">HMO Member #</th>
                <th className="py-3 px-4">Patient / Enrollee</th>
                <th className="py-3 px-4">Health Plan Tier</th>
                <th className="py-3 px-4">Corporate Sponsor</th>
                <th className="py-3 px-4">Policy Status</th>
                <th className="py-3 px-4">Enrollment Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#f1f5f9]">
              {enrollees.map((item) => (
                <tr key={item.id} className="hover:bg-surface-low/50 transition-colors">
                  <td className="py-3 px-4 font-mono font-bold text-primary">
                    {item.hmoNumber}
                  </td>
                  <td className="py-3 px-4">
                    <div className="font-semibold text-on-surface">
                      {item.patient
                        ? `${item.patient.firstName} ${item.patient.lastName}`
                        : `Patient #${item.patientId}`}
                    </div>
                    <div className="text-[11px] text-on-surface-variant font-data">
                      {item.patient?.email}
                    </div>
                  </td>
                  <td className="py-3 px-4 font-semibold text-on-surface">
                    {item.plan?.name}
                  </td>
                  <td className="py-3 px-4 text-on-surface-variant">
                    {item.employerHmo?.employer?.name || "Independent"}
                  </td>
                  <td className="py-3 px-4">
                    <Badge variant={item.status === "ACTIVE" ? "enrolled" : "pending"}>
                      {item.status}
                    </Badge>
                  </td>
                  <td className="py-3 px-4 font-data text-on-surface-variant">
                    {formatDate(item.createdAt)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Enroll Patient Modal */}
      <Dialog
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Enroll Patient to HMO Coverage"
        description="Attach a registered patient to an active Health Plan and Employer Partnership."
      >
        {enrollSuccess ? (
          <div className="text-center py-4 space-y-3">
            <div className="w-12 h-12 rounded-full bg-secondary/15 flex items-center justify-center text-secondary mx-auto">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <h3 className="font-display text-base font-bold text-on-surface">
              Enrollee Registered Successfully
            </h3>
            <div className="p-3 rounded bg-surface-low border border-[#cbd5e1] text-xs font-mono text-center">
              <span className="text-[10px] uppercase text-on-surface-variant block font-data">
                Issued HMO Member ID
              </span>
              <strong className="text-primary text-base font-bold">
                {enrollSuccess.hmoNumber}
              </strong>
            </div>
            <p className="text-xs text-on-surface-variant">
              The enrollee can now present this policy number at in-network hospitals for instant eligibility verification.
            </p>
            <Button
              variant="primary"
              className="w-full"
              onClick={() => {
                setEnrollSuccess(null);
                setIsModalOpen(false);
              }}
            >
              Done
            </Button>
          </div>
        ) : (
          <form onSubmit={handleSubmit(onEnrollSubmit)} className="space-y-3 text-xs">
            {enrollError && (
              <div className="p-2.5 rounded bg-error-container/30 border border-error/30 text-error">
                {enrollError}
              </div>
            )}

            <div className="space-y-1">
              <label className="text-[11px] font-bold text-on-surface-variant uppercase tracking-wider font-data">
                Patient Profile ID *
              </label>
              <Input
                type="number"
                placeholder="e.g. 1"
                {...register("patientId")}
                error={!!errors.patientId}
              />
              {errors.patientId && (
                <p className="text-[11px] text-error">{errors.patientId.message}</p>
              )}
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-bold text-on-surface-variant uppercase tracking-wider font-data">
                Health Benefit Plan Tier *
              </label>
              {plans.length > 0 ? (
                <select
                  className="w-full h-10 px-3 rounded border border-[#cbd5e1] bg-surface-lowest text-xs text-on-surface font-sans"
                  {...register("planId")}
                >
                  {plans.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} (Plan ID: {p.id})
                    </option>
                  ))}
                </select>
              ) : (
                <Input
                  type="number"
                  placeholder="Enter Plan ID..."
                  {...register("planId")}
                  error={!!errors.planId}
                />
              )}
              {errors.planId && (
                <p className="text-[11px] text-error">{errors.planId.message}</p>
              )}
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-bold text-on-surface-variant uppercase tracking-wider font-data">
                Corporate Employer Partnership *
              </label>
              {partnerships.length > 0 ? (
                <select
                  className="w-full h-10 px-3 rounded border border-[#cbd5e1] bg-surface-lowest text-xs text-on-surface font-sans"
                  {...register("employerHmoId")}
                >
                  {partnerships.map((pt) => (
                    <option key={pt.id} value={pt.id}>
                      {pt.employer.name} (Partnership #{pt.id})
                    </option>
                  ))}
                </select>
              ) : (
                <Input
                  type="number"
                  placeholder="Enter EmployerHmo Partnership ID..."
                  {...register("employerHmoId")}
                  error={!!errors.employerHmoId}
                />
              )}
              {errors.employerHmoId && (
                <p className="text-[11px] text-error">{errors.employerHmoId.message}</p>
              )}
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-bold text-on-surface-variant uppercase tracking-wider font-data">
                Custom HMO Member Number (Optional)
              </label>
              <Input
                placeholder="Leave blank to auto-generate"
                {...register("hmoNumber")}
              />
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
                Enroll Patient
              </Button>
            </div>
          </form>
        )}
      </Dialog>
    </div>
  );
}
