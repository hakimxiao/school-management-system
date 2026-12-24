"use client";

import { PieChart, Pie, ResponsiveContainer } from "recharts";

const data = [
  { name: "Capaian", value: 92, fill: "#4f46e5" },
  { name: "Sisa", value: 8, fill: "#e2e8f0" },
];

const Performance = () => {
  return (
    <div className="relative flex h-80 flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between gap-2">
        <div>
          <h2 className="text-base font-bold tracking-tight text-slate-900">
            Prestasi Akademik
          </h2>
          <p className="text-xs text-slate-500">Indeks performa kumulatif</p>
        </div>
        <span className="inline-flex items-center rounded-full bg-indigo-50 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-700 ring-1 ring-indigo-200/60">
          Sangat Baik
        </span>
      </div>

      <div className="relative flex-1">
        <ResponsiveContainer>
          <PieChart>
            <Pie
              dataKey="value"
              startAngle={180}
              endAngle={0}
              data={data}
              cx="50%"
              cy="65%"
              innerRadius={72}
              outerRadius={96}
              cornerRadius={8}
              stroke="none"
            />
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-x-0 top-[54%] -translate-y-1/2 text-center">
          <p className="text-3xl font-extrabold tracking-tight text-slate-900">
            9.2
          </p>
          <p className="mt-0.5 text-xs font-medium text-slate-400">
            dari nilai maksimal 10
          </p>
        </div>
      </div>

      <div className="flex items-center justify-center">
        <span className="inline-flex items-center rounded-xl bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 ring-1 ring-slate-200/80">
          Semester 1 – Semester 2
        </span>
      </div>
    </div>
  );
};

export default Performance;
