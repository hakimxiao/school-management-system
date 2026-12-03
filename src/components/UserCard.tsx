import Image from "next/image";
import React from "react";

const UserCard = ({ type }: { type: string }) => {
  const labels: Record<string, string> = {
    student: "Siswa",
    teacher: "Guru",
    parent: "Orang Tua",
    staf: "Staf",
  };

  return (
    <div className="rounded-2xl odd:bg-lamaPurple even:bg-lamaYellow p-4 flex-1 min-w-[130px]">
      <div className="flex justify-between items-center">
        <span className="text-[10px] bg-white px-2 py-1 rounded-full text-green-600">
          Tahun Ajaran 2026/2027
        </span>
        <Image src="/more.png" alt="Opsi lainnya" width={20} height={20} />
      </div>
      <h1 className="text-2xl font-semibold my-4">1.234</h1>
      <h2 className="text-sm font-medium text-gray-500">{labels[type] ?? type}</h2>
    </div>
  );
};

export default UserCard;
