import { cn } from "@/lib/utils";

export const Skeleton = ({ className }: { className?: string }) => (
  <div aria-hidden className={cn("skeleton", className)} />
);

export const TripCardSkeleton = () => (
  <div className="surface-card overflow-hidden">
    <Skeleton className="aspect-[4/3] w-full rounded-none" />
    <div className="flex flex-col gap-3 p-5">
      <Skeleton className="h-5 w-3/4" />
      <Skeleton className="h-4 w-1/2" />
      <Skeleton className="h-4 w-1/3" />
    </div>
  </div>
);

export const TripGridSkeleton = ({ count = 8 }: { count?: number }) => (
  <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
    {Array.from({ length: count }, (_, index) => (
      <TripCardSkeleton key={index} />
    ))}
  </div>
);
