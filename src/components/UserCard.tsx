import Image from "next/image";
import { db } from "../../prisma/db";

const UserCard = async ({
  type,
}: {
  type: "admin" | "teacher" | "student" | "parent";
}) => {
  const labels: Record<typeof type, string> = {
    admin: "Admini",
    student: "Siswa",
    teacher: "Guru",
    parent: "Orang Tua",
  };

  let data: number;

  switch (type) {
    case "admin":
      data = (
        await db.orm.public.Admin.aggregate((aggregate) => ({
          total: aggregate.count(),
        }))
      ).total;
      break;
    case "teacher":
      data = (
        await db.orm.public.Teacher.aggregate((aggregate) => ({
          total: aggregate.count(),
        }))
      ).total;
      break;
    case "student":
      data = (
        await db.orm.public.Student.aggregate((aggregate) => ({
          total: aggregate.count(),
        }))
      ).total;
      break;
    case "parent":
      data = (
        await db.orm.public.Parent.aggregate((aggregate) => ({
          total: aggregate.count(),
        }))
      ).total;
      break;
    default:
      throw new Error("Tipe kartu tidak dikenali.");
  }

  return (
    <div className="rounded-2xl odd:bg-lamaPurple even:bg-lamaYellow p-4 flex-1 min-w-[130px]">
      <div className="flex justify-between items-center">
        <span className="text-[10px] bg-white px-2 py-1 rounded-full text-green-600">
          2026/2027
        </span>
        <Image src="/more.png" alt="Opsi lainnya" width={20} height={20} />
      </div>
      <h1 className="text-2xl font-semibold my-4">{data}</h1>
      <h2 className="text-sm font-medium text-gray-500">{labels[type]}</h2>
    </div>
  );
};

export default UserCard;
