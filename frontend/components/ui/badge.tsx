import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1.5 rounded-xl px-2.5 py-0.5 font-data text-xs font-semibold tracking-wide transition-colors uppercase select-none",
  {
    variants: {
      variant: {
        enrolled:
          "bg-secondary/10 text-secondary border border-secondary/20",
        active:
          "bg-secondary/10 text-secondary border border-secondary/20",
        pending:
          "bg-warning/10 text-warning border border-warning/20",
        suspended:
          "bg-error/10 text-error border border-error/20",
        error:
          "bg-error/10 text-error border border-error/20",
        primary:
          "bg-primary-fixed text-on-primary-fixed border border-primary/20",
        neutral:
          "bg-surface-container text-on-surface-variant border border-outline-variant",
        teal:
          "bg-secondary/10 text-secondary border border-secondary/20",
        outline:
          "bg-transparent text-on-surface-variant border border-outline-variant",
      },
    },
    defaultVariants: {
      variant: "neutral",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <div className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}

export { Badge, badgeVariants };
