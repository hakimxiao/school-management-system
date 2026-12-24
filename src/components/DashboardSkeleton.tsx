const USER_CARDS = [0, 1, 2, 3];
const CALENDAR_CELLS = Array.from({ length: 35 }, (_, index) => index);
const ATTENDANCE_BARS = [62, 74, 58, 70, 48];
const SCHEDULE_DAYS = [0, 1, 2, 3, 4];
const SCHEDULE_HOURS = Array.from({ length: 8 }, (_, index) => index);
const SHORTCUT_WIDTHS = ["w-28", "w-32", "w-24", "w-28", "w-32"];

function EventCalendarSkeleton() {
  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
      <div className="mb-4 flex items-center justify-between">
        <div className="size-8 animate-pulse rounded-xl bg-slate-100" />
        <div className="h-5 w-32 animate-pulse rounded-lg bg-slate-200/80" />
        <div className="size-8 animate-pulse rounded-xl bg-slate-100" />
      </div>

      <div className="grid grid-cols-7 gap-2">
        {CALENDAR_CELLS.map((cell) => (
          <div
            key={cell}
            className="mx-auto size-8 animate-pulse rounded-xl bg-slate-100"
          />
        ))}
      </div>

      <div className="my-5 flex items-center justify-between border-t border-slate-100 pt-4">
        <div className="h-5 w-28 animate-pulse rounded-lg bg-slate-200/80" />
        <div className="h-4 w-16 animate-pulse rounded bg-slate-100" />
      </div>

      <div className="flex flex-col gap-3">
        {[0, 1, 2].map((item) => (
          <div
            key={item}
            className="rounded-xl border border-slate-200/75 border-l-4 border-l-indigo-300 bg-slate-50/50 p-4"
          >
            <div className="flex items-center justify-between">
              <div className="h-4 w-32 animate-pulse rounded bg-slate-200/80" />
              <div className="h-5 w-20 animate-pulse rounded-full bg-slate-100" />
            </div>
            <div className="mt-2.5 h-3 w-full animate-pulse rounded bg-slate-100" />
          </div>
        ))}
      </div>
    </div>
  );
}

function AnnouncementsSkeleton() {
  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <div className="h-5 w-36 animate-pulse rounded-lg bg-slate-200/80" />
        <div className="h-4 w-20 animate-pulse rounded bg-slate-100" />
      </div>

      <div className="mt-4 flex flex-col gap-3">
        {[0, 1, 2].map((index) => (
          <div
            key={index}
            className="rounded-xl border border-slate-100 bg-slate-50/70 p-4"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="h-4 w-36 animate-pulse rounded bg-slate-200/80" />
              <div className="h-5 w-20 animate-pulse rounded-full bg-white" />
            </div>
            <div className="mt-2.5 h-3 w-full animate-pulse rounded bg-slate-200/60" />
            <div className="mt-1.5 h-3 w-3/4 animate-pulse rounded bg-slate-200/60" />
          </div>
        ))}
      </div>
    </div>
  );
}

