import Announcements from "@/components/Announcements";
import AttendanceChartContainer from "@/components/AttendanceChartContainer";
import CountChartContainer from "@/components/CountChartContainer";
import EventCalendarContainer from "@/components/EventCalendarContainer";
import FinanceChart from "@/components/FinanceChart";
import UserCard from "@/components/UserCard";
import { APP_CONFIG } from "@/lib/app-config";
import { requireRouteAccess } from "@/lib/auth/require-route-access";

const AdminPage = async ({
  searchParams,
}: {
  searchParams: Promise<{
    [key: string]: string | string[] | undefined;
  }>;
}) => {
  await requireRouteAccess("/admin(.*)");

  const { date } = await searchParams;

  const selectedDate = typeof date === "string" ? date : undefined;

  return (
    <div className="flex flex-col gap-6 p-4 sm:p-6 lg:flex-row">
      {/* LEFT */}
      <div className="flex w-full flex-col gap-6 lg:w-2/3">
        {/* WELCOME BANNER */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-white px-5 py-4 shadow-sm">
          <div>
            <h1 className="text-lg font-bold tracking-tight text-slate-900 sm:text-xl">
              {APP_CONFIG.dashboardTitle}
            </h1>
            <p className="text-xs text-slate-500">
              {APP_CONFIG.dashboardSubtitle}
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-200/70">
            <span className="size-1.5 rounded-full bg-emerald-500" />
            Sistem Aktif
          </span>
        </div>

        {/* USER CARDS */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <UserCard type="admin" />
          <UserCard type="teacher" />
          <UserCard type="student" />
          <UserCard type="parent" />
        </div>

        {/* MIDDLE CHARTS */}
        <div className="flex flex-col gap-6 lg:flex-row">
          {/* COUNT CHART */}
          <div className="h-[440px] w-full lg:w-1/3">
            <CountChartContainer />
          </div>
          {/* ATTENDANCE CHART */}
          <div className="h-[440px] w-full lg:w-2/3">
            <AttendanceChartContainer />
          </div>
        </div>

        {/* BOTTOM CHART */}
        <div className="h-[480px] w-full">
          <FinanceChart />
        </div>
      </div>

      {/* RIGHT */}
      <div className="flex w-full flex-col gap-6 lg:w-1/3">
        <EventCalendarContainer selectedDate={selectedDate} />
        <Announcements />
      </div>
    </div>
  );
};

export default AdminPage;
