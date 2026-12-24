import type { Metadata } from "next";
import { SignOutButton } from "@clerk/nextjs";
import Image from "next/image";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Akses Belum Tersedia — Widyaloka",
};

export default function UnauthorizedPage() {
  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-slate-50 p-6">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(79,70,229,0.10),transparent_42%),radial-gradient(circle_at_bottom_right,rgba(14,165,233,0.10),transparent_42%)]"
      />

      <div className="relative w-full max-w-md overflow-hidden rounded-3xl border border-slate-200/85 bg-white/95 shadow-xl shadow-slate-900/5 backdrop-blur-sm">
        <div
          aria-hidden="true"
          className="h-1.5 w-full bg-gradient-to-r from-indigo-600 via-sky-500 to-cyan-400"
        />

        <div className="flex flex-col items-center p-8 text-center">
          <Image
            src="/widyaloka-logo-horizontal.png"
            alt="Logo Widyaloka"
            width={2812}
            height={800}
            className="mb-6 h-8 w-auto object-contain"
            priority
          />

          <div className="flex size-14 items-center justify-center rounded-2xl bg-amber-50 text-amber-600 ring-8 ring-amber-50/60">
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              className="size-7"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M12 9v3.75m0-10.036A11.959 11.959 0 0 1 3.598 6 11.99 11.99 0 0 0 3 9.75c0 5.592 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.57-.598-3.75h-.152c-3.196 0-6.1-1.25-8.25-3.286Zm0 13.036h.008v.008H12v-.008Z"
              />
            </svg>
          </div>

          <h1 className="mt-5 text-xl font-bold tracking-tight text-slate-900">
            Akses Akun Belum Dikonfigurasi
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-slate-500">
            Akun Anda belum memiliki peran akses (*role*) yang aktif pada sistem
            Widyaloka. Silakan hubungi Administrator sekolah untuk mengaktifkan
            akses portal Anda.
          </p>

          <div className="mt-7 flex w-full flex-col gap-2.5 sm:flex-row">
            <Link
              href="/"
              className="inline-flex flex-1 items-center justify-center rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50"
            >
              Muat Ulang
            </Link>
            <SignOutButton redirectUrl="/">
              <button
                type="button"
                className="inline-flex flex-1 items-center justify-center rounded-xl bg-gradient-to-r from-indigo-600 to-sky-600 px-4 py-2.5 text-xs font-semibold text-white shadow-sm shadow-indigo-600/20 transition-all hover:from-indigo-700 hover:to-sky-700"
              >
                Keluar Akun
              </button>
            </SignOutButton>
          </div>
        </div>
      </div>
    </main>
  );
}
