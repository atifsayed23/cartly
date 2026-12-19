export function ProductCardSkeleton() {
  return (
    <div
      className="flex flex-col border-2 border-neutral-200 bg-[#fbf7f0]"
      aria-hidden="true"
    >
      <div className="aspect-square w-full animate-pulse bg-neutral-200" />
      <div className="flex flex-1 flex-col gap-3 p-3.5">
        <div className="h-3 w-20 animate-pulse bg-neutral-200" />
        <div className="h-5 w-4/5 animate-pulse bg-neutral-200" />
        <div className="flex items-center gap-2">
          <div className="h-5 w-16 animate-pulse bg-neutral-200" />
          <div className="h-4 w-12 animate-pulse bg-neutral-200" />
          <div className="h-4 w-14 animate-pulse bg-neutral-200" />
        </div>
        <div className="mt-1 flex gap-1.5">
          <div className="h-8 w-11 animate-pulse bg-neutral-200" />
          <div className="h-8 w-11 animate-pulse bg-neutral-200" />
          <div className="h-8 w-11 animate-pulse bg-neutral-200" />
        </div>
        <div className="mt-auto h-11 w-full animate-pulse rounded-full bg-neutral-200" />
      </div>
    </div>
  );
}
