"use client";

import React, { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Layers, Plus, CheckCircle2, ShieldCheck } from "lucide-react";
import { createHmoPlanSchema } from "@/schemas";
import { hmoService } from "@/services/hmo.service";
import { useWorkspaceStore } from "@/store/workspace.store";
import { HMOPlanItem } from "@/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Dialog } from "@/components/ui/dialog";
import { LoadingState } from "@/components/shared/LoadingState";
import { ErrorState } from "@/components/shared/ErrorState";
import { EmptyState } from "@/components/shared/EmptyState";
import { formatDate } from "@/lib/utils";

type PlanFormData = z.infer<typeof createHmoPlanSchema>;

export default function HMOPlansPage() {
  const { activeWorkspace } = useWorkspaceStore();
  const hmoId = activeWorkspace?.organizationId;

  const [plans, setPlans] = useState<HMOPlanItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [createSuccess, setCreateSuccess] = useState<string | null>(null);
  const [createError, setCreateError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<PlanFormData>({
    resolver: zodResolver(createHmoPlanSchema),
  });

  const loadPlans = async () => {
    if (!hmoId) return;
    setIsLoading(true);
    setErrorMsg(null);
    try {
      const res = await hmoService.listPlans(hmoId);
      setPlans(res);
    } catch (err: any) {
      setErrorMsg(err.message || "Failed to load HMO plans.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadPlans();
  }, [hmoId]);

  const onCreateSubmit = async (data: PlanFormData) => {
    if (!hmoId) return;
    setIsSubmitting(true);
    setCreateError(null);
    setCreateSuccess(null);
    try {
      await hmoService.createPlan(hmoId, data);
      setCreateSuccess(`Plan "${data.name}" created successfully.`);
      reset();
      await loadPlans();
      setIsModalOpen(false);
    } catch (err: any) {
      setCreateError(err.message || "Failed to create HMO plan.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return <LoadingState message="Loading HMO health plans..." />;
  }

  if (errorMsg) {
    return <ErrorState message={errorMsg} onRetry={loadPlans} />;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#e2e8f0] pb-4">
        <div>
          <h1 className="font-display text-xl sm:text-2xl font-bold text-on-surface">
            HMO Health Benefit Plans
          </h1>
          <p className="text-xs text-on-surface-variant font-data mt-1">
            Configure tiered health coverage packages for corporate employers and enrollees.
          </p>
        </div>

        <Button
          variant="primary"
          onClick={() => {
            setCreateError(null);
            setIsModalOpen(true);
          }}
          className="gap-1.5 shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Create New Plan</span>
        </Button>
      </div>

      {createSuccess && (
        <div className="p-3 rounded bg-secondary/10 border border-secondary/30 text-secondary text-xs font-semibold">
          {createSuccess}
        </div>
      )}

      {/* Plans List */}
      {plans.length === 0 ? (
        <EmptyState
          title="No Health Plans Configured"
          description="This HMO does not have any active health benefit plans yet. Create your first plan (e.g. Corporate Gold, Silver Standard) to begin enrolling patients."
          actionLabel="Create Plan"
          onAction={() => setIsModalOpen(true)}
          icon={<Layers className="w-6 h-6 text-on-surface-variant" />}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {plans.map((plan) => (
            <div
              key={plan.id}
              className="p-5 rounded-lg border border-[#e2e8f0] bg-surface-lowest shadow-sm flex flex-col justify-between space-y-4"
            >
              <div className="space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div className="w-8 h-8 rounded bg-primary/10 flex items-center justify-center text-primary">
                    <Layers className="w-4 h-4" />
                  </div>
                  <Badge variant={plan.isActive ? "enrolled" : "neutral"}>
                    {plan.isActive ? "Active Plan" : "Inactive"}
                  </Badge>
                </div>

                <div>
                  <h3 className="font-display text-base font-bold text-on-surface">
                    {plan.name}
                  </h3>
                  <div className="text-xs text-on-surface-variant font-data mt-0.5">
                    Plan ID: <code className="font-mono text-primary font-bold">{plan.id}</code>
                  </div>
                </div>

                <p className="text-xs text-on-surface-variant leading-relaxed min-h-[36px]">
                  {plan.description || "Comprehensive primary, secondary, and emergency healthcare coverage."}
                </p>
              </div>

              <div className="pt-2 border-t border-[#f1f5f9] text-[11px] text-on-surface-variant font-data flex justify-between">
                <span>Created {formatDate(plan.createdAt)}</span>
                <span className="font-mono font-semibold text-secondary">TIER APPROVED</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create Plan Modal */}
      <Dialog
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Create HMO Health Benefit Plan"
        description="Define a new health plan product under this HMO organization."
      >
        {createError && (
          <div className="p-2.5 rounded bg-error-container/30 border border-error/30 text-error text-xs mb-3">
            {createError}
          </div>
        )}

        <form onSubmit={handleSubmit(onCreateSubmit)} className="space-y-3.5 text-xs">
          <div className="space-y-1">
            <label className="text-[11px] font-bold text-on-surface-variant uppercase tracking-wider font-data">
              Plan Name *
            </label>
            <Input
              placeholder="e.g. Corporate Gold Comprehensive"
              {...register("name")}
              error={!!errors.name}
            />
            {errors.name && (
              <p className="text-[11px] text-error font-medium">{errors.name.message}</p>
            )}
          </div>

          <div className="space-y-1">
            <label className="text-[11px] font-bold text-on-surface-variant uppercase tracking-wider font-data">
              Description & Benefits Summary
            </label>
            <textarea
              rows={3}
              placeholder="Outline primary care, diagnostic limits, and admission quotas..."
              className="w-full rounded border border-[#cbd5e1] p-2 text-xs text-on-surface focus:outline-none focus:border-primary font-sans resize-none"
              {...register("description")}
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
              Create Health Plan
            </Button>
          </div>
        </form>
      </Dialog>
    </div>
  );
}
