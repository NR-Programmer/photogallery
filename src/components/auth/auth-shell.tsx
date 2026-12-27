import type { ReactNode } from "react";

import { Container } from "@/components/layout/container";
import { Skeleton } from "@/components/ui/skeleton";

type AuthShellProps = {
  title: string;
  description: string;
  children: ReactNode;
};

export function AuthShell({ title, description, children }: AuthShellProps) {
  return (
    <main className="flex-1">
      <Container className="grid gap-8 py-8 md:grid-cols-12 md:gap-8 md:py-section">
        <div className="md:col-span-6">
          <h1 className="font-display text-5xl leading-[0.95] tracking-tight sm:text-6xl md:text-7xl">
            {title}
          </h1>
          <p className="mt-4 max-w-[42ch] text-base leading-relaxed text-muted-foreground sm:mt-6 sm:text-lg">
            {description}
          </p>
        </div>
        <div className="md:col-span-5 md:col-start-8 md:self-center">
          {children}
        </div>
      </Container>
    </main>
  );
}

export function AuthFormSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="flex flex-col gap-5 rounded-xl bg-card p-6 md:p-8"
    >
      <Skeleton className="h-9 w-1/2" />
      <Skeleton className="h-5 w-4/5" />
      <div className="mt-2 flex flex-col gap-2">
        <Skeleton className="h-4 w-16" />
        <Skeleton className="h-11 w-full md:h-10" />
      </div>
      <div className="flex flex-col gap-2">
        <Skeleton className="h-4 w-24" />
        <Skeleton className="h-11 w-full md:h-10" />
      </div>
      <Skeleton className="mt-2 h-12 w-full" />
    </div>
  );
}
