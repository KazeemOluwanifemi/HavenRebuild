"use client";

import React, { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { acceptInvitationSchema } from "@/schemas";
import { organizationService } from "@/services/organization.service";
import { useAuthStore } from "@/store/auth.store";
import { useWorkspaceStore } from "@/store/workspace.store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Building2,
  CheckCircle2,
  Lock,
  ArrowRight,
  ArrowLeft,
  ShieldCheck,
  Hospital,
  AlertCircle,
} from "lucide-react";
import { LoadingState } from "@/components/shared/LoadingState";

type AcceptFormData = z.infer<typeof acceptInvitationSchema>;

interface InvitationDetails {
  email: string;
  role: string;
  organizationName: string;
  organizationType: string;
  organizationCity?: string;
  organizationState?: string;
  existingUser: boolean;
  firstName?: string;
  lastName?: string;
}

function AcceptInvitationForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const tokenParam = searchParams.get("token") || "";

  const [token, setToken] = useState(tokenParam);
  const [inviteDetails, setInviteDetails] = useState<InvitationDetails | null>(null);
  const [isVerifying, setIsVerifying] = useState(!!tokenParam);
  const [verifyError, setVerifyError] = useState<string | null>(null);

  const [isSuccess, setIsSuccess] = useState(false);
  const [resultData, setResultData] = useState<any>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { setAuth } = useAuthStore();
  const { setActiveWorkspace, fetchWorkspaces } = useWorkspaceStore();

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<AcceptFormData>({
    resolver: zodResolver(acceptInvitationSchema),
    defaultValues: {
      token: tokenParam,
    },
  });

  // Verify invitation token on mount or token change
  useEffect(() => {
    if (!tokenParam) return;
    setToken(tokenParam);
    setValue("token", tokenParam);

    const verifyToken = async () => {
      setIsVerifying(true);
      setVerifyError(null);
      try {
        const data = await organizationService.verifyInvitation(tokenParam);
        setInviteDetails(data);
        if (data.firstName) setValue("firstName", data.firstName);
        if (data.lastName) setValue("lastName", data.lastName);
      } catch (err: any) {
        setVerifyError(
          err.message || "Invalid or expired invitation token. Please check with your administrator."
        );
      } finally {
        setIsVerifying(false);
      }
    };

    verifyToken();
  }, [tokenParam, setValue]);

  const onManualVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token.trim()) {
      setVerifyError("Please enter an invitation token.");
      return;
    }
    router.push(`/accept-invitation?token=${encodeURIComponent(token.trim())}`);
  };

  const onSubmit = async (data: AcceptFormData) => {
    setIsSubmitting(true);
    setSubmitError(null);
    try {
      const res = await organizationService.acceptInvitation({
        token: data.token,
        password: data.password,
        firstName: data.firstName || inviteDetails?.firstName,
        lastName: data.lastName || inviteDetails?.lastName,
      });

      setResultData(res);
      setIsSuccess(true);

      // Log the user in and set workspace immediately
      if (res.user && res.token) {
        setAuth(res.user, res.token);
      }

      await fetchWorkspaces();

      // Automatically navigate to workspace dashboard after brief delay
      setTimeout(() => {
        if (res.organization?.type === "HOSPITAL") {
          router.push("/hospital/dashboard");
        } else if (res.organization?.type === "HMO") {
          router.push("/hmo/dashboard");
        } else if (res.organization?.type === "EMPLOYER") {
          router.push("/employer/dashboard");
        } else {
          router.push("/workspaces");
        }
      }, 1500);
    } catch (err: any) {
      setSubmitError(err.message || "Failed to accept invitation. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Success State
  if (isSuccess && resultData) {
    return (
      <div className="text-center space-y-4 py-4">
        <div className="w-14 h-14 rounded-full bg-secondary/15 flex items-center justify-center text-secondary mx-auto">
          <CheckCircle2 className="w-8 h-8" />
        </div>
        <h2 className="font-display text-2xl font-bold text-on-surface">
          Welcome to {resultData.organization?.name}!
        </h2>
        <p className="text-xs text-on-surface-variant font-data leading-relaxed max-w-sm mx-auto">
          Your staff account password has been established. You are joining with the role of{" "}
          <strong className="text-primary">{resultData.role}</strong>.
        </p>
        <div className="p-3 rounded bg-secondary/10 border border-secondary/30 text-secondary text-xs font-semibold inline-flex items-center gap-2">
          <ShieldCheck className="w-4 h-4" />
          <span>Redirecting to your organization workspace...</span>
        </div>
        <div className="pt-2">
          <Link
            href={
              resultData.organization?.type === "HOSPITAL"
                ? "/hospital/dashboard"
                : resultData.organization?.type === "HMO"
                ? "/hmo/dashboard"
                : resultData.organization?.type === "EMPLOYER"
                ? "/employer/dashboard"
                : "/workspaces"
            }
          >
            <Button variant="primary" className="w-full gap-1.5">
              <span>Go to Dashboard Now</span>
              <ArrowRight className="w-4 h-4" />
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  // Token Verification Loading State
  if (isVerifying) {
    return <LoadingState message="Verifying your staff invitation details..." />;
  }

  // If no token in URL or token error
  if (!tokenParam || verifyError) {
    return (
      <div className="space-y-6">
        <div>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs text-on-surface-variant hover:text-primary transition-colors font-medium mb-4"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Home</span>
          </Link>
          <h2 className="font-display text-xl font-bold text-on-surface">
            Staff Invitation
          </h2>
          <p className="text-xs text-on-surface-variant font-data mt-1">
            Enter the invitation token received in your email from your healthcare organization.
          </p>
        </div>

        {verifyError && (
          <div className="p-3 rounded bg-error-container/30 border border-error/30 text-error text-xs flex items-start gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <p>{verifyError}</p>
          </div>
        )}

        <form onSubmit={onManualVerify} className="space-y-4">
          <div className="space-y-1">
            <label className="text-[11px] font-bold text-on-surface-variant uppercase tracking-wider font-data">
              Invitation Token String
            </label>
            <Input
              value={token}
              onChange={(e) => setToken(e.target.value)}
              placeholder="Paste token from email link..."
              className="font-mono text-xs"
            />
          </div>

          <Button type="submit" variant="primary" className="w-full">
            Verify Invitation Token
          </Button>
        </form>

        <div className="text-center text-xs text-on-surface-variant font-data">
          Already have an active account?{" "}
          <Link href="/login" className="text-primary font-bold hover:underline">
            Sign In
          </Link>
        </div>
      </div>
    );
  }

  // Verified Invitation: Form to Set Password & Activate Staff Account
  return (
    <div className="space-y-5">
      <div>
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs text-on-surface-variant hover:text-primary transition-colors font-medium mb-3"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Home</span>
        </Link>
        <h2 className="font-display text-xl font-bold text-on-surface">
          Accept Staff Invitation
        </h2>
        <p className="text-xs text-on-surface-variant font-data mt-1">
          Set your secure password to activate your staff credentials.
        </p>
      </div>

      {/* Organization Invitation Details Card */}
      {inviteDetails && (
        <div className="p-4 rounded-lg bg-primary/10 border border-primary/20 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-primary uppercase tracking-wider font-data">
              {inviteDetails.organizationType} WORKSPACE
            </span>
            <Badge variant="enrolled" className="text-xs">
              {inviteDetails.role}
            </Badge>
          </div>
          <div className="font-display font-bold text-base text-on-surface">
            {inviteDetails.organizationName}
          </div>
          {inviteDetails.organizationCity && (
            <p className="text-xs text-on-surface-variant font-data">
              {inviteDetails.organizationCity}, {inviteDetails.organizationState}
            </p>
          )}
        </div>
      )}

      {submitError && (
        <div className="p-3 rounded bg-error-container/30 border border-error/30 text-error text-xs">
          {submitError}
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <input type="hidden" {...register("token")} />

        {/* Pre-filled & Read-only Email */}
        <div className="space-y-1">
          <label className="text-[11px] font-bold text-on-surface-variant uppercase tracking-wider font-data">
            Invited Email Address
          </label>
          <Input
            value={inviteDetails?.email || ""}
            disabled
            className="bg-surface-low text-on-surface font-semibold cursor-not-allowed"
          />
          <p className="text-[11px] text-on-surface-variant font-data italic">
            This email is already in the system and bound to your staff invitation.
          </p>
        </div>

        {/* First & Last Name (if new user or name not set) */}
        {(!inviteDetails?.firstName || !inviteDetails?.lastName) && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-[11px] font-bold text-on-surface-variant uppercase tracking-wider font-data">
                First Name *
              </label>
              <Input
                placeholder="e.g. David"
                {...register("firstName")}
                error={!!errors.firstName}
              />
              {errors.firstName && (
                <p className="text-[11px] text-error font-medium">
                  {errors.firstName.message}
                </p>
              )}
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-bold text-on-surface-variant uppercase tracking-wider font-data">
                Last Name *
              </label>
              <Input
                placeholder="e.g. Tomi"
                {...register("lastName")}
                error={!!errors.lastName}
              />
              {errors.lastName && (
                <p className="text-[11px] text-error font-medium">
                  {errors.lastName.message}
                </p>
              )}
            </div>
          </div>
        )}

        {/* Password */}
        <div className="space-y-1">
          <label className="text-[11px] font-bold text-on-surface-variant uppercase tracking-wider font-data">
            Set Your Password *
          </label>
          <Input
            type="password"
            placeholder="Min 8 chars, uppercase, number & symbol"
            {...register("password")}
            error={!!errors.password}
          />
          {errors.password && (
            <p className="text-[11px] text-error font-medium">
              {errors.password.message}
            </p>
          )}
        </div>

        {/* Confirm Password */}
        <div className="space-y-1">
          <label className="text-[11px] font-bold text-on-surface-variant uppercase tracking-wider font-data">
            Confirm Password *
          </label>
          <Input
            type="password"
            placeholder="Re-enter your password"
            {...register("confirmPassword")}
            error={!!errors.confirmPassword}
          />
          {errors.confirmPassword && (
            <p className="text-[11px] text-error font-medium">
              {errors.confirmPassword.message}
            </p>
          )}
        </div>

        <Button
          type="submit"
          variant="primary"
          className="w-full gap-1.5 pt-2"
          isLoading={isSubmitting}
        >
          <Lock className="w-4 h-4" />
          <span>Set Password & Join Workspace</span>
        </Button>
      </form>

      <div className="text-center text-xs text-on-surface-variant font-data">
        Already know your password?{" "}
        <Link href="/login" className="text-primary font-bold hover:underline">
          Sign In
        </Link>
      </div>
    </div>
  );
}

export default function AcceptInvitationPage() {
  return (
    <Suspense fallback={<LoadingState message="Preparing invitation verification..." />}>
      <AcceptInvitationForm />
    </Suspense>
  );
}
