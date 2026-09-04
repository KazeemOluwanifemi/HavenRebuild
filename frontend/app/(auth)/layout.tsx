import React from "react";
import Link from "next/link";
import { ShieldCheck, HeartPulse } from "lucide-react";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-surface flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      {/* Brand Header */}
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center mb-6">
        <Link href="/" className="inline-flex items-center justify-center mb-3">
          <span className="font-display font-bold text-3xl text-primary tracking-tight">
            CareVia
          </span>
        </Link>
        <p className="text-xs text-on-surface-variant font-data uppercase tracking-wider">
          Nigerian Healthcare Coordination System
        </p>
      </div>

      {/* Auth Container Card */}
      <div className="sm:mx-auto sm:w-full sm:max-w-md px-4 sm:px-0">
        <div className="bg-surface-lowest py-8 px-6 sm:px-10 rounded-lg border border-[#e2e8f0] shadow-xl space-y-6">
          {children}
        </div>

        {/* Security & Clinical Notice */}
        <div className="mt-6 flex items-center justify-center gap-2 text-[11px] text-on-surface-variant font-data">
          <ShieldCheck className="w-4 h-4 text-secondary" />
          <span>Encrypted Session &bull; Clinical Precision Governance</span>
        </div>
      </div>
    </div>
  );
}
