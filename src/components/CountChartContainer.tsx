import Image from "next/image";
import CountChart from "./CountChart";
import { db } from "../../prisma/db";

const CountChartContainer = async () => {
  const data = await db.orm.public.Student.groupBy("sex").aggregate(
    (agregate) => ({ total: agregate.count() }),
  );

  const boys = data.find((group) => group.sex === "MALE")?.total ?? 0;
  const girls = data.find((group) => group.sex === "FEMALE")?.total ?? 0;
  return (
    <div className="bg-white rounded-xl w-full h-full p-4">
      {/* TITLE */}
      <div className="flex justify-between items-center">
        <h1 className="text-lg font-semibold">Jumlah siswa</h1>
        <Image src="/moreDark.png" alt="Opsi lainnya" width={20} height={20} />
      </div>
      {/* CHART */}

      <CountChart boys={boys} girls={girls} />

      {/* BOTTOM */}
      <div className="flex justify-center gap-16">
        <div className="flex flex-col gap-1">
          <div className="size-5 bg-lamaSky rounded-full" />
          <h1 className="font-bold ">{boys}</h1>
          <h2 className="text-xs text-gray-300">
            Laki-laki ({Math.round((boys / (boys + girls)) * 100)}%)
          </h2>
        </div>
        <div className="flex flex-col gap-1">
          <div className="size-5 bg-lamaYellow rounded-full" />
          <h1 className="font-bold ">{girls}</h1>
          <h2 className="text-xs text-gray-300">
            Perempuan ({Math.round((girls / (girls + boys)) * 100)}%)
          </h2>
        </div>
      </div>
    </div>
  );
};

export default CountChartContainer;
