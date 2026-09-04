"use client";

import React, { useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { resetPasswordSchema } from "@/schemas";
import { authService } from "@/services/auth.service";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { CheckCircle2, Lock } from "lucide-react";
import { LoadingState } from "@/components/shared/LoadingState";

type ResetFormData = z.infer<typeof resetPasswordSchema>;

function ResetPasswordForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const tokenParam = searchParams.get("token") || "";

  const [isSuccess, setIsSuccess] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ResetFormData>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: {
      token: tokenParam,
    },
  });

  const onSubmit = async (data: ResetFormData) => {
    setIsLoading(true);
    setErrorMsg(null);
    try {
      await authService.resetPassword(data);
      setIsSuccess(true);
    } catch (err: any) {
      setErrorMsg(err.message || "Failed to reset password. The token may be expired.");
    } finally {
      setIsLoading(false);
    }
  };

  if (isSuccess) {
    return (
      <div className="text-center space-y-4">
        <div className="w-12 h-12 rounded-full bg-secondary/15 flex items-center justify-center text-secondary mx-auto">
          <CheckCircle2 className="w-6 h-6" />
        </div>
        <h2 className="font-display text-xl font-bold text-on-surface">
          Password Updated
        </h2>
        <p className="text-xs text-on-surface-variant font-data leading-relaxed">
          Your password has been reset successfully. Please log in with your new credentials.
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
          <Lock className="w-5 h-5" />
        </div>
        <h2 className="font-display text-xl font-bold text-on-surface">
          Set New Password
        </h2>
        <p className="text-xs text-on-surface-variant font-data mt-1">
          Provide your token and choose a secure new password.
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
            Reset Token
          </label>
          <Input
            placeholder="Reset token string"
            className="font-mono text-xs"
            {...register("token")}
            error={!!errors.token}
          />
          {errors.token && (
            <p className="text-[11px] text-error font-medium">
              {errors.token.message}
            </p>
          )}
        </div>

        <div className="space-y-1">
          <label className="text-[11px] font-bold text-on-surface-variant uppercase tracking-wider font-data">
            New Password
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

        <Button
          type="submit"
          variant="primary"
          className="w-full"
          isLoading={isLoading}
        >
          Reset Password
        </Button>
      </form>
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<LoadingState message="Preparing password reset..." />}>
      <ResetPasswordForm />
    </Suspense>
  );
}
