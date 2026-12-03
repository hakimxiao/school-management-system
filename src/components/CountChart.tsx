"use client";

import { RadialBarChart, RadialBar, ResponsiveContainer } from "recharts";

import Image from "next/image";

// #region Sample data

// #endregion
const CountChart = ({ boys, girls }: { boys: number; girls: number }) => {
  const data = [
    { name: "Total", count: boys + girls, fill: "white" },
    { name: "Siswa perempuan", count: girls, fill: "#FAE27C" },
    { name: "Siswa laki-laki", count: boys, fill: "#C3EBFA" },
  ];

  return (
    <div className="relative w-full h-[75%]">
      <ResponsiveContainer>
        <RadialBarChart
          accessibilityLayer={false}
          cx="50%"
          cy="50%"
          innerRadius="40%"
          outerRadius="100%"
          barSize={32}
          data={data}
        >
          <RadialBar background dataKey="count" />
        </RadialBarChart>
      </ResponsiveContainer>
      <Image
        src="/maleFemale.png"
        alt="Ilustrasi jenis kelamin"
        width={50}
        height={50}
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2"
      />
    </div>
  );
};

export default CountChart;
