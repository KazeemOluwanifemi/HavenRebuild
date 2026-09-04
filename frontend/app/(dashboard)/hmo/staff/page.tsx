"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Users, UserPlus, Mail, Shield, Trash2, CheckCircle2 } from "lucide-react";
import { inviteStaffSchema } from "@/schemas";
import { organizationService } from "@/services/organization.service";
import { useWorkspaceStore } from "@/store/workspace.store";
import { OrganizationMember, OrganizationInvitation } from "@/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Dialog } from "@/components/ui/dialog";
import { LoadingState } from "@/components/shared/LoadingState";
import { ErrorState } from "@/components/shared/ErrorState";
import { formatDate } from "@/lib/utils";

type InviteFormData = z.infer<typeof inviteStaffSchema>;

export default function HMOStaffPage() {
  const { activeWorkspace } = useWorkspaceStore();
  const orgId = activeWorkspace?.organizationId;

  const [members, setMembers] = useState<OrganizationMember[]>([]);
  const [invitations, setInvitations] = useState<OrganizationInvitation[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Invite modal
  const [isInviteModalOpen, setIsInviteModalOpen] = useState(false);
  const [inviteError, setInviteError] = useState<string | null>(null);
  const [inviteSuccess, setInviteSuccess] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<InviteFormData>({
    resolver: zodResolver(inviteStaffSchema),
    defaultValues: {
      role: "HMO_ADMIN",
    },
  });

  const loadStaffData = async () => {
    if (!orgId) return;
    setIsLoading(true);
    setErrorMsg(null);
    try {
      const [membersData, invitesData] = await Promise.all([
        organizationService.getOrganizationMembers(orgId),
        organizationService.listInvitations(orgId).catch(() => []),
      ]);
      setMembers(membersData);
      setInvitations(invitesData);
    } catch (err: any) {
      setErrorMsg(err.message || "Failed to load HMO officers roster.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadStaffData();
  }, [orgId]);

  const onInviteSubmit = async (data: InviteFormData) => {
    if (!orgId) return;
    setIsSubmitting(true);
    setInviteError(null);
    setInviteSuccess(null);
    try {
      await organizationService.inviteStaff(orgId, data);
      setInviteSuccess(`Invitation dispatched to ${data.email}.`);
      reset();
      await loadStaffData();
      setIsInviteModalOpen(false);
    } catch (err: any) {
      setInviteError(err.message || "Failed to send HMO officer invitation.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRevokeInvitation = async (invitationId: number) => {
    if (!orgId) return;
    try {
      await organizationService.revokeInvitation(orgId, invitationId);
      await loadStaffData();
    } catch (err: any) {
      alert(err.message || "Failed to revoke invitation.");
    }
  };

  const role = activeWorkspace?.role;
  const isHmoAdmin = role === "HMO_ADMIN" || role === "ORG_ADMIN";

  if (!isHmoAdmin) {
    return (
      <div className="max-w-xl mx-auto py-12 text-center space-y-4">
        <div className="w-12 h-12 rounded-full bg-warning/15 flex items-center justify-center text-warning mx-auto">
          <Shield className="w-6 h-6" />
        </div>
        <h2 className="font-display text-xl font-bold text-on-surface">
          Administrative Privileges Required
        </h2>
        <p className="text-xs text-on-surface-variant font-data leading-relaxed">
          Officer management, invitations, and authority delegations are reserved for <strong>HMO Administrators</strong>. As an <strong>{role || "Officer"}</strong>, you have access to claims verification, health plans, and enrollee directories.
        </p>
        <div className="pt-2">
          <Link href="/hmo/dashboard">
            <Button variant="primary" size="sm">
              Return to HMO Dashboard
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return <LoadingState message="Loading HMO officers & staff directory..." />;
  }

  if (errorMsg) {
    return <ErrorState message={errorMsg} onRetry={loadStaffData} />;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#e2e8f0] pb-4">
        <div>
          <h1 className="font-display text-xl sm:text-2xl font-bold text-on-surface">
            HMO Officers & Administrative Staff
          </h1>
          <p className="text-xs text-on-surface-variant font-data mt-1">
            Manage HMO administrators, underwriting officers, and staff invitations.
          </p>
        </div>

        <Button
          variant="primary"
          onClick={() => {
            setInviteError(null);
            setInviteSuccess(null);
            setIsInviteModalOpen(true);
          }}
          className="gap-1.5 shrink-0"
        >
          <UserPlus className="w-4 h-4" />
          <span>Invite Staff</span>
        </Button>
      </div>

      {inviteSuccess && (
        <div className="p-3 rounded bg-secondary/10 border border-secondary/20 text-secondary text-xs font-semibold">
          {inviteSuccess}
        </div>
      )}

      {/* Active Officers Table */}
      <div className="space-y-3">
        <h2 className="text-xs font-bold uppercase tracking-wider text-on-surface-variant font-data">
          Active Officers ({members.length})
        </h2>

        <div className="rounded-lg border border-[#e2e8f0] bg-surface-lowest shadow-sm overflow-hidden">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-surface-low border-b border-[#e2e8f0] text-on-surface-variant font-data uppercase tracking-wider text-[11px]">
                <th className="py-3 px-4">Officer Name</th>
                <th className="py-3 px-4">Email</th>
                <th className="py-3 px-4">Role</th>
                <th className="py-3 px-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#f1f5f9]">
              {members.map((member) => (
                <tr key={member.id} className="hover:bg-surface-low/50 transition-colors">
                  <td className="py-3 px-4 font-semibold text-on-surface">
                    {member.user.firstName} {member.user.lastName}
                  </td>
                  <td className="py-3 px-4 font-data text-on-surface-variant">
                    {member.user.email}
                  </td>
                  <td className="py-3 px-4">
                    <Badge variant="primary">{member.role}</Badge>
                  </td>
                  <td className="py-3 px-4">
                    <Badge variant="enrolled">{member.status}</Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Pending Invitations */}
      {invitations.length > 0 && (
        <div className="space-y-3 pt-4 border-t border-[#e2e8f0]">
          <h2 className="text-xs font-bold uppercase tracking-wider text-on-surface-variant font-data">
            Pending Invitations ({invitations.length})
          </h2>

          <div className="rounded-lg border border-[#e2e8f0] bg-surface-lowest shadow-sm overflow-hidden">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-surface-low border-b border-[#e2e8f0] text-on-surface-variant font-data uppercase tracking-wider text-[11px]">
                  <th className="py-2.5 px-4">Invited Email</th>
                  <th className="py-2.5 px-4">Role</th>
                  <th className="py-2.5 px-4">Status</th>
                  <th className="py-2.5 px-4">Sent At</th>
                  <th className="py-2.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#f1f5f9]">
                {invitations.map((inv) => (
                  <tr key={inv.id} className="hover:bg-surface-low/50">
                    <td className="py-2.5 px-4 font-semibold text-on-surface">
                      {inv.email}
                    </td>
                    <td className="py-2.5 px-4 font-data">
                      <Badge variant="neutral">{inv.role}</Badge>
                    </td>
                    <td className="py-2.5 px-4">
                      <Badge variant={inv.status === "PENDING" ? "pending" : "neutral"}>
                        {inv.status}
                      </Badge>
                    </td>
                    <td className="py-2.5 px-4 text-on-surface-variant font-data">
                      {formatDate(inv.createdAt)}
                    </td>
                    <td className="py-2.5 px-4 text-right">
                      {inv.status === "PENDING" && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleRevokeInvitation(inv.id)}
                          className="text-error hover:text-error hover:bg-error-container/20 h-7 px-2"
                        >
                          <Trash2 className="w-3.5 h-3.5 mr-1" />
                          <span>Revoke</span>
                        </Button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Invite Modal */}
      <Dialog
        isOpen={isInviteModalOpen}
        onClose={() => setIsInviteModalOpen(false)}
        title="Invite Staff Member"
        description="Grant access to an HMO underwriting officer or administrator."
      >
        {inviteError && (
          <div className="p-2.5 rounded bg-error-container/30 border border-error/30 text-error text-xs mb-3">
            {inviteError}
          </div>
        )}

        <form onSubmit={handleSubmit(onInviteSubmit)} className="space-y-3.5 text-xs">
          <div className="space-y-1">
            <label className="text-[11px] font-bold text-on-surface-variant uppercase tracking-wider font-data">
              Email Address *
            </label>
            <Input
              type="email"
              placeholder="officer@hmo.com"
              {...register("email")}
              error={!!errors.email}
            />
            {errors.email && (
              <p className="text-[11px] text-error font-medium">{errors.email.message}</p>
            )}
          </div>

          <div className="space-y-1">
            <label className="text-[11px] font-bold text-on-surface-variant uppercase tracking-wider font-data">
              Role Authority *
            </label>
            <select
              className="w-full h-10 px-3 rounded border border-[#cbd5e1] bg-surface-lowest text-xs text-on-surface font-sans"
              {...register("role")}
            >
              <option value="HMO_ADMIN">HMO Administrator (Full Privileges)</option>
              <option value="HMO_OFFICER">HMO Underwriting & Claims Officer</option>
            </select>
          </div>

          <div className="pt-2 flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setIsInviteModalOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" variant="primary" isLoading={isSubmitting}>
              Dispatch Invitation
            </Button>
          </div>
        </form>
      </Dialog>
    </div>
  );
}
