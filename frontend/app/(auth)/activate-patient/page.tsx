"use client";

import React, { useState, useEffect, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  Hospital,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  Eye,
  EyeOff,
  ArrowRight,
  UserCheck,
  Lock,
  Mail,
  FileText,
} from "lucide-react";
import { patientService } from "@/services/patient.service";
import { useAuthStore } from "@/store/auth.store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { LoadingState } from "@/components/shared/LoadingState";

function ActivatePatientContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { setAuth } = useAuthStore();

  const emailParam = searchParams.get("email") || "";

  const [isLoading, setIsLoading] = useState(true);
  const [patientData, setPatientData] = useState<{
    email: string;
    firstName: string;
    lastName: string;
    phone?: string;
    hospitalName: string;
    hospitalNumber: string;
    hospitalCity?: string;
    hospitalState?: string;
    hasAccount: boolean;
  } | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Form state
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  useEffect(() => {
    if (!emailParam) {
      setErrorMsg("No email address provided in the onboarding activation link.");
      setIsLoading(false);
      return;
    }

    async function verify() {
      try {
        const data = await patientService.verifyPatientActivation(emailParam);
        setPatientData(data);
      } catch (err: any) {
        setErrorMsg(
          err.response?.data?.message ||
            err.message ||
            "Unable to verify patient registration. Please check your link or contact the hospital."
        );
      } finally {
        setIsLoading(false);
      }
    }

    verify();
  }, [emailParam]);

  const handleActivate = async (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError(null);

    if (password.length < 8) {
      setValidationError("Password must be at least 8 characters long.");
      return;
    }

    if (password !== confirmPassword) {
      setValidationError("Passwords do not match.");
      return;
    }

    setIsSubmitting(true);

    try {
      const res = await patientService.activatePatientAccount({
        email: emailParam,
        password,
      });

      if (res?.user && res?.token) {
        setAuth(res.user, res.token);
      }

      setIsSuccess(true);
      setTimeout(() => {
        router.push("/patient/dashboard");
      }, 1500);
    } catch (err: any) {
      setValidationError(
        err.response?.data?.message ||
          err.message ||
          "Failed to activate patient portal account. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="py-12">
        <LoadingState message="Verifying your hospital patient registration..." />
      </div>
    );
  }

  if (errorMsg || !patientData) {
    return (
      <div className="space-y-6 text-center py-4">
        <div className="w-14 h-14 rounded-full bg-error/15 text-error flex items-center justify-center mx-auto">
          <AlertCircle className="w-7 h-7" />
        </div>
        <div>
          <h2 className="font-display text-xl font-bold text-on-surface">
            Registration Link Invalid
          </h2>
          <p className="text-xs text-on-surface-variant font-data mt-2 max-w-md mx-auto leading-relaxed">
            {errorMsg || "The patient onboarding link is expired or does not match any hospital record."}
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          <Link href="/login">
            <Button variant="primary" size="sm">
              Go to Sign In
            </Button>
          </Link>
          <Link href="/signup">
            <Button variant="outline" size="sm">
              Create New Account
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  if (isSuccess) {
    return (
      <div className="space-y-6 text-center py-8">
        <div className="w-16 h-16 rounded-full bg-secondary/15 text-secondary flex items-center justify-center mx-auto shadow-inner">
          <CheckCircle2 className="w-8 h-8" />
        </div>
        <div>
          <h2 className="font-display text-2xl font-bold text-on-surface">
            Portal Activated Successfully!
          </h2>
          <p className="text-xs text-on-surface-variant font-data mt-2 max-w-sm mx-auto">
            Your patient portal credentials have been saved. Connecting you to your hospital records...
          </p>
        </div>
        <div className="pt-2">
          <Button
            variant="primary"
            size="sm"
            onClick={() => router.push("/patient/dashboard")}
            className="gap-2"
          >
            <span>Proceed to Dashboard</span>
            <ArrowRight className="w-4 h-4" />
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-secondary/10 border border-secondary/20 text-secondary text-[11px] font-bold uppercase tracking-wider mb-2 font-data">
          <Hospital className="w-3.5 h-3.5" />
          <span>Hospital Patient Onboarding</span>
        </div>
        <h1 className="font-display text-2xl font-bold text-on-surface">
          Activate Your Patient Portal
        </h1>
        <p className="text-xs text-on-surface-variant font-data mt-1">
          Welcome to the CareVia network. Set your password to access medical records, clinic appointments, and prescriptions.
        </p>
      </div>

      {/* Hospital Registration Verified Card */}
      <div className="p-4 rounded-lg bg-surface-low border border-[#e2e8f0] space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-bold text-primary uppercase tracking-wider font-data">
            Verified Facility Registration
          </span>
          <Badge variant="enrolled" className="text-[10px]">
            ACTIVE PATIENT
          </Badge>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1 text-xs">
          <div>
            <span className="text-[10px] uppercase font-bold text-on-surface-variant font-data block">
              Hospital Facility
            </span>
            <span className="font-semibold text-on-surface">
              {patientData.hospitalName}
            </span>
            {patientData.hospitalCity && (
              <span className="text-[11px] text-on-surface-variant block">
                {patientData.hospitalCity}, {patientData.hospitalState}
              </span>
            )}
          </div>

          <div>
            <span className="text-[10px] uppercase font-bold text-on-surface-variant font-data block">
              Hospital Number (MRN)
            </span>
            <span className="font-mono text-primary font-bold text-sm">
              {patientData.hospitalNumber}
            </span>
          </div>

          <div>
            <span className="text-[10px] uppercase font-bold text-on-surface-variant font-data block">
              Patient Name
            </span>
            <span className="font-semibold text-on-surface">
              {patientData.firstName} {patientData.lastName}
            </span>
          </div>

          <div>
            <span className="text-[10px] uppercase font-bold text-on-surface-variant font-data block">
              Account Email
            </span>
            <span className="font-medium text-on-surface truncate block">
              {patientData.email}
            </span>
          </div>
        </div>
      </div>

      {patientData.hasAccount ? (
        /* If user already has an active account */
        <div className="p-5 rounded-lg border border-secondary/30 bg-secondary/5 space-y-4 text-center">
          <div className="w-10 h-10 rounded-full bg-secondary/15 text-secondary flex items-center justify-center mx-auto">
            <UserCheck className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-display text-base font-bold text-on-surface">
              Account Already Active
            </h3>
            <p className="text-xs text-on-surface-variant font-data mt-1 leading-relaxed">
              Your CareVia patient portal account is already configured. Simply sign in with your password to view records from <strong>{patientData.hospitalName}</strong>.
            </p>
          </div>
          <div className="pt-2">
            <Link href="/login">
              <Button variant="primary" size="sm" className="gap-2">
                <span>Sign In to Patient Portal</span>
                <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
          </div>
        </div>
      ) : (
        /* If new patient: Set Password Form */
        <form onSubmit={handleActivate} className="space-y-4">
          {validationError && (
            <div className="p-3 rounded bg-error-container/30 border border-error/30 text-error text-xs">
              {validationError}
            </div>
          )}

          <div className="space-y-1">
            <label className="text-[11px] font-bold text-on-surface-variant uppercase tracking-wider font-data flex items-center gap-1.5">
              <Mail className="w-3.5 h-3.5 text-primary" />
              <span>Email Address</span>
            </label>
            <Input
              type="email"
              value={patientData.email}
              disabled
              className="bg-surface-low opacity-80 cursor-not-allowed font-mono text-xs"
            />
            <p className="text-[10px] text-on-surface-variant font-data">
              This email is registered with your hospital file and locked.
            </p>
          </div>

          <div className="space-y-1">
            <label className="text-[11px] font-bold text-on-surface-variant uppercase tracking-wider font-data flex items-center gap-1.5">
              <Lock className="w-3.5 h-3.5 text-primary" />
              <span>Create Password</span>
            </label>
            <div className="relative">
              <Input
                type={showPassword ? "text" : "password"}
                placeholder="Minimum 8 characters"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="pr-10"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-on-surface-variant hover:text-on-surface transition-colors"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-[11px] font-bold text-on-surface-variant uppercase tracking-wider font-data flex items-center gap-1.5">
              <Lock className="w-3.5 h-3.5 text-primary" />
              <span>Confirm Password</span>
            </label>
            <div className="relative">
              <Input
                type={showConfirmPassword ? "text" : "password"}
                placeholder="Re-enter your password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                className="pr-10"
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-on-surface-variant hover:text-on-surface transition-colors"
              >
                {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <Button
            type="submit"
            variant="primary"
            size="lg"
            className="w-full gap-2 mt-4"
            isLoading={isSubmitting}
          >
            <span>Activate Portal & Access Health Records</span>
            <ArrowRight className="w-4 h-4" />
          </Button>
        </form>
      )}

      {/* Back to Login */}
      <div className="text-center pt-2">
        <Link
          href="/login"
          className="text-xs text-on-surface-variant hover:text-primary transition-colors inline-flex items-center gap-1"
        >
          <span>Already have your password? Sign in</span>
        </Link>
      </div>
    </div>
  );
}

export default function ActivatePatientPage() {
  return (
    <Suspense
      fallback={
        <div className="py-12">
          <LoadingState message="Loading activation portal..." />
        </div>
      }
    >
      <ActivatePatientContent />
    </Suspense>
  );
}
