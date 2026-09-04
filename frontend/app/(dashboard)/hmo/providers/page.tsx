"use client";

import React, { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Hospital, Plus, CheckCircle2, Mail, Phone, MapPin } from "lucide-react";
import { connectProviderSchema } from "@/schemas";
import { hmoService } from "@/services/hmo.service";
import { useWorkspaceStore } from "@/store/workspace.store";
import { HMOProviderItem } from "@/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Dialog } from "@/components/ui/dialog";
import { LoadingState } from "@/components/shared/LoadingState";
import { ErrorState } from "@/components/shared/ErrorState";
import { EmptyState } from "@/components/shared/EmptyState";
import { formatDate } from "@/lib/utils";

type ConnectProviderFormData = z.infer<typeof connectProviderSchema>;

export default function HMOProvidersPage() {
  const { activeWorkspace } = useWorkspaceStore();
  const hmoId = activeWorkspace?.organizationId;

  const [providers, setProviders] = useState<HMOProviderItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Connect modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [connectSuccess, setConnectSuccess] = useState<string | null>(null);
  const [connectError, setConnectError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ConnectProviderFormData>({
    resolver: zodResolver(connectProviderSchema),
  });

  const loadProviders = async () => {
    if (!hmoId) return;
    setIsLoading(true);
    setErrorMsg(null);
    try {
      const res = await hmoService.listProviders(hmoId);
      setProviders(res);
    } catch (err: any) {
      setErrorMsg(err.message || "Failed to load HMO provider network.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadProviders();
  }, [hmoId]);

  const onConnectSubmit = async (data: ConnectProviderFormData) => {
    if (!hmoId) return;
    setIsSubmitting(true);
    setConnectError(null);
    setConnectSuccess(null);
    try {
      await hmoService.connectProvider(hmoId, data.providerId);
      setConnectSuccess(`Hospital Provider #${data.providerId} successfully connected to network.`);
      reset();
      await loadProviders();
      setIsModalOpen(false);
    } catch (err: any) {
      setConnectError(err.message || "Failed to connect hospital provider.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return <LoadingState message="Loading HMO hospital provider network..." />;
  }

  if (errorMsg) {
    return <ErrorState message={errorMsg} onRetry={loadProviders} />;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#e2e8f0] pb-4">
        <div>
          <h1 className="font-display text-xl sm:text-2xl font-bold text-on-surface">
            In-Network Provider Hospitals
          </h1>
          <p className="text-xs text-on-surface-variant font-data mt-1">
            Accredited healthcare providers authorized to attend to your enrollees.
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
          <span>Connect In-Network Provider</span>
        </Button>
      </div>

      {connectSuccess && (
        <div className="p-3 rounded bg-secondary/10 border border-secondary/30 text-secondary text-xs font-semibold">
          {connectSuccess}
        </div>
      )}

      {/* Providers Grid */}
      {providers.length === 0 ? (
        <EmptyState
          title="No Providers Connected"
          description="This HMO has no hospital providers connected to its network yet. Connect an accredited hospital provider to enable patient eligibility checks and appointments."
          actionLabel="Connect Hospital"
          onAction={() => setIsModalOpen(true)}
          icon={<Hospital className="w-6 h-6 text-on-surface-variant" />}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {providers.map((p) => (
            <div
              key={p.id}
              className="p-5 rounded-lg border border-[#e2e8f0] bg-surface-lowest shadow-sm flex flex-col justify-between space-y-4"
            >
              <div className="space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div className="w-8 h-8 rounded bg-secondary/10 flex items-center justify-center text-secondary">
                    <Hospital className="w-4 h-4" />
                  </div>
                  <Badge variant="enrolled">{p.status}</Badge>
                </div>

                <div>
                  <h3 className="font-display text-base font-bold text-on-surface">
                    {p.provider.name}
                  </h3>
                  <div className="text-xs text-on-surface-variant font-data mt-0.5">
                    Provider Org ID: <code className="font-mono text-primary font-bold">{p.provider.id}</code>
                  </div>
                </div>

                <div className="space-y-1 text-xs text-on-surface-variant pt-1 border-t border-[#f1f5f9]">
                  {p.provider.email && (
                    <div className="flex items-center gap-1.5">
                      <Mail className="w-3.5 h-3.5 text-primary" />
                      <span>{p.provider.email}</span>
                    </div>
                  )}
                  {p.provider.phone && (
                    <div className="flex items-center gap-1.5">
                      <Phone className="w-3.5 h-3.5 text-primary" />
                      <span>{p.provider.phone}</span>
                    </div>
                  )}
                  {p.provider.address && (
                    <div className="flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-primary shrink-0" />
                      <span className="truncate">
                        {p.provider.address}, {p.provider.city}, {p.provider.state}
                      </span>
                    </div>
                  )}
                </div>
              </div>

              <div className="pt-2 border-t border-[#f1f5f9] text-[11px] text-on-surface-variant font-data flex justify-between">
                <span>Accredited {formatDate(p.createdAt)}</span>
                <span className="font-mono font-semibold text-secondary">TIER-1 VERIFIED</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Connect Provider Modal */}
      <Dialog
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Connect Hospital Provider to Network"
        description="Add a licensed hospital organization to this HMO's authorized healthcare provider directory."
      >
        {connectError && (
          <div className="p-2.5 rounded bg-error-container/30 border border-error/30 text-error text-xs mb-3">
            {connectError}
          </div>
        )}

        <form onSubmit={handleSubmit(onConnectSubmit)} className="space-y-3.5 text-xs">
          <div className="space-y-1">
            <label className="text-[11px] font-bold text-on-surface-variant uppercase tracking-wider font-data">
              Hospital Organization ID *
            </label>
            <Input
              type="number"
              placeholder="e.g. 1"
              {...register("providerId")}
              error={!!errors.providerId}
            />
            {errors.providerId && (
              <p className="text-[11px] text-error font-medium">{errors.providerId.message}</p>
            )}
            <p className="text-[11px] text-on-surface-variant italic">
              Enter the unique organization ID of the registered Hospital / Healthcare Provider.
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
              Connect Provider
            </Button>
          </div>
        </form>
      </Dialog>
    </div>
  );
}
