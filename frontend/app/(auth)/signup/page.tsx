"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { signUpSchema } from "@/schemas";
import { authService } from "@/services/auth.service";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ArrowLeft } from "lucide-react";

type SignUpFormData = z.infer<typeof signUpSchema>;

export default function SignUpPage() {
  const router = useRouter();
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<SignUpFormData>({
    resolver: zodResolver(signUpSchema),
    defaultValues: {
      accountType: "PATIENT",
    },
  });

  const accountType = watch("accountType");

  const onSubmit = async (data: SignUpFormData) => {
    setIsLoading(true);
    setErrorMsg(null);
    try {
      await authService.signup(data);
      router.push(`/verify-email?email=${encodeURIComponent(data.email)}`);
    } catch (err: any) {
      setErrorMsg(err.message || "Failed to create account. Please try again.");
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
          Create an Account
        </h2>
        <p className="text-xs text-on-surface-variant font-data mt-1">
          Join CareVia to coordinate healthcare across Nigeria.
        </p>
      </div>

      {errorMsg && (
        <div className="p-3 rounded bg-error-container/30 border border-error/30 text-error text-xs">
          {errorMsg}
        </div>
      )}

      {/* Account Type Selector */}
      <div className="space-y-1.5">
        <label className="text-[11px] font-bold text-on-surface-variant uppercase tracking-wider font-data">
          Account Role
        </label>
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => setValue("accountType", "PATIENT")}
            className={`py-2 px-3 rounded text-xs font-semibold border transition-all ${
              accountType === "PATIENT"
                ? "bg-primary text-white border-primary shadow-sm"
                : "bg-surface-lowest text-on-surface border-[#cbd5e1] hover:bg-surface-low"
            }`}
          >
            Patient / Individual
          </button>
          <button
            type="button"
            onClick={() => setValue("accountType", "ORGANIZATION")}
            className={`py-2 px-3 rounded text-xs font-semibold border transition-all ${
              accountType === "ORGANIZATION"
                ? "bg-primary text-white border-primary shadow-sm"
                : "bg-surface-lowest text-on-surface border-[#cbd5e1] hover:bg-surface-low"
            }`}
          >
            Organization
          </button>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="space-y-1">
            <label className="text-[11px] font-bold text-on-surface-variant uppercase tracking-wider font-data">
              First Name
            </label>
            <Input
              placeholder="e.g. Chidi"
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
              Last Name
            </label>
            <Input
              placeholder="e.g. Nnamdi"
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

        <div className="space-y-1">
          <label className="text-[11px] font-bold text-on-surface-variant uppercase tracking-wider font-data">
            Email Address
          </label>
          <Input
            type="email"
            placeholder="chidi@example.com"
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
          <label className="text-[11px] font-bold text-on-surface-variant uppercase tracking-wider font-data">
            Password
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
          className="w-full mt-2"
          isLoading={isLoading}
        >
          Create Account
        </Button>
      </form>

      <div className="text-center text-xs text-on-surface-variant font-data">
        Already have an account?{" "}
        <Link
          href="/login"
          className="text-primary font-bold hover:underline"
        >
          Sign In
        </Link>
      </div>
    </div>
  );
}
