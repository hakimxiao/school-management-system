"use client";

import { RadialBarChart, RadialBar, ResponsiveContainer } from "recharts";
import Image from "next/image";

const CountChart = ({ boys, girls }: { boys: number; girls: number }) => {
  const total = Math.max(boys + girls, 1);
  const data = [
    { name: "Total", count: total, fill: "transparent" },
    { name: "Siswa perempuan", count: girls, fill: "#fbbf24" },
    { name: "Siswa laki-laki", count: boys, fill: "#0ea5e9" },
  ];

  return (
    <div className="relative my-2 h-[240px] w-full flex-1">
      <ResponsiveContainer>
        <RadialBarChart
          accessibilityLayer={false}
          cx="50%"
          cy="50%"
          innerRadius="46%"
          outerRadius="100%"
          barSize={26}
          data={data}
        >
          <RadialBar
            background={{ fill: "#f1f5f9" }}
            cornerRadius={12}
            dataKey="count"
          />
        </RadialBarChart>
      </ResponsiveContainer>
      <div className="pointer-events-none absolute left-1/2 top-1/2 flex size-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white shadow-sm ring-1 ring-slate-100">
        <Image
          src="/maleFemale.png"
          alt="Ilustrasi siswa"
          width={38}
          height={38}
          className="object-contain"
        />
      </div>
    </div>
  );
};

export default CountChart;
