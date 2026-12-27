"use client";

import { getPasswordStrength } from "@/lib/password-strength";
import { cn } from "@/lib/utils";

type PasswordStrengthMeterProps = {
  id?: string;
  value: string;
  className?: string;
};

const BAR_STYLES = {
  empty: "",
  weak: "bg-destructive",
  medium: "bg-primary",
  strong: "bg-foreground",
} as const;

const LABEL_STYLES = {
  empty: "text-muted-foreground",
  weak: "text-destructive",
  medium: "text-primary",
  strong: "text-foreground",
} as const;

export function PasswordStrengthMeter({
  id,
  value,
  className,
}: PasswordStrengthMeterProps) {
  const { level, score, label, hint } = getPasswordStrength(value);

  return (
    <div id={id} className={cn("flex flex-col gap-2", className)}>
      <div className="grid grid-cols-3 gap-1" aria-hidden="true">
        {[1, 2, 3].map((step) => (
          <span
            key={step}
            className={cn(
              "h-1 rounded-sm bg-border",
              step <= score && BAR_STYLES[level],
            )}
          />
        ))}
      </div>
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 text-sm">
        <span className="text-muted-foreground">Tingkat keamanan</span>
        <span
          aria-live="polite"
          className={cn("font-medium", LABEL_STYLES[level])}
        >
          {label}
        </span>
      </div>
      <p className="text-sm text-muted-foreground">{hint}</p>
    </div>
  );
}
