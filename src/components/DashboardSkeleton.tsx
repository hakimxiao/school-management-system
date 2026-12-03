const USER_CARDS = [0, 1, 2, 3];
const CALENDAR_CELLS = Array.from({ length: 35 }, (_, index) => index);
const ATTENDANCE_BARS = [62, 74, 58, 70, 48, 86];
const SCHEDULE_DAYS = [0, 1, 2, 3, 4];
const SCHEDULE_HOURS = Array.from({ length: 8 }, (_, index) => index);
const SHORTCUT_WIDTHS = ["w-28", "w-32", "w-24", "w-28", "w-32"];

function EventCalendarSkeleton() {
  return (
    <div className="rounded-lg bg-white p-4">
      <div className="mb-4 flex items-center justify-between">
        <div className="size-6 animate-pulse rounded bg-slate-100" />
        <div className="h-5 w-32 animate-pulse rounded bg-slate-200" />
        <div className="size-6 animate-pulse rounded bg-slate-100" />
      </div>

      <div className="grid grid-cols-7 gap-2">
        {CALENDAR_CELLS.map((cell) => (
          <div
            key={cell}
            className="mx-auto size-7 animate-pulse rounded bg-slate-100"
          />
        ))}
      </div>

      <div className="my-4 flex items-center justify-between">
        <div className="h-5 w-20 animate-pulse rounded bg-slate-200" />
        <div className="size-5 animate-pulse rounded bg-slate-100" />
      </div>

      <div className="flex flex-col gap-4">
        {[0, 1, 2].map((item) => (
          <div
            key={item}
            className="rounded-md border-2 border-x-gray-100 border-t-4 p-5 odd:border-t-lamaSky/70 even:border-t-lamaPurple/70"
          >
            <div className="flex items-center justify-between">
              <div className="h-4 w-32 animate-pulse rounded bg-slate-200" />
              <div className="h-3 w-20 animate-pulse rounded bg-slate-100" />
            </div>
            <div className="mt-3 h-3 w-full animate-pulse rounded bg-slate-100" />
          </div>
        ))}
      </div>
    </div>
  );
}

function AnnouncementsSkeleton() {
  const cardColors = [
    "bg-lamaSkyLight",
    "bg-lamaPurpleLight",
    "bg-lamaYellowLight",
  ];

  return (
    <div className="rounded-md bg-white p-4">
      <div className="flex items-center justify-between">
        <div className="h-6 w-36 animate-pulse rounded bg-slate-200" />
        <div className="h-3 w-12 animate-pulse rounded bg-slate-100" />
      </div>

      <div className="mt-4 flex flex-col gap-4">
        {cardColors.map((bgClass, index) => (
          <div key={index} className={`${bgClass} rounded-md p-4`}>
            <div className="flex items-center justify-between">
              <div className="h-4 w-36 animate-pulse rounded bg-slate-200/80" />
              <div className="h-5 w-16 animate-pulse rounded-md bg-white" />
            </div>
            <div className="mt-2 h-3 w-full animate-pulse rounded bg-slate-200/60" />
            <div className="mt-1.5 h-3 w-3/4 animate-pulse rounded bg-slate-200/60" />
          </div>
        ))}
      </div>
    </div>
  );
}

