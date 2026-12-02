"use client";

export default function ListSkeleton() {
  return (
    <main
      className="flex-1 space-y-6 p-4 sm:p-6"
      aria-busy="true"
      aria-label="Memuat daftar"
    >
      <div className="h-8 w-48 animate-pulse rounded-lg bg-slate-200" />

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="h-10 w-64 animate-pulse rounded-full bg-white shadow-sm" />
        <div className="flex gap-3">
          <div className="h-10 w-10 animate-pulse rounded-full bg-white shadow-sm" />
          <div className="h-10 w-10 animate-pulse rounded-full bg-white shadow-sm" />
        </div>
      </div>

      <div className="overflow-hidden rounded-xl bg-white shadow-sm">
        <div className="hidden h-12 animate-pulse bg-slate-100 md:block" />
        {Array.from({ length: 7 }, (_, index) => (
          <div
            key={index}
            className="flex h-[68px] animate-pulse items-center gap-4 border-b border-slate-100 px-4 last:border-b-0"
          >
            <div className="size-10 shrink-0 rounded-full bg-slate-200" />
            <div className="h-3 w-1/4 rounded bg-slate-200" />
            <div className="hidden h-3 w-1/6 rounded bg-slate-100 sm:block" />
            <div className="hidden h-3 w-1/5 rounded bg-slate-100 md:block" />
            <div className="hidden h-3 w-1/6 rounded bg-slate-100 lg:block" />
          </div>
        ))}
      </div>

      <div className="flex justify-end">
        <div className="h-9 w-40 animate-pulse rounded-lg bg-white shadow-sm" />
      </div>
    </main>
  );
}
