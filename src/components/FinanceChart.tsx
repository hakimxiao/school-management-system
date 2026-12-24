"use client";

import { APP_CONFIG } from "@/lib/app-config";
import {
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  LineChart,
  ResponsiveContainer,
} from "recharts";

const data = [
  {
    name: "Jan",
    income: 8500000,
    expense: 6200000,
  },
  {
    name: "Feb",
    income: 8000000,
    expense: 7500000,
  },
  {
    name: "Mar",
    income: 9000000,
    expense: 6800000,
  },
  {
    name: "Apr",
    income: 12000000,
    expense: 8500000,
  },
  {
    name: "Mei",
    income: 8500000,
    expense: 9200000,
  },
  {
    name: "Jun",
    income: 9000000,
    expense: 7000000,
  },
  {
    name: "Jul",
    income: 8500000,
    expense: 7800000,
  },
  {
    name: "Agu",
    income: 10500000,
    expense: 6500000,
  },
  {
    name: "Sep",
    income: 9000000,
    expense: 6000000,
  },
  {
    name: "Okt",
    income: 9500000,
    expense: 7100000,
  },
  {
    name: "Nov",
    income: 11000000,
    expense: 8000000,
  },
  {
    name: "Des",
    income: 12500000,
    expense: 10500000,
  },
];

const formatNumber = (value: any): string => {
  const num = Number(value);

  if (num >= 1_000_000_000) {
    return `${(num / 1_000_000_000).toFixed(1).replace(/\.0$/, "")} M`;
  }
  if (num >= 1_000_000) {
    return `${(num / 1_000_000).toFixed(1).replace(/\.0$/, "")} Jt`;
  }
  if (num >= 1_000) {
    return `${(num / 1_000).toFixed(1).replace(/\.0$/, "")} Rb`;
  }

  return String(num);
};

const formatCurrency = (value: number): string =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(value);

const FinanceChart = () => {
  return (
    <div className="flex h-full w-full flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
      {/* HEADER */}
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2 className="text-base font-bold tracking-tight text-slate-900">
            Ringkasan Keuangan
          </h2>
          <p className="text-xs text-slate-500">
            Arus kas pendapatan &amp; pengeluaran bulanan (IDR)
          </p>
        </div>
        <span className="inline-flex items-center rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-600">
          {APP_CONFIG.fiscalYearLabel}
        </span>
      </div>

      <div className="mt-3 min-h-0 flex-1">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart
            width={500}
            height={300}
            data={data}
            margin={{
              top: 8,
              right: 20,
              left: 10,
              bottom: 5,
            }}
          >
            <CartesianGrid
              strokeDasharray="3 3"
              vertical={false}
              stroke="#f1f5f9"
            />
            <XAxis
              dataKey="name"
              axisLine={false}
              tick={{ fill: "#64748b", fontSize: 12, fontWeight: 500 }}
              tickLine={false}
              tickMargin={10}
            />
            <YAxis
              axisLine={false}
              tick={{ fill: "#94a3b8", fontSize: 12 }}
              tickLine={false}
              tickFormatter={formatNumber}
              tickMargin={12}
            />
            <Tooltip
              contentStyle={{
                borderRadius: "12px",
                border: "1px solid #e2e8f0",
                boxShadow: "0 10px 25px -5px rgba(15, 23, 42, 0.08)",
                fontSize: "12px",
              }}
              labelStyle={{
                fontWeight: 600,
                color: "#0f172a",
                marginBottom: "4px",
              }}
              formatter={(value: any, name: any) => [
                formatCurrency(Number(value)),
                String(name),
              ]}
            />
            <Legend
              align="right"
              verticalAlign="top"
              iconType="circle"
              iconSize={8}
              wrapperStyle={{
                paddingTop: "4px",
                paddingBottom: "20px",
                fontSize: "12px",
                fontWeight: 500,
              }}
            />
            <Line
              type="monotone"
              name="Pendapatan"
              dataKey="income"
              stroke="#10b981"
              strokeWidth={3}
              dot={{ r: 3.5, strokeWidth: 2, fill: "#ffffff" }}
              activeDot={{ r: 6, strokeWidth: 0 }}
            />
            <Line
              type="monotone"
              name="Pengeluaran"
              dataKey="expense"
              stroke="#f43f5e"
              strokeWidth={3}
              dot={{ r: 3.5, strokeWidth: 2, fill: "#ffffff" }}
              activeDot={{ r: 6, strokeWidth: 0 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default FinanceChart;
