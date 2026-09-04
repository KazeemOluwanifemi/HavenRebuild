"use client";

import React, { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Building2, Plus, Handshake, Mail, Phone, CheckCircle2 } from "lucide-react";
import { requestEmployerPartnershipSchema } from "@/schemas";
import { hmoService } from "@/services/hmo.service";
import { useWorkspaceStore } from "@/store/workspace.store";
import { EmployerHMOPartnership } from "@/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Dialog } from "@/components/ui/dialog";
import { LoadingState } from "@/components/shared/LoadingState";
import { ErrorState } from "@/components/shared/ErrorState";
import { EmptyState } from "@/components/shared/EmptyState";
import { formatDate } from "@/lib/utils";

type ConnectFormData = z.infer<typeof requestEmployerPartnershipSchema>;

export default function HMOEmployersPage() {
  const { activeWorkspace } = useWorkspaceStore();
  const hmoId = activeWorkspace?.organizationId;

  const [partnerships, setPartnerships] = useState<EmployerHMOPartnership[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Connect Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [connectSuccess, setConnectSuccess] = useState<string | null>(null);
  const [connectError, setConnectError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ConnectFormData>({
    resolver: zodResolver(requestEmployerPartnershipSchema),
  });

  const loadPartnerships = async () => {
    if (!hmoId) return;
    setIsLoading(true);
    setErrorMsg(null);
    try {
      const res = await hmoService.listPartnerships(hmoId);
      setPartnerships(res);
    } catch (err: any) {
      setErrorMsg(err.message || "Failed to load employer partnerships.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadPartnerships();
  }, [hmoId]);

  const onConnectSubmit = async (data: ConnectFormData) => {
    if (!hmoId) return;
    setIsSubmitting(true);
    setConnectError(null);
    setConnectSuccess(null);
    try {
      await hmoService.requestEmployerPartnership(hmoId, data.employerId);
      setConnectSuccess(`Partnership request dispatched to Employer #${data.employerId}.`);
      reset();
      await loadPartnerships();
      setIsModalOpen(false);
    } catch (err: any) {
      setConnectError(err.message || "Failed to submit partnership request.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return <LoadingState message="Loading corporate employer partnerships..." />;
  }

  if (errorMsg) {
    return <ErrorState message={errorMsg} onRetry={loadPartnerships} />;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#e2e8f0] pb-4">
        <div>
          <h1 className="font-display text-xl sm:text-2xl font-bold text-on-surface">
            Corporate Employer Partnerships
          </h1>
          <p className="text-xs text-on-surface-variant font-data mt-1">
            Establish healthcare coverage agreements with companies and corporate organizations.
          </p>
        </div>

        <Button
          variant="primary"
          onClick={() => {
            setConnectError(null);
            setIsModalOpen(true);
          }}
          className="gap-1.5 shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Connect Employer</span>
        </Button>
      </div>

      {connectSuccess && (
        <div className="p-3 rounded bg-secondary/10 border border-secondary/30 text-secondary text-xs font-semibold">
          {connectSuccess}
        </div>
      )}

      {/* Partnerships Table */}
      {partnerships.length === 0 ? (
        <EmptyState
          title="No Employer Partnerships"
          description="This HMO has not connected with any corporate employers yet. Initiate a partnership request to provide corporate health plans to employee groups."
          actionLabel="Connect Employer"
          onAction={() => setIsModalOpen(true)}
          icon={<Building2 className="w-6 h-6 text-on-surface-variant" />}
        />
      ) : (
        <div className="rounded-lg border border-[#e2e8f0] bg-surface-lowest shadow-sm overflow-hidden">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-surface-low border-b border-[#e2e8f0] text-on-surface-variant font-data uppercase tracking-wider text-[11px]">
                <th className="py-3 px-4">Partnership ID</th>
                <th className="py-3 px-4">Corporate Employer</th>
                <th className="py-3 px-4">Contact Info</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Initiated Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#f1f5f9]">
              {partnerships.map((p) => (
                <tr key={p.id} className="hover:bg-surface-low/50 transition-colors">
                  <td className="py-3 px-4 font-mono font-bold text-primary">
                    PART-{p.id}
                  </td>
                  <td className="py-3 px-4">
                    <div className="font-semibold text-on-surface">
                      {p.employer.name}
                    </div>
                    <div className="text-[11px] text-on-surface-variant font-data">
                      Employer ID: {p.employer.id}
                    </div>
                  </td>
                  <td className="py-3 px-4 space-y-0.5">
                    {p.employer.email && (
                      <div className="flex items-center gap-1.5 text-on-surface-variant">
                        <Mail className="w-3 h-3 text-primary" />
                        <span>{p.employer.email}</span>
                      </div>
                    )}
                    {p.employer.phone && (
                      <div className="flex items-center gap-1.5 text-on-surface-variant">
                        <Phone className="w-3 h-3 text-primary" />
                        <span>{p.employer.phone}</span>
                      </div>
                    )}
                  </td>
                  <td className="py-3 px-4">
                    <Badge
                      variant={
                        p.status === "ACTIVE"
                          ? "enrolled"
                          : p.status === "PENDING"
                          ? "pending"
                          : "suspended"
                      }
                    >
                      {p.status}
                    </Badge>
                  </td>
                  <td className="py-3 px-4 font-data text-on-surface-variant">
                    {formatDate(p.createdAt)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Connect Employer Modal */}
      <Dialog
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Request Employer Partnership"
        description="Initiate an official health benefit partnership connection to a Corporate Employer organization."
      >
        {connectError && (
          <div className="p-2.5 rounded bg-error-container/30 border border-error/30 text-error text-xs mb-3">
            {connectError}
          </div>
        )}

        <form onSubmit={handleSubmit(onConnectSubmit)} className="space-y-3.5 text-xs">
          <div className="space-y-1">
            <label className="text-[11px] font-bold text-on-surface-variant uppercase tracking-wider font-data">
              Corporate Employer ID *
            </label>
            <Input
              type="number"
              placeholder="e.g. 3"
              {...register("employerId")}
              error={!!errors.employerId}
            />
            {errors.employerId && (
              <p className="text-[11px] text-error font-medium">{errors.employerId.message}</p>
            )}
            <p className="text-[11px] text-on-surface-variant italic">
              Enter the unique organization ID of the target Employer workspace.
            </p>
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
              Send Connection Request
            </Button>
          </div>
        </form>
      </Dialog>
    </div>
  );
}
