import React from "react";
import { ShieldCheck, Award } from "lucide-react";

interface GovernanceBadgeProps {
  score?: number; // e.g. 98%
  standardName?: string;
  isStewardshipCompliant?: boolean;
}

export const GovernanceBadge: React.FC<GovernanceBadgeProps> = ({
  score = 98.4,
  standardName = "WHO & NHIA Clinical Quality Standard",
  isStewardshipCompliant = true,
}) => {
  return (
    <div className="flex items-center gap-3 rounded border border-secondary/20 bg-secondary/5 px-3 py-2 text-xs text-on-surface">
      <div className="w-8 h-8 rounded-full bg-secondary/15 flex items-center justify-center text-secondary shrink-0">
        {isStewardshipCompliant ? (
          <ShieldCheck className="w-4 h-4" />
        ) : (
          <Award className="w-4 h-4" />
        )}
      </div>
      <div>
        <div className="flex items-center gap-2">
          <strong className="font-semibold text-secondary">
            {score}% Clinical Compliance
          </strong>
          <span className="text-[10px] rounded px-1.5 py-0.2 bg-secondary/20 font-bold text-secondary uppercase font-data">
            Audited
          </span>
        </div>
        <div className="text-[11px] text-on-surface-variant leading-tight">
          {standardName}
        </div>
      </div>
    </div>
  );
};
