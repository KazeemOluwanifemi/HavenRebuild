import React from "react";
import { AlertCircle, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";

interface ErrorStateProps {
  message?: string;
  onRetry?: () => void;
}

export const ErrorState: React.FC<ErrorStateProps> = ({
  message = "An unexpected error occurred while communicating with the CareVia backend.",
  onRetry,
}) => {
  return (
    <div className="flex flex-col items-center justify-center p-8 text-center rounded border border-error/20 bg-error-container/30">
      <div className="w-10 h-10 rounded-full bg-error/10 flex items-center justify-center text-error mb-3">
        <AlertCircle className="w-5 h-5" />
      </div>
      <h3 className="font-display text-sm font-semibold text-error mb-1">
        Communication Error
      </h3>
      <p className="font-sans text-xs text-on-surface-variant max-w-sm mb-4 leading-relaxed">
        {message}
      </p>
      {onRetry && (
        <Button variant="outline" size="sm" onClick={onRetry} className="gap-1.5 text-xs">
          <RefreshCw className="w-3.5 h-3.5" />
          Retry Request
        </Button>
      )}
    </div>
  );
};
