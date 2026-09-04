"use client";

import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { ShieldCheck, AlertCircle, CheckCircle2, XCircle, Building2, User } from "lucide-react";
import { eligibilityCheckSchema } from "@/schemas";
import { clinicalService } from "@/services/clinical.service";
import { useWorkspaceStore } from "@/store/workspace.store";
import { EligibilityResult } from "@/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";

type EligibilityFormData = z.infer<typeof eligibilityCheckSchema>;

export default function HospitalEligibilityPage() {
  const { activeWorkspace } = useWorkspaceStore();
  const hospitalId = activeWorkspace?.organizationId;

  const [result, setResult] = useState<EligibilityResult | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isChecking, setIsChecking] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<EligibilityFormData>({
    resolver: zodResolver(eligibilityCheckSchema),
    defaultValues: {
      providerId: hospitalId || 1,
    },
  });

  React.useEffect(() => {
    if (hospitalId) {
      setValue("providerId", hospitalId);
    }
  }, [hospitalId, setValue]);

  const onCheckSubmit = async (data: EligibilityFormData) => {
    setIsChecking(true);
    setErrorMsg(null);
    setResult(null);
    try {
      const res = await clinicalService.checkEligibility({
        hmoNumber: data.hmoNumber,
        providerId: data.providerId,
      });
      setResult(res);
    } catch (err: any) {
      setErrorMsg(err.message || "Failed to query HMO eligibility verification gateway.");
    } finally {
      setIsChecking(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Header */}
      <div className="border-b border-[#e2e8f0] pb-4">
        <h1 className="font-display text-xl sm:text-2xl font-bold text-on-surface">
          Instant HMO Eligibility Verification
        </h1>
        <p className="text-xs text-on-surface-variant font-data mt-1">
          Verify enrollee active status, plan benefits, and in-network hospital authorization in real-time.
        </p>
      </div>

      {/* Query Form */}
      <div className="p-6 rounded-lg border border-[#e2e8f0] bg-surface-lowest shadow-sm space-y-4">
        <div className="flex items-center gap-2 font-display text-sm font-bold text-on-surface">
          <ShieldCheck className="w-4 h-4 text-primary" />
          <span>Query Enrollee Coverage</span>
        </div>

        {errorMsg && (
          <div className="p-3 rounded bg-error-container/30 border border-error/30 text-error text-xs">
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit(onCheckSubmit)} className="space-y-4 text-xs">
          <div className="space-y-1">
            <label className="text-[11px] font-bold text-on-surface-variant uppercase tracking-wider font-data">
              HMO Member Number / Policy ID *
            </label>
            <Input
              placeholder="e.g. HMO-2-892182"
              className="text-base font-mono uppercase"
              {...register("hmoNumber")}
              error={!!errors.hmoNumber}
            />
            {errors.hmoNumber && (
              <p className="text-[11px] text-error font-medium">
                {errors.hmoNumber.message}
              </p>
            )}
          </div>

          <div className="space-y-1">
            <label className="text-[11px] font-bold text-on-surface-variant uppercase tracking-wider font-data">
              Active Provider ID (Hospital Organization)
            </label>
            <Input
              type="number"
              {...register("providerId")}
              readOnly
              className="bg-surface-low text-on-surface font-mono"
            />
            <p className="text-[11px] text-on-surface-variant italic">
              Automatically locked to active workspace: {activeWorkspace?.organizationName} (ID: {hospitalId})
            </p>
          </div>

          <Button
            type="submit"
            variant="primary"
            className="w-full sm:w-auto"
            isLoading={isChecking}
          >
            Run Eligibility Check
          </Button>
        </form>
      </div>

      {/* Verification Decision Output */}
      {result && (
        <div
          className={`p-6 rounded-lg border shadow-sm space-y-4 animate-in fade-in-0 duration-200 ${
            result.status === "ELIGIBLE"
              ? "bg-secondary/5 border-secondary/30 text-on-surface"
              : "bg-error-container/20 border-error/30 text-on-surface"
          }`}
        >
          {/* Decision Status Banner */}
          <div className="flex items-center justify-between border-b border-black/5 pb-3">
            <div className="flex items-center gap-2">
              {result.status === "ELIGIBLE" ? (
                <div className="w-8 h-8 rounded-full bg-secondary/20 flex items-center justify-center text-secondary">
                  <CheckCircle2 className="w-5 h-5" />
                </div>
              ) : (
                <div className="w-8 h-8 rounded-full bg-error/20 flex items-center justify-center text-error">
                  <XCircle className="w-5 h-5" />
                </div>
              )}
              <div>
                <h3 className="font-display text-base font-bold">
                  Eligibility Status: {result.status}
                </h3>
                <p className="text-xs text-on-surface-variant font-data">
                  Decision generated by CareVia Clinical Gateway
                </p>
              </div>
            </div>

            <Badge
              variant={result.status === "ELIGIBLE" ? "enrolled" : "suspended"}
              className="text-xs py-1 px-3"
            >
              {result.status}
            </Badge>
          </div>

          {/* If Not Eligible: Render Actual Backend Reason */}
          {result.status === "NOT_ELIGIBLE" && result.reason && (
            <div className="p-3.5 rounded bg-surface-lowest border border-error/30 text-xs space-y-1">
              <span className="text-[10px] font-bold uppercase tracking-wider text-error font-data block">
                Decision Reason Returned by Backend
              </span>
              <p className="text-on-surface font-semibold leading-relaxed">
                {result.reason}
              </p>
            </div>
          )}

          {/* If Eligible: Render Actual Enrollee, Plan, and HMO Data */}
          {result.status === "ELIGIBLE" && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="p-3.5 rounded bg-surface-lowest border border-[#cbd5e1] space-y-2">
                <div className="flex items-center gap-1.5 font-bold text-primary text-xs uppercase font-data">
                  <User className="w-3.5 h-3.5" />
                  <span>Enrollee Details</span>
                </div>
                <div className="space-y-1">
                  <div>
                    Name: <strong>{result.enrollee?.name}</strong>
                  </div>
                  <div>
                    Email: <span>{result.enrollee?.email}</span>
                  </div>
                  <div>
                    HMO Number: <code className="font-mono font-bold text-primary">{result.enrollee?.hmoNumber}</code>
                  </div>
                  <div>
                    Corporate Sponsor: <strong>{result.enrollee?.employer}</strong>
                  </div>
                </div>
              </div>

              <div className="p-3.5 rounded bg-surface-lowest border border-[#cbd5e1] space-y-2">
                <div className="flex items-center gap-1.5 font-bold text-secondary text-xs uppercase font-data">
                  <Building2 className="w-3.5 h-3.5" />
                  <span>HMO Coverage & Plan</span>
                </div>
                <div className="space-y-1">
                  <div>
                    HMO: <strong>{result.hmo?.name}</strong>
                  </div>
                  <div>
                    Plan: <strong>{result.plan?.name}</strong>
                  </div>
                  {result.plan?.description && (
                    <p className="text-on-surface-variant italic pt-1">
                      {result.plan.description}
                    </p>
                  )}
                  <div className="pt-1">
                    <Badge variant="enrolled">In-Network Facility Authorized</Badge>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
