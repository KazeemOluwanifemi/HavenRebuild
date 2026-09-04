"use client";

import React, { useState, useEffect } from "react";
import { Handshake, CheckCircle2, XCircle, Building2, Mail, Phone } from "lucide-react";
import { hmoService } from "@/services/hmo.service";
import { useWorkspaceStore } from "@/store/workspace.store";
import { EmployerHMOPartnership } from "@/types";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { LoadingState } from "@/components/shared/LoadingState";
import { ErrorState } from "@/components/shared/ErrorState";
import { EmptyState } from "@/components/shared/EmptyState";
import { formatDate } from "@/lib/utils";

export default function EmployerPartnershipsPage() {
  const { activeWorkspace } = useWorkspaceStore();
  const employerId = activeWorkspace?.organizationId;

  const [partnerships, setPartnerships] = useState<EmployerHMOPartnership[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [actionNotice, setActionNotice] = useState<string | null>(null);
  const [actionLoadingId, setActionLoadingId] = useState<number | null>(null);

  const loadPartnerships = async () => {
    if (!employerId) return;
    setIsLoading(true);
    setErrorMsg(null);
    try {
      const res = await hmoService.listPartnerships(employerId);
      setPartnerships(res);
    } catch (err: any) {
      setErrorMsg(err.message || "Failed to load corporate HMO partnerships.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadPartnerships();
  }, [employerId]);

  const handleRespond = async (partnershipId: number, status: "ACTIVE" | "REJECTED") => {
    if (!employerId) return;
    setActionLoadingId(partnershipId);
    setActionNotice(null);
    try {
      await hmoService.respondPartnership(employerId, partnershipId, status);
      setActionNotice(`Partnership ${status === "ACTIVE" ? "approved" : "rejected"} successfully.`);
      await loadPartnerships();
    } catch (err: any) {
      alert(err.message || "Failed to update partnership response.");
    } finally {
      setActionLoadingId(null);
    }
  };

  if (isLoading) {
    return <LoadingState message="Loading corporate HMO partnerships..." />;
  }

  if (errorMsg) {
    return <ErrorState message={errorMsg} onRetry={loadPartnerships} />;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="border-b border-[#e2e8f0] pb-4">
        <h1 className="font-display text-xl sm:text-2xl font-bold text-on-surface">
          HMO Health Coverage Partnerships
        </h1>
        <p className="text-xs text-on-surface-variant font-data mt-1">
          Review connection requests from HMO providers and establish corporate benefit agreements.
        </p>
      </div>

      {actionNotice && (
        <div className="p-3 rounded bg-secondary/10 border border-secondary/30 text-secondary text-xs font-semibold">
          {actionNotice}
        </div>
      )}

      {partnerships.length === 0 ? (
        <EmptyState
          title="No HMO Partnerships Requested"
          description="Your company does not currently have any HMO partnership requests or active agreements. When an HMO initiates a corporate agreement with your company ID, it will appear here."
          icon={<Handshake className="w-6 h-6 text-on-surface-variant" />}
        />
      ) : (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-bold uppercase tracking-wider text-on-surface-variant font-data">
              Corporate Health Agreements ({partnerships.length})
            </h2>
          </div>

          <div className="rounded-lg border border-[#e2e8f0] bg-surface-lowest shadow-sm overflow-hidden">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-surface-low border-b border-[#e2e8f0] text-on-surface-variant font-data uppercase tracking-wider text-[11px]">
                  <th className="py-3 px-4">Partnership ID</th>
                  <th className="py-3 px-4">HMO Organization</th>
                  <th className="py-3 px-4">Contact Details</th>
                  <th className="py-3 px-4">Agreement Status</th>
                  <th className="py-3 px-4">Requested Date</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#f1f5f9]">
                {partnerships.map((p) => {
                  const isProcessing = actionLoadingId === p.id;
                  return (
                    <tr key={p.id} className="hover:bg-surface-low/50 transition-colors">
                      <td className="py-3 px-4 font-mono font-bold text-primary">
                        PART-{p.id}
                      </td>
                      <td className="py-3 px-4">
                        <div className="font-semibold text-on-surface">
                          {p.hmo?.name || `HMO Organization #${p.hmoId}`}
                        </div>
                        <div className="text-[11px] text-on-surface-variant font-data">
                          HMO Org ID: {p.hmoId}
                        </div>
                      </td>
                      <td className="py-3 px-4 space-y-0.5 text-on-surface-variant">
                        {p.hmo?.email && (
                          <div className="flex items-center gap-1.5">
                            <Mail className="w-3 h-3 text-primary" />
                            <span>{p.hmo.email}</span>
                          </div>
                        )}
                        {p.hmo?.phone && (
                          <div className="flex items-center gap-1.5">
                            <Phone className="w-3 h-3 text-primary" />
                            <span>{p.hmo.phone}</span>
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
                      <td className="py-3 px-4 text-right">
                        {p.status === "PENDING" ? (
                          <div className="flex items-center justify-end gap-2">
                            <Button
                              variant="primary"
                              size="sm"
                              disabled={isProcessing}
                              onClick={() => handleRespond(p.id, "ACTIVE")}
                              className="h-7 text-xs px-2.5 gap-1 bg-secondary text-white hover:bg-secondary/90"
                            >
                              <CheckCircle2 className="w-3 h-3" />
                              <span>Accept</span>
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              disabled={isProcessing}
                              onClick={() => handleRespond(p.id, "REJECTED")}
                              className="h-7 text-xs px-2.5 text-error hover:bg-error-container/20 border-error/20"
                            >
                              <XCircle className="w-3 h-3" />
                              <span>Reject</span>
                            </Button>
                          </div>
                        ) : (
                          <span className="text-[11px] font-data text-on-surface-variant font-medium">
                            Decision Finalized
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
