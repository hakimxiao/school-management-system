"use client";

import { DAY_LABELS } from "@/lib/app-config";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

const dayLabels = DAY_LABELS;

const AttendanceChart = ({
  data,
}: {
  data: { name: string; present: number; absent: number }[];
}) => {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart
        width={500}
        height={300}
        data={data}
        barSize={18}
        barGap={6}
        accessibilityLayer={false}
      >
        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
        <XAxis
          dataKey="name"
          axisLine={false}
          tick={{ fill: "#64748b", fontSize: 12, fontWeight: 500 }}
          tickLine={false}
          tickMargin={8}
          tickFormatter={(value) => dayLabels[String(value)] ?? value}
        />
        <YAxis
          axisLine={false}
          allowDecimals={false}
          tick={{ fill: "#94a3b8", fontSize: 12 }}
          tickLine={false}
        />
        <Tooltip
          cursor={{ fill: "rgba(241, 245, 249, 0.7)" }}
          contentStyle={{
            borderRadius: "12px",
            border: "1px solid #e2e8f0",
            boxShadow: "0 10px 25px -5px rgba(15, 23, 42, 0.08)",
            fontSize: "12px",
          }}
          labelStyle={{ fontWeight: 600, color: "#0f172a", marginBottom: "4px" }}
          labelFormatter={(label) => dayLabels[String(label)] ?? label}
        />
        <Legend
          align="left"
          verticalAlign="top"
          iconType="circle"
          iconSize={8}
          wrapperStyle={{
            paddingTop: "10px",
            paddingBottom: "24px",
            fontSize: "12px",
            fontWeight: 500,
          }}
        />
        <Bar
          dataKey="present"
          name="Hadir"
          fill="#4f46e5"
          legendType="circle"
          radius={[8, 8, 0, 0]}
        />
        <Bar
          dataKey="absent"
          name="Tidak hadir"
          fill="#fbbf24"
          legendType="circle"
          radius={[8, 8, 0, 0]}
        />
      </BarChart>
    </ResponsiveContainer>
  );
};

export default AttendanceChart;
