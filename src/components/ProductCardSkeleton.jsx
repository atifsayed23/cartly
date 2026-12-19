export function ProductCardSkeleton() {
  return (
    <div
      className="flex flex-col overflow-hidden rounded-2xl border border-neutral-200 bg-white"
      aria-hidden="true"
    >
      <div className="aspect-[4/5] w-full animate-pulse bg-neutral-200" />
      <div className="flex flex-1 flex-col gap-3 p-4">
        <div className="h-3 w-20 animate-pulse rounded bg-neutral-200" />
        <div className="h-5 w-4/5 animate-pulse rounded bg-neutral-200" />
        <div className="flex items-center gap-2">
          <div className="h-5 w-16 animate-pulse rounded bg-neutral-200" />
          <div className="h-4 w-12 animate-pulse rounded bg-neutral-200" />
          <div className="h-4 w-14 animate-pulse rounded bg-neutral-200" />
        </div>
        <div className="mt-1 flex gap-2">
          <div className="h-9 w-12 animate-pulse rounded-lg bg-neutral-200" />
          <div className="h-9 w-12 animate-pulse rounded-lg bg-neutral-200" />
          <div className="h-9 w-12 animate-pulse rounded-lg bg-neutral-200" />
        </div>
        <div className="mt-auto h-11 w-full animate-pulse rounded-xl bg-neutral-200" />
      </div>
    </div>
  );
}
