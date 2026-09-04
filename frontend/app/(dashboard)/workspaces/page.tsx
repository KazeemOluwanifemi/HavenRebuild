"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  Building2,
  Plus,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  User,
  LogOut,
} from "lucide-react";
import { createOrgSchema } from "@/schemas";
import { organizationService } from "@/services/organization.service";
import { useWorkspaceStore } from "@/store/workspace.store";
import { useAuthStore } from "@/store/auth.store";
import { Workspace } from "@/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Dialog } from "@/components/ui/dialog";
import { EmptyState } from "@/components/shared/EmptyState";
import { LoadingState } from "@/components/shared/LoadingState";
import { GovernanceBadge } from "@/components/shared/GovernanceBadge";

type CreateOrgFormData = z.infer<typeof createOrgSchema>;

export default function WorkspacesPage() {
  const router = useRouter();
  const { user } = useAuthStore();
  const { workspaces, activeWorkspace, setActiveWorkspace, fetchWorkspaces, isLoading } =
    useWorkspaceStore();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Leave organization state
  const [leaveTarget, setLeaveTarget] = useState<Workspace | null>(null);
  const [leaveError, setLeaveError] = useState<string | null>(null);
  const [leaveSuccess, setLeaveSuccess] = useState<string | null>(null);
  const [isLeaving, setIsLeaving] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CreateOrgFormData>({
    resolver: zodResolver(createOrgSchema),
    defaultValues: {
      orgType: "HOSPITAL",
      state: "Lagos",
      city: "Lagos",
    },
  });

  useEffect(() => {
    fetchWorkspaces();
  }, [fetchWorkspaces]);

  const handleSelectWorkspace = (ws: Workspace) => {
    setActiveWorkspace(ws);
    if (ws.organizationType === "HOSPITAL") {
      router.push("/hospital/dashboard");
    } else if (ws.organizationType === "HMO") {
      router.push("/hmo/dashboard");
    } else if (ws.organizationType === "EMPLOYER") {
      router.push("/employer/dashboard");
    }
  };

  const handleSelectPatientContext = () => {
    setActiveWorkspace(null);
    router.push("/patient/dashboard");
  };

  const handleConfirmLeave = async () => {
    if (!leaveTarget) return;
    setIsLeaving(true);
    setLeaveError(null);
    setLeaveSuccess(null);
    try {
      const res = await organizationService.leaveOrganization(leaveTarget.organizationId);
      setLeaveSuccess(res.message || `Successfully left ${leaveTarget.organizationName}.`);
      if (activeWorkspace?.organizationId === leaveTarget.organizationId) {
        setActiveWorkspace(null);
      }
      await fetchWorkspaces();
      setLeaveTarget(null);
    } catch (err: any) {
      setLeaveError(err.message || "Failed to leave organization workspace.");
    } finally {
      setIsLeaving(false);
    }
  };

  const onCreateOrg = async (data: CreateOrgFormData) => {
    setIsSubmitting(true);
    setCreateError(null);
    try {
      const newOrg = await organizationService.createOrganization(data);
      setIsModalOpen(false);
      reset();
      const updatedList = await fetchWorkspaces();
      const matchingWs = updatedList.find((w) => w.organizationId === newOrg.id);
      if (matchingWs) {
        handleSelectWorkspace(matchingWs);
      }
    } catch (err: any) {
      setCreateError(err.message || "Failed to create organization workspace.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#e2e8f0] pb-4">
        <div>
          <h1 className="font-display text-xl sm:text-2xl font-bold text-on-surface">
            My Workspaces
          </h1>
          <p className="text-xs text-on-surface-variant font-data mt-1">
            Switch between healthcare organizations or access your personal patient portal.
          </p>
        </div>
        <Button
          variant="primary"
          onClick={() => setIsModalOpen(true)}
          className="gap-1.5 shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Create Workspace</span>
        </Button>
      </div>

      {leaveSuccess && (
        <div className="p-3 rounded bg-secondary/10 border border-secondary/20 text-secondary text-xs font-semibold flex items-center justify-between">
          <span>{leaveSuccess}</span>
          <button
            onClick={() => setLeaveSuccess(null)}
            className="text-secondary/70 hover:text-secondary text-xs ml-2"
          >
            &times;
          </button>
        </div>
      )}

      {/* Governance & Compliance Strip (Informed by Variation 15) */}
      <GovernanceBadge
        score={99.1}
        standardName="CareVia Multi-Tenant RBAC & Data Sovereignty Protocol"
        isStewardshipCompliant={true}
      />

      {/* Organization Onboarding Callout */}
      {user?.accountType === "ORGANIZATION" && workspaces.length === 0 && (
        <div className="p-5 rounded-lg bg-primary/10 border border-primary/20 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h3 className="font-display font-bold text-base text-primary">
              Welcome to CareVia Organization Console
            </h3>
            <p className="text-xs text-on-surface-variant font-data mt-1 leading-relaxed">
              You are signed in as an <strong>Organization Administrator</strong>. Create your organization workspace (Hospital, HMO, or Corporate Employer) to access clinical operations, provider networks, or corporate partnerships.
            </p>
          </div>
          <Button
            variant="primary"
            onClick={() => setIsModalOpen(true)}
            className="gap-1.5 shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>Create Workspace</span>
          </Button>
        </div>
      )}

      {/* Personal Patient Portal Card (Only for Patient accounts) */}
      {user?.accountType === "PATIENT" && (
        <div className="p-4 rounded-lg border border-[#cbd5e1] bg-surface-lowest flex items-center justify-between hover:border-primary transition-all">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold">
              <User className="w-5 h-5" />
            </div>
            <div>
              <div className="font-display font-bold text-sm text-on-surface">
                Personal Patient Portal
              </div>
              <div className="text-xs text-on-surface-variant font-data">
                Self-service health profile, prescription records, and appointments.
              </div>
            </div>
          </div>
          <Button
            variant={!activeWorkspace ? "teal" : "outline"}
            size="sm"
            onClick={handleSelectPatientContext}
            className="gap-1"
          >
            <span>{!activeWorkspace ? "Active" : "Switch"}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Button>
        </div>
      )}

      {/* Organization Workspaces Grid */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-bold uppercase tracking-wider text-on-surface-variant font-data">
            Organization Workspaces ({workspaces.length})
          </h2>
        </div>

        {isLoading ? (
          <LoadingState message="Loading your organization workspaces..." />
        ) : workspaces.length === 0 ? (
          <EmptyState
            title="No Organization Memberships"
            description="You do not belong to any healthcare provider, HMO, or employer organizations yet. Create an organization workspace or accept an invitation."
            actionLabel="Create an Organization"
            onAction={() => setIsModalOpen(true)}
            icon={<Building2 className="w-6 h-6 text-on-surface-variant" />}
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {workspaces.map((ws) => {
              const isSelected = activeWorkspace?.organizationId === ws.organizationId;
              return (
                <div
                  key={ws.organizationId}
                  className={`p-5 rounded-lg border bg-surface-lowest transition-all flex flex-col justify-between space-y-4 shadow-sm ${
                    isSelected
                      ? "border-primary ring-2 ring-primary/20 shadow-md"
                      : "border-[#e2e8f0] hover:border-outline hover:shadow"
                  }`}
                >
                  <div className="space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div className="w-9 h-9 rounded bg-surface-low border border-[#cbd5e1] flex items-center justify-center text-primary font-bold">
                        <Building2 className="w-4 h-4" />
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Badge variant="primary" className="text-[10px]">
                          {ws.organizationType}
                        </Badge>
                        <Badge variant="active" className="text-[10px]">
                          {ws.status}
                        </Badge>
                      </div>
                    </div>

                    <div>
                      <h3 className="font-display text-base font-bold text-on-surface truncate">
                        {ws.organizationName}
                      </h3>
                      <p className="text-xs text-on-surface-variant font-data">
                        Role: <strong>{ws.role}</strong>
                      </p>
                    </div>

                    {ws.details?.city && (
                      <p className="text-[11px] text-on-surface-variant">
                        {ws.details.city}, {ws.details.state}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-2 pt-1">
                    <Button
                      variant={isSelected ? "teal" : "secondary"}
                      size="sm"
                      className="flex-1 gap-1.5"
                      onClick={() => handleSelectWorkspace(ws)}
                    >
                      {isSelected ? (
                        <>
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Active</span>
                        </>
                      ) : (
                        <>
                          <span>Enter</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </>
                      )}
                    </Button>

                    <Button
                      variant="outline"
                      size="sm"
                      className="text-error hover:bg-error-container/20 hover:text-error hover:border-error/40 px-2.5 h-9 text-xs shrink-0"
                      title={`Leave ${ws.organizationName}`}
                      onClick={() => {
                        setLeaveError(null);
                        setLeaveTarget(ws);
                      }}
                    >
                      <LogOut className="w-3.5 h-3.5 mr-1" />
                      <span>Leave</span>
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Create Organization Modal */}
      <Dialog
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Create Organization Workspace"
        description="Deploy a workspace for a Hospital / Provider, HMO, or Corporate Employer."
      >
        {createError && (
          <div className="p-3 rounded bg-error-container/30 border border-error/30 text-error text-xs mb-4">
            {createError}
          </div>
        )}

        <form onSubmit={handleSubmit(onCreateOrg)} className="space-y-3.5 text-xs">
          <div className="space-y-1">
            <label className="text-[11px] font-bold text-on-surface-variant uppercase tracking-wider font-data">
              Organization Type
            </label>
            <select
              className="w-full h-10 px-3 rounded border border-[#cbd5e1] bg-surface-lowest text-xs text-on-surface focus:outline-none focus:border-primary font-sans"
              {...register("orgType")}
            >
              <option value="HOSPITAL">Hospital / Healthcare Provider</option>
              <option value="HMO">Health Maintenance Organization (HMO)</option>
              <option value="EMPLOYER">Corporate Employer</option>
            </select>
          </div>

          <div className="space-y-1">
            <label className="text-[11px] font-bold text-on-surface-variant uppercase tracking-wider font-data">
              Organization Name
            </label>
            <Input
              placeholder="e.g. Lagoon Specialist Hospital"
              {...register("name")}
              error={!!errors.name}
            />
            {errors.name && (
              <p className="text-[11px] text-error">{errors.name.message}</p>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-[11px] font-bold text-on-surface-variant uppercase tracking-wider font-data">
                Official Email
              </label>
              <Input
                type="email"
                placeholder="admin@hospital.com"
                {...register("email")}
                error={!!errors.email}
              />
              {errors.email && (
                <p className="text-[11px] text-error">{errors.email.message}</p>
              )}
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-bold text-on-surface-variant uppercase tracking-wider font-data">
                Phone (11 Digits)
              </label>
              <Input
                placeholder="08012345678"
                maxLength={11}
                {...register("phone")}
                error={!!errors.phone}
              />
              {errors.phone && (
                <p className="text-[11px] text-error">{errors.phone.message}</p>
              )}
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-[11px] font-bold text-on-surface-variant uppercase tracking-wider font-data">
              Physical Street Address
            </label>
            <Input
              placeholder="e.g. 14 Kingsway Road"
              {...register("address")}
              error={!!errors.address}
            />
            {errors.address && (
              <p className="text-[11px] text-error">{errors.address.message}</p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-[11px] font-bold text-on-surface-variant uppercase tracking-wider font-data">
                City
              </label>
              <Input
                placeholder="e.g. Ikoyi"
                {...register("city")}
                error={!!errors.city}
              />
            </div>
            <div className="space-y-1">
              <label className="text-[11px] font-bold text-on-surface-variant uppercase tracking-wider font-data">
                State
              </label>
              <Input
                placeholder="e.g. Lagos"
                {...register("state")}
                error={!!errors.state}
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
              Create Workspace
            </Button>
          </div>
        </form>
      </Dialog>

      {/* Leave Organization Dialog */}
      <Dialog
        isOpen={!!leaveTarget}
        onClose={() => {
          if (!isLeaving) {
            setLeaveTarget(null);
            setLeaveError(null);
          }
        }}
        title="Leave Organization Workspace"
        description="Confirm departure and resignation from this organization workspace team."
      >
        {leaveError && (
          <div className="p-3 rounded bg-error-container/30 border border-error/30 text-error text-xs mb-3">
            {leaveError}
          </div>
        )}

        <div className="space-y-4 text-xs">
          <p className="text-on-surface-variant leading-relaxed">
            Are you sure you want to leave <strong>{leaveTarget?.organizationName}</strong>?
            You will forfeit your <strong>{leaveTarget?.role}</strong> role and lose access to all clinical/operational data within this organization.
          </p>

          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setLeaveTarget(null);
                setLeaveError(null);
              }}
              disabled={isLeaving}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="primary"
              className="bg-error hover:bg-error/90 text-white border-none"
              onClick={handleConfirmLeave}
              isLoading={isLeaving}
            >
              Confirm & Leave
            </Button>
          </div>
        </div>
      </Dialog>
    </div>
  );
}
