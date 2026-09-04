import React from "react";
import { Info, Code2 } from "lucide-react";

interface BackendGapNoticeProps {
  featureName: string;
  missingEndpoint: string;
  impactDescription: string;
  suggestedAction?: string;
}

export const BackendGapNotice: React.FC<BackendGapNoticeProps> = ({
  featureName,
  missingEndpoint,
  impactDescription,
  suggestedAction,
}) => {
  return (
    <div className="rounded border border-amber-300/60 bg-amber-50/50 p-4 text-on-surface shadow-sm">
      <div className="flex items-start gap-3">
        <div className="rounded bg-warning/15 p-1.5 text-warning shrink-0 mt-0.5">
          <Info className="w-4 h-4" />
        </div>
        <div className="space-y-1 text-xs">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-data font-bold uppercase tracking-wider text-warning">
              Backend Integration Gap
            </span>
            <span className="font-semibold text-on-surface">
              &bull; {featureName}
            </span>
          </div>
          <p className="text-on-surface-variant leading-relaxed">
            {impactDescription}
          </p>
          <div className="flex items-center gap-1.5 pt-1 text-on-surface font-mono text-[11px]">
            <Code2 className="w-3.5 h-3.5 text-on-surface-variant" />
            <span>Missing Backend Endpoint:</span>
            <code className="bg-amber-100/80 px-1.5 py-0.5 rounded font-bold text-primary">
              {missingEndpoint}
            </code>
          </div>
          {suggestedAction && (
            <p className="text-[11px] text-on-surface-variant/90 italic pt-0.5">
              Available Workaround: {suggestedAction}
            </p>
          )}
        </div>
      </div>
    </div>
  );
};