function ScheduleSkeleton({ heightClass = "h-[740px]" }: { heightClass?: string }) {
  return (
    <div className={`flex flex-col rounded-md bg-white p-4 ${heightClass}`}>
      <div className="mb-4 flex items-center justify-between">
        <div className="h-6 w-40 animate-pulse rounded bg-slate-200" />
        <div className="flex items-center gap-1">
          <div className="h-7 w-20 animate-pulse rounded bg-lamaPurple/70" />
          <div className="h-7 w-14 animate-pulse rounded bg-lamaPurpleLight" />
        </div>
      </div>

      <div className="flex flex-1 gap-3 overflow-hidden pt-2">
        <div className="flex w-16 flex-col justify-between py-2">
          {SCHEDULE_HOURS.map((hour) => (
            <div
              key={hour}
              className="h-3 w-12 animate-pulse rounded bg-slate-200"
            />
          ))}
        </div>

        <div className="grid flex-1 grid-cols-5 gap-2">
          {SCHEDULE_DAYS.map((day) => (
            <div
              key={day}
              className="flex flex-col gap-3 rounded-md bg-sky-50/40 p-2"
            >
              <div className="h-20 animate-pulse rounded-md bg-lamaSkyLight" />
              <div className="h-24 animate-pulse rounded-md bg-lamaYellowLight" />
              <div className="h-20 animate-pulse rounded-md bg-lamaPurpleLight" />
              <div className="h-20 animate-pulse rounded-md bg-pink-50" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function PerformanceSkeleton() {
  return (
    <div className="relative h-80 rounded-md bg-white p-4">
      <div className="flex items-center justify-between">
        <div className="h-6 w-28 animate-pulse rounded bg-slate-200" />
        <div className="size-4 animate-pulse rounded bg-slate-100" />
      </div>
      <div className="mt-10 flex justify-center">
        <div className="h-24 w-48 animate-pulse rounded-t-full border-[18px] border-b-0 border-lamaSky/70" />
      </div>
      <div className="mt-4 flex flex-col items-center gap-2">
        <div className="h-7 w-12 animate-pulse rounded bg-slate-200" />
        <div className="h-3 w-24 animate-pulse rounded bg-slate-100" />
        <div className="mt-4 h-4 w-44 animate-pulse rounded bg-slate-200" />
      </div>
    </div>
  );
}

export function AdminDashboardSkeleton() {
  return (
    <div
      className="flex flex-col gap-4 p-4 md:flex-row"
      aria-busy="true"
      aria-label="Memuat dashboard admin"
    >
      {/* LEFT */}
      <div className="flex w-full flex-col gap-8 lg:w-2/3">
        {/* USER CARDS */}
        <div className="flex flex-wrap justify-between gap-4">
          {USER_CARDS.map((card) => (
            <div
              key={card}
              className="min-w-[130px] flex-1 rounded-2xl p-4 odd:bg-lamaPurple/70 even:bg-lamaYellow/70"
            >
              <div className="flex items-center justify-between">
                <div className="h-5 w-14 animate-pulse rounded-full bg-white" />
                <div className="size-5 animate-pulse rounded bg-white/70" />
              </div>
              <div className="my-4 h-7 w-20 animate-pulse rounded bg-white/80" />
              <div className="h-4 w-16 animate-pulse rounded bg-white/70" />
            </div>
          ))}
        </div>

        {/* MIDDLE CHARTS */}
        <div className="flex flex-col gap-4 lg:flex-row">
          {/* COUNT CHART */}
          <div className="flex h-[450px] w-full flex-col justify-between rounded-xl bg-white p-4 lg:w-1/3">
            <div className="flex items-center justify-between">
              <div className="h-5 w-24 animate-pulse rounded bg-slate-200" />
              <div className="size-5 animate-pulse rounded bg-slate-100" />
            </div>
            <div className="mx-auto size-44 animate-pulse rounded-full border-[22px] border-lamaSky/60" />
            <div className="flex justify-center gap-16">
              <div className="flex flex-col gap-1.5">
                <div className="size-5 animate-pulse rounded-full bg-lamaSky/70" />
                <div className="h-4 w-12 animate-pulse rounded bg-slate-200" />
                <div className="h-3 w-16 animate-pulse rounded bg-slate-100" />
              </div>
              <div className="flex flex-col gap-1.5">
                <div className="size-5 animate-pulse rounded-full bg-lamaYellow/70" />
                <div className="h-4 w-12 animate-pulse rounded bg-slate-200" />
                <div className="h-3 w-16 animate-pulse rounded bg-slate-100" />
              </div>
            </div>
          </div>

          {/* ATTENDANCE CHART */}
          <div className="flex h-[450px] w-full flex-col justify-between rounded-lg bg-white p-4 lg:w-2/3">
            <div className="flex items-center justify-between">
              <div className="h-5 w-28 animate-pulse rounded bg-slate-200" />
              <div className="size-5 animate-pulse rounded bg-slate-100" />
            </div>
            <div className="flex gap-4">
              <div className="h-4 w-20 animate-pulse rounded bg-lamaYellow/70" />
              <div className="h-4 w-20 animate-pulse rounded bg-lamaSky/70" />
            </div>
            <div className="flex h-64 items-end justify-around gap-4 border-b border-slate-100 px-4 pb-2">
              {ATTENDANCE_BARS.map((height, index) => (
                <div key={index} className="flex items-end gap-2">
                  <div
                    style={{ height: `${height}%` }}
                    className="w-4 animate-pulse rounded-t-md bg-lamaYellow/70"
                  />
                  <div
                    style={{ height: `${Math.max(25, height - 18)}%` }}
                    className="w-4 animate-pulse rounded-t-md bg-lamaSky/70"
                  />
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* BOTTOM CHART */}
        <div className="flex h-[500px] w-full flex-col justify-between rounded-xl bg-white p-4">
          <div className="flex items-center justify-between">
            <div className="h-5 w-24 animate-pulse rounded bg-slate-200" />
            <div className="size-5 animate-pulse rounded bg-slate-100" />
          </div>
          <div className="mx-auto flex gap-6">
            <div className="h-4 w-20 animate-pulse rounded bg-emerald-100" />
            <div className="h-4 w-20 animate-pulse rounded bg-rose-100" />
          </div>
          <div className="h-[360px] w-full animate-pulse rounded-lg bg-slate-50" />
        </div>
      </div>

      {/* RIGHT */}
      <div className="flex w-full flex-col gap-8 lg:w-1/3">
        <EventCalendarSkeleton />
        <AnnouncementsSkeleton />
      </div>
    </div>
  );
}

export function StudentDashboardSkeleton() {
  return (
    <div
      className="flex flex-col gap-4 p-4 xl:flex-row"
      aria-busy="true"
      aria-label="Memuat dashboard murid"
    >
      {/* LEFT */}
      <div className="w-full xl:w-2/3">
        <ScheduleSkeleton />
      </div>

      {/* RIGHT */}
      <div className="flex w-full flex-col gap-8 xl:w-1/3">
        <EventCalendarSkeleton />
        <AnnouncementsSkeleton />
      </div>
    </div>
  );
}

export function ScheduleDashboardSkeleton() {
  return (
    <div
      className="flex flex-1 flex-col gap-4 p-4 xl:flex-row"
      aria-busy="true"
      aria-label="Memuat jadwal"
    >
      {/* LEFT */}
      <div className="w-full xl:w-2/3">
        <ScheduleSkeleton />
      </div>

      {/* RIGHT */}
      <div className="flex w-full flex-col gap-8 xl:w-1/3">
        <AnnouncementsSkeleton />
      </div>
    </div>
  );
}

export function DetailPageSkeleton() {
  return (
    <div
      className="flex flex-1 flex-col gap-4 p-4 xl:flex-row"
      aria-busy="true"
      aria-label="Memuat detail profil"
    >
      {/* LEFT */}
      <div className="w-full xl:w-2/3">
        <div className="flex flex-col gap-4 lg:flex-row">
          {/* USER INFO CARD */}
          <div className="flex flex-1 gap-4 rounded-md bg-lamaSky/60 p-6 px-4">
            <div className="w-1/3">
              <div className="size-36 animate-pulse rounded-full bg-white/80" />
            </div>
            <div className="flex w-2/3 flex-col justify-between gap-4">
              <div className="h-6 w-32 animate-pulse rounded bg-white/80" />
              <div className="space-y-2">
                <div className="h-3.5 w-full animate-pulse rounded bg-white/70" />
                <div className="h-3.5 w-4/5 animate-pulse rounded bg-white/70" />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div className="h-4 w-20 animate-pulse rounded bg-white/70" />
                <div className="h-4 w-24 animate-pulse rounded bg-white/70" />
                <div className="h-4 w-28 animate-pulse rounded bg-white/70" />
                <div className="h-4 w-24 animate-pulse rounded bg-white/70" />
              </div>
            </div>
          </div>

          {/* SMALL STAT CARDS */}
          <div className="flex flex-1 flex-wrap justify-between gap-4">
            {USER_CARDS.map((card) => (
              <div
                key={card}
                className="flex w-full items-center gap-4 rounded-md bg-white p-4 md:w-[48%] xl:w-[45%] 2xl:w-[47%]"
              >
                <div className="size-6 animate-pulse rounded bg-slate-200" />
                <div className="space-y-1.5">
                  <div className="h-5 w-12 animate-pulse rounded bg-slate-200" />
                  <div className="h-3.5 w-16 animate-pulse rounded bg-slate-100" />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* BOTTOM SCHEDULE */}
        <div className="mt-4">
          <ScheduleSkeleton heightClass="h-[800px]" />
        </div>
      </div>

      {/* RIGHT */}
      <div className="flex w-full flex-col gap-4 xl:w-1/3">
        <div className="rounded-md bg-white p-4">
          <div className="h-6 w-24 animate-pulse rounded bg-slate-200" />
          <div className="mt-4 flex flex-wrap gap-4">
            {SHORTCUT_WIDTHS.map((widthClass, index) => (
              <div
                key={index}
                className={`h-9 ${widthClass} animate-pulse rounded-md bg-slate-100`}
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