function ScheduleSkeleton({
  heightClass = "h-[740px]",
}: {
  heightClass?: string;
}) {
  return (
    <div
      className={`flex flex-col rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm ${heightClass}`}
    >
      <div className="mb-4 flex items-center justify-between">
        <div className="h-6 w-44 animate-pulse rounded-lg bg-slate-200/80" />
        <div className="flex items-center gap-1.5 rounded-xl bg-slate-100 p-1">
          <div className="h-7 w-24 animate-pulse rounded-lg bg-white" />
          <div className="h-7 w-16 animate-pulse rounded-lg bg-slate-200/50" />
        </div>
      </div>

      <div className="flex flex-1 gap-3 overflow-hidden rounded-2xl border border-slate-200/70 p-3">
        <div className="flex w-16 flex-col justify-between py-2">
          {SCHEDULE_HOURS.map((hour) => (
            <div
              key={hour}
              className="h-3 w-12 animate-pulse rounded bg-slate-200/80"
            />
          ))}
        </div>

        <div className="grid flex-1 grid-cols-5 gap-2.5">
          {SCHEDULE_DAYS.map((day) => (
            <div
              key={day}
              className="flex flex-col gap-3 rounded-xl bg-slate-50/70 p-2"
            >
              <div className="h-20 animate-pulse rounded-xl bg-sky-50" />
              <div className="h-24 animate-pulse rounded-xl bg-indigo-50/70" />
              <div className="h-20 animate-pulse rounded-xl bg-amber-50/70" />
              <div className="h-20 animate-pulse rounded-xl bg-emerald-50/70" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function PerformanceSkeleton() {
  return (
    <div className="relative h-80 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <div className="h-5 w-32 animate-pulse rounded-lg bg-slate-200/80" />
        <div className="h-5 w-16 animate-pulse rounded-full bg-slate-100" />
      </div>
      <div className="mt-10 flex justify-center">
        <div className="h-24 w-48 animate-pulse rounded-t-full border-[18px] border-b-0 border-indigo-200/70" />
      </div>
      <div className="mt-4 flex flex-col items-center gap-2">
        <div className="h-7 w-14 animate-pulse rounded-lg bg-slate-200/80" />
        <div className="h-3 w-28 animate-pulse rounded bg-slate-100" />
        <div className="mt-3 h-4 w-44 animate-pulse rounded bg-slate-100" />
      </div>
    </div>
  );
}

export function AdminDashboardSkeleton() {
  return (
    <div
      className="flex flex-col gap-6 p-4 sm:p-6 lg:flex-row"
      aria-busy="true"
      aria-label="Memuat dashboard admin"
    >
      {/* LEFT */}
      <div className="flex w-full flex-col gap-6 lg:w-2/3">
        {/* USER CARDS */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {USER_CARDS.map((card) => (
            <div
              key={card}
              className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <div className="h-5 w-20 animate-pulse rounded-full bg-slate-100" />
                <div className="size-10 animate-pulse rounded-xl bg-indigo-50" />
              </div>
              <div className="mt-4 h-8 w-20 animate-pulse rounded-lg bg-slate-200/80" />
              <div className="mt-2 h-3.5 w-24 animate-pulse rounded bg-slate-100" />
            </div>
          ))}
        </div>

        {/* MIDDLE CHARTS */}
        <div className="flex flex-col gap-6 lg:flex-row">
          {/* COUNT CHART */}
          <div className="flex h-[450px] w-full flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm lg:w-1/3">
            <div className="flex items-center justify-between">
              <div className="h-5 w-28 animate-pulse rounded-lg bg-slate-200/80" />
              <div className="h-5 w-16 animate-pulse rounded-full bg-slate-100" />
            </div>
            <div className="mx-auto size-44 animate-pulse rounded-full border-[20px] border-sky-100" />
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-slate-50 p-3">
                <div className="h-4 w-14 animate-pulse rounded bg-slate-200" />
                <div className="mt-1.5 h-3 w-20 animate-pulse rounded bg-slate-100" />
              </div>
              <div className="rounded-xl bg-slate-50 p-3">
                <div className="h-4 w-14 animate-pulse rounded bg-slate-200" />
                <div className="mt-1.5 h-3 w-20 animate-pulse rounded bg-slate-100" />
              </div>
            </div>
          </div>

          {/* ATTENDANCE CHART */}
          <div className="flex h-[450px] w-full flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm lg:w-2/3">
            <div className="flex items-center justify-between">
              <div className="h-5 w-32 animate-pulse rounded-lg bg-slate-200/80" />
              <div className="flex gap-2">
                <div className="h-5 w-16 animate-pulse rounded-full bg-indigo-50" />
                <div className="h-5 w-16 animate-pulse rounded-full bg-amber-50" />
              </div>
            </div>
            <div className="flex h-64 items-end justify-around gap-4 border-b border-slate-100 px-4 pb-2">
              {ATTENDANCE_BARS.map((height, index) => (
                <div key={index} className="flex items-end gap-2">
                  <div
                    style={{ height: `${height}%` }}
                    className="w-4 animate-pulse rounded-t-lg bg-indigo-200/70"
                  />
                  <div
                    style={{ height: `${Math.max(25, height - 22)}%` }}
                    className="w-4 animate-pulse rounded-t-lg bg-amber-200/70"
                  />
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* BOTTOM CHART */}
        <div className="flex h-[500px] w-full flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div className="h-5 w-36 animate-pulse rounded-lg bg-slate-200/80" />
            <div className="flex gap-3">
              <div className="h-5 w-24 animate-pulse rounded-full bg-emerald-50" />
              <div className="h-5 w-24 animate-pulse rounded-full bg-rose-50" />
            </div>
          </div>
          <div className="h-[380px] w-full animate-pulse rounded-xl bg-slate-50" />
        </div>
      </div>

      {/* RIGHT */}
      <div className="flex w-full flex-col gap-6 lg:w-1/3">
        <EventCalendarSkeleton />
        <AnnouncementsSkeleton />
      </div>
    </div>
  );
}

export function StudentDashboardSkeleton() {
  return (
    <div
      className="flex flex-col gap-6 p-4 sm:p-6 xl:flex-row"
      aria-busy="true"
      aria-label="Memuat dashboard murid"
    >
      {/* LEFT */}
      <div className="w-full xl:w-2/3">
        <ScheduleSkeleton />
      </div>

      {/* RIGHT */}
      <div className="flex w-full flex-col gap-6 xl:w-1/3">
        <EventCalendarSkeleton />
        <AnnouncementsSkeleton />
      </div>
    </div>
  );
}

export function ScheduleDashboardSkeleton() {
  return (
    <div
      className="flex flex-1 flex-col gap-6 p-4 sm:p-6 xl:flex-row"
      aria-busy="true"
      aria-label="Memuat jadwal"
    >
      {/* LEFT */}
      <div className="w-full xl:w-2/3">
        <ScheduleSkeleton />
      </div>

      {/* RIGHT */}
      <div className="flex w-full flex-col gap-6 xl:w-1/3">
        <AnnouncementsSkeleton />
      </div>
    </div>
  );
}

export function DetailPageSkeleton() {
  return (
    <div
      className="flex flex-1 flex-col gap-6 p-4 sm:p-6 xl:flex-row"
      aria-busy="true"
      aria-label="Memuat detail profil"
    >
      {/* LEFT */}
      <div className="w-full xl:w-2/3">
        <div className="flex flex-col gap-5 lg:flex-row">
          {/* USER INFO CARD */}
          <div className="flex flex-1 gap-5 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
            <div className="size-28 shrink-0 animate-pulse rounded-2xl bg-slate-200/80 sm:size-32" />
            <div className="flex flex-1 flex-col justify-between gap-4">
              <div className="h-6 w-40 animate-pulse rounded-lg bg-slate-200/90" />
              <div className="space-y-2">
                <div className="h-3.5 w-full animate-pulse rounded bg-slate-100" />
                <div className="h-3.5 w-4/5 animate-pulse rounded bg-slate-100" />
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <div className="h-4 w-20 animate-pulse rounded bg-slate-100" />
                <div className="h-4 w-24 animate-pulse rounded bg-slate-100" />
                <div className="h-4 w-28 animate-pulse rounded bg-slate-100" />
                <div className="h-4 w-24 animate-pulse rounded bg-slate-100" />
              </div>
            </div>
          </div>

          {/* SMALL STAT CARDS */}
          <div className="grid flex-1 grid-cols-1 gap-4 sm:grid-cols-2">
            {USER_CARDS.map((card) => (
              <div
                key={card}
                className="flex items-center gap-3.5 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm"
              >
                <div className="size-10 animate-pulse rounded-xl bg-indigo-50" />
                <div className="space-y-1.5">
                  <div className="h-5 w-14 animate-pulse rounded bg-slate-200/80" />
                  <div className="h-3.5 w-20 animate-pulse rounded bg-slate-100" />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* BOTTOM SCHEDULE */}
        <div className="mt-6">
          <ScheduleSkeleton heightClass="h-[780px]" />
        </div>
      </div>

      {/* RIGHT */}
      <div className="flex w-full flex-col gap-6 xl:w-1/3">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
          <div className="h-5 w-28 animate-pulse rounded-lg bg-slate-200/80" />
          <div className="mt-4 flex flex-wrap gap-2.5">
            {SHORTCUT_WIDTHS.map((widthClass, index) => (
              <div
                key={index}
                className={`h-9 ${widthClass} animate-pulse rounded-xl bg-slate-100`}
              />
            ))}
          </div>
        </div>
        <PerformanceSkeleton />
        <AnnouncementsSkeleton />
      </div>
    </div>
  );
}
