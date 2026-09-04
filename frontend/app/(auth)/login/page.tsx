"use client";

import React, { useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { loginSchema } from "@/schemas";
import { authService } from "@/services/auth.service";
import { useAuthStore } from "@/store/auth.store";
import { useWorkspaceStore } from "@/store/workspace.store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { LoadingState } from "@/components/shared/LoadingState";
import { ArrowLeft } from "lucide-react";

type LoginFormData = z.infer<typeof loginSchema>;

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectPath = searchParams.get("redirect");

  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const { setAuth } = useAuthStore();
  const { fetchWorkspaces } = useWorkspaceStore();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data: LoginFormData) => {
    setIsLoading(true);
    setErrorMsg(null);
    try {
      const { user, token } = await authService.login(data);
      setAuth(user, token);

      const workspaces = await fetchWorkspaces();

      if (redirectPath) {
        router.push(redirectPath);
        return;
      }

      if (workspaces.length > 0) {
        const primaryWs = workspaces[0];
        if (primaryWs.organizationType === "HOSPITAL") {
          router.push("/hospital/dashboard");
        } else if (primaryWs.organizationType === "HMO") {
          router.push("/hmo/dashboard");
        } else if (primaryWs.organizationType === "EMPLOYER") {
          router.push("/employer/dashboard");
        } else {
          router.push("/workspaces");
        }
      } else if (user.accountType === "ORGANIZATION") {
        router.push("/workspaces");
      } else {
        router.push("/patient/dashboard");
      }
    } catch (err: any) {
      setErrorMsg(err.message || "Invalid email or password.");
    } finally {
      setIsLoading(false);
    }
  };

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
          Sign In to CareVia
        </h2>
        <p className="text-xs text-on-surface-variant font-data mt-1">
          Access your clinical, HMO, employer, or patient dashboard.
        </p>
      </div>

      {errorMsg && (
        <div className="p-3 rounded bg-error-container/30 border border-error/30 text-error text-xs font-medium">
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

        <div className="space-y-1">
          <div className="flex items-center justify-between">
            <label className="text-[11px] font-bold text-on-surface-variant uppercase tracking-wider font-data">
              Password
            </label>
            <Link
              href="/forgot-password"
              className="text-xs text-primary hover:underline font-semibold font-data"
            >
              Forgot password?
            </Link>
          </div>
          <Input
            type="password"
            placeholder="••••••••"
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
          className="w-full mt-2"
          isLoading={isLoading}
        >
          Sign In
        </Button>
      </form>

      <div className="text-center text-xs text-on-surface-variant font-data">
        Don&apos;t have an account yet?{" "}
        <Link
          href="/signup"
          className="text-primary font-bold hover:underline"
        >
          Create an Account
        </Link>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<LoadingState message="Preparing sign in..." />}>
      <LoginForm />
    </Suspense>
  );
}
