import React from "react";
import { ShieldAlert, CheckCircle2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface PatientSafetyBannerProps {
  fullName: string;
  ageGender?: string;
  mrn: string;
  hmoName?: string;
  hmoNumber?: string;
  hmoStatus?: string;
  allergies?: string[];
  bloodGroup?: string;
}

export const PatientSafetyBanner: React.FC<PatientSafetyBannerProps> = ({
  fullName,
  ageGender = "Adult Patient",
  mrn,
  hmoName = "Self-Pay / Cash",
  hmoNumber,
  hmoStatus = "ACTIVE",
  allergies = ["Penicillin (Anaphylaxis Risk)"],
  bloodGroup = "O+",
}) => {
  return (
    <div className="rounded border border-[#e2e8f0] border-l-4 border-l-primary bg-surface-lowest p-3.5 sm:p-4 shadow-sm">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-surface-container flex items-center justify-center font-display font-bold text-primary text-sm shrink-0 border border-[#cbd5e1]">
            {fullName
              .split(" ")
              .map((n) => n[0])
              .join("")
              .substring(0, 2)
              .toUpperCase()}
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="font-display text-sm sm:text-base font-bold text-on-surface">
                {fullName}
              </h2>
              <span className="text-xs text-on-surface-variant font-data">
                ({ageGender})
              </span>
              <Badge variant="primary" className="text-[10px] py-0">
                MRN: {mrn}
              </Badge>
            </div>
            <div className="flex items-center gap-3 text-xs text-on-surface-variant mt-0.5 flex-wrap">
              <span>Blood Group: <strong className="text-on-surface">{bloodGroup}</strong></span>
              <span>&bull;</span>
              <span>HMO: <strong className="text-on-surface">{hmoName}</strong> {hmoNumber ? `(${hmoNumber})` : ""}</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap pt-2 md:pt-0 border-t md:border-t-0 border-[#f1f5f9]">
          {allergies && allergies.length > 0 ? (
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-error/10 text-error border border-error/20 text-xs font-semibold">
              <ShieldAlert className="w-3.5 h-3.5" />
              <span>ALLERGY: {allergies.join(", ")}</span>
            </div>
          ) : (
            <div className="flex items-center gap-1 px-2 py-0.5 rounded-xl bg-secondary/10 text-secondary text-xs font-medium">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>No Known Allergies</span>
            </div>
          )}

          <Badge variant={hmoStatus === "ACTIVE" ? "enrolled" : "pending"}>
            {hmoStatus}
          </Badge>
        </div>
      </div>
    </div>
  );
};
