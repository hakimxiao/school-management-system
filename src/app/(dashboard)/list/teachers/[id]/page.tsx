import Announcements from "@/components/Announcements";
import BigCalendar from "@/components/BigCalendar";
import FormContainer from "@/components/FormContainer";
import Performance from "@/components/Performance";
import { requireRouteAccess } from "@/lib/auth/require-route-access";
import Image from "next/image";
import Link from "next/link";
import React from "react";

const SingleTeacherPage = async () => {
  await requireRouteAccess("/list/teachers");
  return (
    <div className="flex-1 p-4 flex flex-col gap-4 xl:flex-row">
      {/* LEFT */}
      <div className="w-full xl:w-2/3">
        {/* TOP */}
        <div className="flex flex-col lg:flex-row gap-4">
          {/* USER INFO CARD */}
          <div className="bg-lamaSky p-6 px-4 rounded-md flex-1 flex gap-4">
            <div className="w-1/3">
              <Image
                src="https://images.pexels.com/photos/1438081/pexels-photo-1438081.jpeg?auto=compress&cs=tinysrgb&w=1200"
                alt="Foto profil"
                width={144}
                height={144}
                className="size-36 rounded-full object-cover "
              />
            </div>
            <div className="w-2/3 flex flex-col justify-between gap-4">
              <div className="flex items-center gap-4">
                <h1 className="text-xl font-semibold">Profil Guru</h1>

                <FormContainer table="teacher" type="update" data={{}} />
              </div>
              <p className="text-sm text-gray-500">
                Informasi siswa dan guru.
              </p>
              <div className="flex items-center justify-between gap-2 flex-wrap text-xs font-medium">
                <div className="w-full md:w-1/3 lg:w-full 2xl:w-1/3 flex items-center gap-2">
                  <Image
                    src="/blood.png"
                    alt="Golongan darah"
                    width={14}
                    height={14}
                  />
                  <span>A+</span>
                </div>
                <div className="w-full md:w-1/3 lg:w-full 2xl:w-1/3 flex items-center gap-2">
                  <Image src="/date.png" alt="Tanggal" width={14} height={14} />
                  <span>Januari 2026</span>
                </div>
                <div className="w-full md:w-1/3 lg:w-full 2xl:w-1/3 flex items-center gap-2">
                  <Image
                    src="/mail.png"
                    alt="Email"
                    width={14}
                    height={14}
                  />
                  <span>ex@gmail.com</span>
                </div>
                <div className="w-full md:w-1/3 lg:w-full 2xl:w-1/3 flex items-center gap-2">
                  <Image
                    src="/phone.png"
                    alt="Telepon"
                    width={14}
                    height={14}
                  />
                  <span>+62 817182373</span>
                </div>
              </div>
            </div>
          </div>

          {/* SMALL CARD */}
          <div className="flex-1 flex gap-4 justify-between flex-wrap">
            {/* CARD */}
            <div className="bg-white p-4 rounded-md flex gap-4 w-full md:w-[48%] xl:w-[45%] 2xl:w-[47%]">
              <Image
                src="/singleAttendance.png"
                alt=""
                width={24}
                height={24}
                className="size-6"
              />
              <div className="">
                <h1 className="text-xl font-semibold">90%</h1>
                <span className="text-sm text-gray-400">Kehadiran</span>
              </div>
            </div>
            {/* CARD */}
            <div className="bg-white p-4 rounded-md flex gap-4 w-full md:w-[48%] xl:w-[45%] 2xl:w-[47%]">
              <Image
                src="/singleBranch.png"
                alt=""
                width={24}
                height={24}
                className="size-6"
              />
              <div className="">
                <h1 className="text-xl font-semibold">2</h1>
                <span className="text-sm text-gray-400">Kelas yang dibina</span>
              </div>
            </div>
            {/* CARD */}
            <div className="bg-white p-4 rounded-md flex gap-4 w-full md:w-[48%] xl:w-[45%] 2xl:w-[47%]">
              <Image
                src="/singleLesson.png"
                alt=""
                width={24}
                height={24}
                className="size-6"
              />
              <div className="">
                <h1 className="text-xl font-semibold">6</h1>
                <span className="text-sm text-gray-400">Jadwal Pelajaran</span>
              </div>
            </div>
            {/* CARD */}
            <div className="bg-white p-4 rounded-md flex gap-4 w-full md:w-[48%] xl:w-[45%] 2xl:w-[47%]">
              <Image
                src="/singleClass.png"
                alt=""
                width={24}
                height={24}
                className="size-6"
              />
              <div className="">
                <h1 className="text-xl font-semibold">6</h1>
                <span className="text-sm text-gray-400">Kelas</span>
              </div>
            </div>
          </div>
        </div>

        {/* BOTTOM */}
        <div className="mt-4 bg-white rounded-md p-4 h-[800px]">
          <h1 className="">Jadwal guru</h1>
          <BigCalendar />
        </div>
      </div>

      {/* RIGHT */}
      <div className="w-full xl:w-1/3 flex flex-col gap-4">
        <div className="bg-white p-4 rounded-md">
          <h1 className="text-xl font-semibold">Tautan cepat</h1>
          <div className="mt-4 flex gap-4 flex-wrap text-xs text-gray-500">
            <Link
              href={`/list/classes?supervisorId=${"teacher2"}`}
              prefetch={false}
              className="p-3 rounded-md bg-lamaSkyLight"
            >
              Kelas yang Diajar
            </Link>
            <Link
              href={`/list/students?teacherId=${"teacher2"}`}
              prefetch={false}
              className="p-3 rounded-md bg-lamaPurpleLight"
            >
              Siswa yang Diajar
            </Link>
            <Link
              href={`/list/lessons?teacherId=${"teacher2"}`}
              prefetch={false}
              className="p-3 rounded-md bg-lamaYellowLight"
            >
              Jadwal pelajaran yang diajar
            </Link>
            <Link
              href={`/list/exams?teacherId=${"teacher2"}`}
              prefetch={false}
              className="p-3 rounded-md bg-pink-50"
            >
              Ujian pada kelas yang diajar
            </Link>
            <Link
              href={`/list/assignments?teacherId=${"teacher2"}`}
              prefetch={false}
              className="p-3 rounded-md bg-lamaSkyLight"
            >
              Tugas pada kelas yang diajar
            </Link>
          </div>
        </div>
        <Performance />
        <Announcements />
      </div>
    </div>
  );
};

export default SingleTeacherPage;
