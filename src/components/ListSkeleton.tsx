const SKELETON_ROWS = Array.from({ length: 8 }, (_, index) => index);

export default function ListSkeleton() {
  return (
    <div
      className="m-4 mt-0 flex-1 rounded-md bg-white p-4"
      aria-busy="true"
      aria-label="Memuat daftar"
    >
      {/* TOP BAR */}
      <div className="flex items-center justify-between gap-4">
        <div className="hidden h-6 w-32 animate-pulse rounded-md bg-slate-200 md:block" />
        <div className="flex w-full flex-col items-center gap-4 md:w-auto md:flex-row">
          <div className="h-9 w-full animate-pulse rounded-full bg-slate-100 ring-[1.5px] ring-slate-200 md:w-[234px]" />
          <div className="flex items-center gap-4 self-end">
            <div className="size-8 animate-pulse rounded-full bg-lamaYellow/70" />
            <div className="size-8 animate-pulse rounded-full bg-lamaYellow/70" />
            <div className="size-8 animate-pulse rounded-full bg-lamaYellow/70" />
          </div>
        </div>
      </div>

      {/* TABLE */}
      <div className="mt-4 w-full">
        {/* TABLE HEADER */}
        <div className="flex items-center justify-between border-b border-slate-200 py-3">
          <div className="h-4 w-24 animate-pulse rounded bg-slate-200" />
          <div className="hidden h-4 w-24 animate-pulse rounded bg-slate-200 md:block" />
          <div className="hidden h-4 w-20 animate-pulse rounded bg-slate-200 md:block" />
          <div className="hidden h-4 w-24 animate-pulse rounded bg-slate-200 lg:block" />
          <div className="hidden h-4 w-28 animate-pulse rounded bg-slate-200 lg:block" />
          <div className="h-4 w-16 animate-pulse rounded bg-slate-200" />
        </div>

        {/* TABLE ROWS */}
        {SKELETON_ROWS.map((row) => (
          <div
            key={row}
            className="flex items-center justify-between border-b border-gray-200 py-3 text-sm even:bg-slate-50"
          >
            <div className="flex items-center gap-4 px-2 py-1">
              <div className="size-10 shrink-0 animate-pulse rounded-full bg-slate-200 md:hidden xl:block" />
              <div className="flex flex-col gap-2">
                <div className="h-3.5 w-28 animate-pulse rounded bg-slate-200" />
                <div className="h-2.5 w-36 animate-pulse rounded bg-slate-100" />
              </div>
            </div>

            <div className="hidden h-3.5 w-20 animate-pulse rounded bg-slate-200 md:block" />
            <div className="hidden h-3.5 w-24 animate-pulse rounded bg-slate-100 md:block" />
            <div className="hidden h-3.5 w-24 animate-pulse rounded bg-slate-100 lg:block" />
            <div className="hidden h-3.5 w-32 animate-pulse rounded bg-slate-100 lg:block" />

            <div className="flex items-center gap-2 pr-2">
              <div className="size-7 animate-pulse rounded-full bg-lamaSky/70" />
              <div className="size-7 animate-pulse rounded-full bg-lamaPurple/70" />
            </div>
          </div>
        ))}
      </div>

      {/* PAGINATION */}
      <div className="flex items-center justify-between p-4">
        <div className="h-8 w-16 animate-pulse rounded-md bg-slate-200" />
        <div className="flex items-center gap-2">
          <div className="h-6 w-6 animate-pulse rounded-sm bg-lamaSky/70" />
          <div className="h-6 w-6 animate-pulse rounded-sm bg-slate-100" />
          <div className="h-6 w-6 animate-pulse rounded-sm bg-slate-100" />
        </div>
        <div className="h-8 w-16 animate-pulse rounded-md bg-slate-200" />
      </div>
    </div>
  );
}
