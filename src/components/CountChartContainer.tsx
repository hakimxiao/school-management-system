import prisma from "@/lib/prisma";
import Link from "next/link";
import CountChart from "./CountChart";

const CountChartContainer = async () => {
  // Mengelompokkan jumlah siswa berdasarkan jenis kelamin (MALE / FEMALE)
  const data = await prisma.student.groupBy({
    by: ["sex"],
    _count: true,
  });

  const boys = data.find((group) => group.sex === "MALE")?._count ?? 0;
  const girls = data.find((group) => group.sex === "FEMALE")?._count ?? 0;
  const total = boys + girls;
  const boysPct = total > 0 ? Math.round((boys / total) * 100) : 0;
  const girlsPct = total > 0 ? Math.round((girls / total) * 100) : 0;

  return (
    <div className="flex h-full w-full flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
      {/* HEADER */}
      <div className="flex items-start justify-between gap-2">
        <div>
          <h2 className="text-base font-bold tracking-tight text-slate-900">
            Komposisi Siswa
          </h2>
          <p className="text-xs text-slate-500">Berdasarkan jenis kelamin</p>
        </div>
        <Link
          href="/list/students"
          prefetch={false}
          className="inline-flex items-center rounded-full bg-indigo-50 px-2.5 py-1 text-[11px] font-semibold text-indigo-700 ring-1 ring-indigo-200/60 transition-colors hover:bg-indigo-100"
        >
          {new Intl.NumberFormat("id-ID").format(total)} Siswa
        </Link>
      </div>

      {/* CHART */}
      <CountChart boys={boys} girls={girls} />

      {/* LEGEND */}
      <div className="grid grid-cols-2 gap-3">
        <div className="flex flex-col gap-1 rounded-xl border border-sky-100 bg-sky-50/50 p-3">
          <div className="flex items-center gap-2">
            <span className="size-2.5 rounded-full bg-sky-500" />
            <span className="text-[11px] font-semibold text-slate-500">
              Laki-laki
            </span>
          </div>
          <div className="flex items-baseline justify-between gap-1">
            <span className="text-lg font-bold text-slate-900">{boys}</span>
            <span className="text-xs font-semibold text-sky-700">
              {boysPct}%
            </span>
          </div>
        </div>

        <div className="flex flex-col gap-1 rounded-xl border border-amber-100 bg-amber-50/50 p-3">
          <div className="flex items-center gap-2">
            <span className="size-2.5 rounded-full bg-amber-400" />
            <span className="text-[11px] font-semibold text-slate-500">
              Perempuan
            </span>
          </div>
          <div className="flex items-baseline justify-between gap-1">
            <span className="text-lg font-bold text-slate-900">{girls}</span>
            <span className="text-xs font-semibold text-amber-700">
              {girlsPct}%
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CountChartContainer;
