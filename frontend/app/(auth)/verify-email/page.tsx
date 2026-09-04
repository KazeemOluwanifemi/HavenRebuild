"use client";

import React, { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { verifyEmailSchema } from "@/schemas";
import { authService } from "@/services/auth.service";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { CheckCircle2, Mail, RefreshCw, Clock } from "lucide-react";
import { LoadingState } from "@/components/shared/LoadingState";

type VerifyFormData = z.infer<typeof verifyEmailSchema>;

function VerifyEmailForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const emailParam = searchParams.get("email") || "";

  const [email, setEmail] = useState(emailParam);
  const [isSuccess, setIsSuccess] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // Resend state with 60s cooldown
  const [countdown, setCountdown] = useState<number>(emailParam ? 60 : 0);
  const [isResending, setIsResending] = useState(false);
  const [resendNotice, setResendNotice] = useState<string | null>(null);
  const [resendError, setResendError] = useState<string | null>(null);

  // Countdown timer effect
  useEffect(() => {
    if (countdown <= 0) return;
    const timer = setInterval(() => {
      setCountdown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [countdown]);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<VerifyFormData>({
    resolver: zodResolver(verifyEmailSchema),
    defaultValues: {
      email: emailParam,
    },
  });

  useEffect(() => {
    if (emailParam) {
      setEmail(emailParam);
      setValue("email", emailParam);
    }
  }, [emailParam, setValue]);

  const onSubmit = async (data: VerifyFormData) => {
    setIsLoading(true);
    setErrorMsg(null);
    setResendNotice(null);
    try {
      await authService.verifyEmail({
        token: data.token,
        email: email || data.email,
      });
      setIsSuccess(true);
    } catch (err: any) {
      setErrorMsg(err.message || "Invalid or expired verification code.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleResendToken = async () => {
    if (!email.trim()) {
      setResendError("Please provide your email address to receive a new code.");
      return;
    }
    if (countdown > 0) return;

    setIsResending(true);
    setResendError(null);
    setResendNotice(null);
    try {
      const res = await authService.resendVerification({ email: email.trim() });
      setResendNotice(res.message || "A new 6-digit verification code has been dispatched to your email.");
      setCountdown(60); // 60 seconds cooldown
    } catch (err: any) {
      // If backend returned wait remaining time
      const msg = err.message || "Failed to resend verification code.";
      setResendError(msg);
      const match = msg.match(/wait (\d+) seconds/i);
      if (match && match[1]) {
        setCountdown(parseInt(match[1], 10));
      }
    } finally {
      setIsResending(false);
    }
  };

  if (isSuccess) {
    return (
      <div className="text-center space-y-4">
        <div className="w-12 h-12 rounded-full bg-secondary/15 flex items-center justify-center text-secondary mx-auto">
          <CheckCircle2 className="w-6 h-6" />
        </div>
        <h2 className="font-display text-xl font-bold text-on-surface">
          Email Verified Successfully
        </h2>
        <p className="text-xs text-on-surface-variant font-data leading-relaxed">
          Your email address has been confirmed. You can now sign in to your CareVia account.
        </p>
        <Link href="/login" className="block pt-2">
          <Button variant="primary" className="w-full">
            Proceed to Sign In
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary mb-3">
          <Mail className="w-5 h-5" />
        </div>
        <h2 className="font-display text-xl font-bold text-on-surface">
          Verify Your Email
        </h2>
        <p className="text-xs text-on-surface-variant font-data mt-1 leading-relaxed">
          Enter the 6-digit verification code sent to{" "}
          {email ? (
            <strong className="text-on-surface font-semibold">{email}</strong>
          ) : (
            "your inbox"
          )}.
        </p>
      </div>

      {errorMsg && (
        <div className="p-3 rounded bg-error-container/30 border border-error/30 text-error text-xs">
          {errorMsg}
        </div>
      )}

      {resendNotice && (
        <div className="p-3 rounded bg-secondary/10 border border-secondary/30 text-secondary text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{resendNotice}</span>
        </div>
      )}

      {resendError && (
        <div className="p-3 rounded bg-error-container/30 border border-error/30 text-error text-xs">
          {resendError}
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        {!emailParam && (
          <div className="space-y-1">
            <label className="text-[11px] font-bold text-on-surface-variant uppercase tracking-wider font-data">
              Email Address
            </label>
            <Input
              type="email"
              placeholder="you@domain.com"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setValue("email", e.target.value);
              }}
            />
          </div>
        )}

        <div className="space-y-1">
          <label className="text-[11px] font-bold text-on-surface-variant uppercase tracking-wider font-data">
            Verification Code
          </label>
          <Input
            placeholder="e.g. 849201"
            className="text-center font-mono tracking-widest text-base"
            maxLength={6}
            {...register("token")}
            error={!!errors.token}
          />
          {errors.token && (
            <p className="text-[11px] text-error font-medium">
              {errors.token.message}
            </p>
          )}
        </div>

        <Button
          type="submit"
          variant="primary"
          className="w-full"
          isLoading={isLoading}
        >
          Verify Code
        </Button>
      </form>

      {/* Resend Token Action with 60-Second Cooldown */}
      <div className="pt-2 border-t border-[#f1f5f9] space-y-3">
        <div className="flex items-center justify-between text-xs">
          <span className="text-on-surface-variant font-data">
            Didn&apos;t receive the code?
          </span>

          <button
            type="button"
            onClick={handleResendToken}
            disabled={countdown > 0 || isResending}
            className={`font-semibold text-xs inline-flex items-center gap-1.5 transition-colors ${
              countdown > 0 || isResending
                ? "text-on-surface-variant/50 cursor-not-allowed"
                : "text-primary hover:underline cursor-pointer"
            }`}
          >
            {isResending ? (
              <>
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                <span>Sending...</span>
              </>
            ) : countdown > 0 ? (
              <>
                <Clock className="w-3.5 h-3.5 text-on-surface-variant/60" />
                <span>Resend in {countdown}s</span>
              </>
            ) : (
              <>
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Resend Verification Code</span>
              </>
            )}
          </button>
        </div>

        {countdown > 0 && (
          <p className="text-[11px] text-on-surface-variant font-data italic text-right">
            Security policy: A new token can only be requested every 60 seconds.
          </p>
        )}
      </div>

      <div className="text-center text-xs text-on-surface-variant font-data">
        Already verified?{" "}
        <Link href="/login" className="text-primary font-bold hover:underline">
          Sign In
        </Link>
      </div>
    </div>
  );
}

export default function VerifyEmailPage() {
  return (
    <Suspense fallback={<LoadingState message="Preparing verification..." />}>
      <VerifyEmailForm />
    </Suspense>
  );
}
