"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { forgotPasswordSchema } from "@/schemas";
import { authService } from "@/services/auth.service";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { KeyRound, ArrowLeft } from "lucide-react";

type ForgotFormData = z.infer<typeof forgotPasswordSchema>;

export default function ForgotPasswordPage() {
  const [resetTokenInfo, setResetTokenInfo] = useState<{ token: string; email: string } | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ForgotFormData>({
    resolver: zodResolver(forgotPasswordSchema),
  });

  const onSubmit = async (data: ForgotFormData) => {
    setIsLoading(true);
    setErrorMsg(null);
    try {
      const res = await authService.forgotPassword(data);
      setResetTokenInfo({ token: res.resetToken, email: res.email });
    } catch (err: any) {
      setErrorMsg(err.message || "No account found with this email.");
    } finally {
      setIsLoading(false);
    }
  };

  if (resetTokenInfo) {
    return (
      <div className="space-y-4">
        <h2 className="font-display text-xl font-bold text-on-surface">
          Reset Token Generated
        </h2>
        <p className="text-xs text-on-surface-variant font-data leading-relaxed">
          A password reset token was created for <strong>{resetTokenInfo.email}</strong>.
        </p>
        <div className="p-3 rounded bg-surface-low border border-[#cbd5e1] font-mono text-xs break-all text-primary">
          {resetTokenInfo.token}
        </div>
        <Link
          href={`/reset-password?token=${encodeURIComponent(resetTokenInfo.token)}`}
          className="block pt-2"
        >
          <Button variant="primary" className="w-full">
            Proceed to Reset Password
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary mb-3">
          <KeyRound className="w-5 h-5" />
        </div>
        <h2 className="font-display text-xl font-bold text-on-surface">
          Forgot Password
        </h2>
        <p className="text-xs text-on-surface-variant font-data mt-1">
          Enter your registered email to receive a password reset token.
        </p>
      </div>

      {errorMsg && (
        <div className="p-3 rounded bg-error-container/30 border border-error/30 text-error text-xs">
          {errorMsg}
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div className="space-y-1">
          <label className="text-[11px] font-bold text-on-surface-variant uppercase tracking-wider font-data">
            Email Address
          </label>
          <Input
            type="email"
            placeholder="you@domain.com"
            {...register("email")}
            error={!!errors.email}
          />
          {errors.email && (
            <p className="text-[11px] text-error font-medium">
              {errors.email.message}
            </p>
          )}
        </div>

        <Button
          type="submit"
          variant="primary"
          className="w-full"
          isLoading={isLoading}
        >
          Generate Reset Token
        </Button>
      </form>

      <div className="text-center text-xs text-on-surface-variant font-data">
        <Link
          href="/login"
          className="inline-flex items-center gap-1 text-primary font-bold hover:underline"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Sign In</span>
        </Link>
      </div>
    </div>
  );
}
