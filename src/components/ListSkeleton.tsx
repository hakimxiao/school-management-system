const SKELETON_ROWS = Array.from({ length: 8 }, (_, index) => index);

export default function ListSkeleton() {
  return (
    <div
      className="m-4 mt-2 flex-1 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:m-6 sm:mt-4 sm:p-6"
      aria-busy="true"
      aria-label="Memuat daftar"
    >
      {/* TOP BAR */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-2.5">
            <div className="h-6 w-40 animate-pulse rounded-lg bg-slate-200/90" />
            <div className="h-5 w-14 animate-pulse rounded-full bg-indigo-50" />
          </div>
          <div className="h-3.5 w-64 animate-pulse rounded-md bg-slate-100" />
        </div>
        <div className="flex w-full flex-col items-stretch gap-3 sm:w-auto sm:flex-row sm:items-center">
          <div className="h-9 w-full animate-pulse rounded-xl border border-slate-200/80 bg-slate-50 sm:w-[260px]" />
          <div className="flex items-center gap-2 self-end sm:self-auto">
            <div className="size-9 animate-pulse rounded-xl bg-slate-100" />
            <div className="size-9 animate-pulse rounded-xl bg-slate-100" />
            <div className="h-9 w-24 animate-pulse rounded-xl bg-indigo-100/80" />
          </div>
        </div>
      </div>

      {/* TABLE */}
      <div className="mt-5 overflow-hidden rounded-2xl border border-slate-200/80">
        {/* TABLE HEADER */}
        <div className="flex items-center justify-between border-b border-slate-200/80 bg-slate-50/90 px-4 py-3.5">
          <div className="h-3.5 w-28 animate-pulse rounded bg-slate-200" />
          <div className="hidden h-3.5 w-24 animate-pulse rounded bg-slate-200 md:block" />
          <div className="hidden h-3.5 w-20 animate-pulse rounded bg-slate-200 md:block" />
          <div className="hidden h-3.5 w-24 animate-pulse rounded bg-slate-200 lg:block" />
          <div className="hidden h-3.5 w-28 animate-pulse rounded bg-slate-200 lg:block" />
          <div className="h-3.5 w-16 animate-pulse rounded bg-slate-200" />
        </div>

        {/* TABLE ROWS */}
        {SKELETON_ROWS.map((row) => (
          <div
            key={row}
            className="flex items-center justify-between border-b border-slate-100 px-4 py-3.5 text-sm last:border-b-0"
          >
            <div className="flex items-center gap-3.5">
              <div className="size-10 shrink-0 animate-pulse rounded-xl bg-slate-200/80 md:hidden xl:block" />
              <div className="flex flex-col gap-2">
                <div className="h-3.5 w-32 animate-pulse rounded bg-slate-200/90" />
                <div className="h-2.5 w-40 animate-pulse rounded bg-slate-100" />
              </div>
            </div>

            <div className="hidden h-5 w-20 animate-pulse rounded-full bg-slate-100 md:block" />
            <div className="hidden h-3.5 w-24 animate-pulse rounded bg-slate-100 md:block" />
            <div className="hidden h-3.5 w-24 animate-pulse rounded bg-slate-100 lg:block" />
            <div className="hidden h-3.5 w-32 animate-pulse rounded bg-slate-100 lg:block" />

            <div className="flex items-center gap-2">
              <div className="size-8 animate-pulse rounded-xl bg-sky-50" />
              <div className="size-8 animate-pulse rounded-xl bg-rose-50" />
            </div>
          </div>
        ))}
      </div>

      {/* PAGINATION */}
      <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-4">
        <div className="h-4 w-44 animate-pulse rounded bg-slate-100" />
        <div className="flex items-center gap-1.5">
          <div className="h-8 w-24 animate-pulse rounded-xl bg-slate-100" />
          <div className="size-8 animate-pulse rounded-xl bg-indigo-100" />
          <div className="size-8 animate-pulse rounded-xl bg-slate-100" />
          <div className="h-8 w-24 animate-pulse rounded-xl bg-slate-100" />
        </div>
      </div>
    </div>
  );
}
