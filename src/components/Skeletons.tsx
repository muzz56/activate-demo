// Taller than the screen while saved state loads, so the footer stays below the fold and does not jump when the page arrives.
import { Skeleton } from './ui';

/** Placeholder shaped like an activation step: stepper, heading, two choice cards, action row. */
export function StepSkeleton() {
  return (
    <div className="mx-auto min-h-[100svh] max-w-6xl px-5 pb-16 pt-8 sm:px-6" aria-busy="true" aria-label="Loading">
      <div className="grid grid-cols-6 gap-2">
        {Array.from({ length: 6 }).map((_, i) => (
          <Skeleton key={i} className="h-1 rounded-full" />
        ))}
      </div>
      <div className="mt-12 max-w-[44rem] space-y-4">
        <Skeleton className="h-8 w-2/3 rounded-sm" />
        <Skeleton className="h-4 w-1/2 rounded-sm" />
        <Skeleton className="mt-6 h-24 rounded-lg" />
        <Skeleton className="h-24 rounded-lg" />
      </div>
    </div>
  );
}

/** Placeholder shaped like the account area: side navigation, greeting, plan banner and three cards. */
export function AccountSkeleton() {
  return (
    <div className="mx-auto min-h-[100svh] max-w-6xl px-5 pb-12 pt-6 sm:px-6 sm:pt-8" aria-busy="true" aria-label="Loading your account">
      <div className="grid gap-6 lg:grid-cols-[232px_minmax(0,1fr)] lg:gap-10">
        <div className="space-y-2">
          <div className="flex items-center gap-3 px-3 py-2">
            <Skeleton className="h-10 w-10 rounded-full" />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-4 w-28 rounded-sm" />
              <Skeleton className="h-3 w-20 rounded-sm" />
            </div>
          </div>
          <div className="hidden space-y-2 lg:block">
            {Array.from({ length: 8 }).map((_, i) => (
              <Skeleton key={i} className="h-9 rounded-sm" />
            ))}
          </div>
        </div>
        <div className="space-y-6">
          <Skeleton className="h-9 w-48 rounded-sm" />
          <Skeleton className="h-40 rounded-lg" />
          <div className="grid gap-6 md:grid-cols-[minmax(0,1fr)_300px]">
            <Skeleton className="h-64 rounded-lg" />
            <Skeleton className="h-64 rounded-lg" />
          </div>
        </div>
      </div>
    </div>
  );
}
