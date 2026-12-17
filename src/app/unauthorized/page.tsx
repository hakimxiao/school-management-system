import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Akses Belum Tersedia",
};

export default function UnauthorizedPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 p-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-lg">
        <h1 className="text-xl font-semibold text-slate-800">
          Akses belum tersedia
        </h1>
        <p className="mt-2 text-sm text-slate-500">
          Akun Anda belum memiliki role yang valid. Hubungi administrator.
        </p>
      </div>
    </main>
  );
}
