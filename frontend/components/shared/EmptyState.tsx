import React from "react";
import { Inbox } from "lucide-react";
import { Button } from "@/components/ui/button";

interface EmptyStateProps {
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
  icon?: React.ReactNode;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  title,
  description,
  actionLabel,
  onAction,
  icon,
}) => {
  return (
    <div className="flex flex-col items-center justify-center p-8 sm:p-12 text-center rounded border border-dashed border-outline-variant/60 bg-surface-lowest">
      <div className="w-12 h-12 rounded-full bg-surface-low flex items-center justify-center text-primary mb-4 shadow-sm">
        {icon || <Inbox className="w-6 h-6 text-on-surface-variant" />}
      </div>
      <h3 className="font-display text-base font-semibold text-on-surface mb-1">
        {title}
      </h3>
      <p className="font-sans text-xs text-on-surface-variant max-w-md mb-6 leading-relaxed">
        {description}
      </p>
      {actionLabel && onAction && (
        <Button variant="primary" size="sm" onClick={onAction}>
          {actionLabel}
        </Button>
      )}
    </div>
  );
};
