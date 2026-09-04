"use client";

import React, { useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Activity, ShieldCheck, Building2, Users, ArrowRight } from "lucide-react";
import { useAuthStore } from "@/store/auth.store";
import { useWorkspaceStore } from "@/store/workspace.store";
import { Button } from "@/components/ui/button";

export default function HomePage() {
  const router = useRouter();
  const { user, isAuthenticated, isLoading } = useAuthStore();
  const { activeWorkspace } = useWorkspaceStore();

  useEffect(() => {
    if (!isLoading && isAuthenticated) {
      if (activeWorkspace?.organizationType === "HOSPITAL") {
        router.push("/hospital/dashboard");
      } else if (activeWorkspace?.organizationType === "HMO") {
        router.push("/hmo/dashboard");
      } else if (activeWorkspace?.organizationType === "EMPLOYER") {
        router.push("/employer/dashboard");
      } else if (user?.accountType === "ORGANIZATION") {
        router.push("/workspaces");
      } else {
        router.push("/patient/dashboard");
      }
    }
  }, [isAuthenticated, isLoading, activeWorkspace, user, router]);

  return (
    <main className="min-h-screen bg-surface flex flex-col justify-between">
      {/* Header */}
      <header className="border-b border-[#e2e8f0] bg-surface-lowest px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div>
            <h1 className="font-display font-bold text-xl text-primary tracking-tight">
              CareVia
            </h1>
            <p className="text-[10px] text-on-surface-variant font-data tracking-wider uppercase">
              Nigerian Healthcare Coordination
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Link href="/login">
            <Button variant="secondary" size="sm">
              Sign In
            </Button>
          </Link>
          <Link href="/signup">
            <Button variant="primary" size="sm">
              Get Started
            </Button>
          </Link>
        </div>
      </header>

      {/* Hero Content */}
      <div className="max-w-4xl mx-auto px-6 py-16 text-center space-y-8">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-semibold font-data">
          <span className="w-2 h-2 rounded-full bg-secondary animate-pulse" />
          Clinical Precision &bull; Seamless Coordination
        </div>

        <h2 className="font-display text-3xl sm:text-5xl font-extrabold text-on-surface tracking-tight leading-tight">
          Unifying Healthcare for Patients, Hospitals, HMOs & Employers.
        </h2>

        <p className="text-sm sm:text-base text-on-surface-variant max-w-2xl mx-auto leading-relaxed">
          CareVia connects the Nigerian healthcare ecosystem with real-time HMO
          eligibility verification, clinical consultations, password-secured
          e-prescriptions, and corporate employer partnership management.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          <Link href="/signup">
            <Button variant="primary" size="lg" className="gap-2 w-full sm:w-auto">
              <span>Create an Account</span>
              <ArrowRight className="w-4 h-4" />
            </Button>
          </Link>
          <Link href="/login">
            <Button variant="secondary" size="lg" className="w-full sm:w-auto">
              Sign In to Your Workspace
            </Button>
          </Link>
        </div>

        {/* 4 Pillars Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-12 text-left">
          <div className="p-5 rounded bg-surface-lowest border border-[#e2e8f0] shadow-sm space-y-2">
            <div className="w-8 h-8 rounded bg-primary/10 flex items-center justify-center text-primary">
              <Users className="w-4 h-4" />
            </div>
            <h3 className="font-display font-semibold text-sm text-on-surface">
              Patients
            </h3>
            <p className="text-xs text-on-surface-variant leading-relaxed">
              Book consultations, view active hospital registrations, and track signed e-prescriptions.
            </p>
          </div>

          <div className="p-5 rounded bg-surface-lowest border border-[#e2e8f0] shadow-sm space-y-2">
            <div className="w-8 h-8 rounded bg-secondary/10 flex items-center justify-center text-secondary">
              <Activity className="w-4 h-4" />
            </div>
            <h3 className="font-display font-semibold text-sm text-on-surface">
              Hospitals
            </h3>
            <p className="text-xs text-on-surface-variant leading-relaxed">
              Instant HMO eligibility checks, clinical diagnosis recording, and secure prescription signing.
            </p>
          </div>

          <div className="p-5 rounded bg-surface-lowest border border-[#e2e8f0] shadow-sm space-y-2">
            <div className="w-8 h-8 rounded bg-warning/10 flex items-center justify-center text-warning">
              <ShieldCheck className="w-4 h-4" />
            </div>
            <h3 className="font-display font-semibold text-sm text-on-surface">
              HMOs
            </h3>
            <p className="text-xs text-on-surface-variant leading-relaxed">
              Manage tiered health plans, expand hospital provider networks, and enroll corporate beneficiaries.
            </p>
          </div>

          <div className="p-5 rounded bg-surface-lowest border border-[#e2e8f0] shadow-sm space-y-2">
            <div className="w-8 h-8 rounded bg-primary/10 flex items-center justify-center text-primary">
              <Building2 className="w-4 h-4" />
            </div>
            <h3 className="font-display font-semibold text-sm text-on-surface">
              Employers
            </h3>
            <p className="text-xs text-on-surface-variant leading-relaxed">
              Receive and respond to corporate HMO partnership requests to provide coverage for staff.
            </p>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="border-t border-[#e2e8f0] bg-surface-lowest py-6 px-6 text-center text-xs text-on-surface-variant font-data">
        CareVia Health &bull; Live MVP Connected to http://localhost:8030/api/v1
      </footer>
    </main>
  );
}
