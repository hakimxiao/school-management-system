import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { ClerkProvider } from "@clerk/nextjs";
import { idID } from "@clerk/localizations/id-ID";
import AppToaster from "@/components/AppToaster";

const inter = Inter({ subsets: ["latin"] });

const appDescription =
  "Widyaloka membantu sekolah mengelola data siswa, guru, orang tua, kelas, jadwal pelajaran, ujian, tugas, nilai, kehadiran, agenda, dan pengumuman dalam satu aplikasi.";

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000",
  ),
  title: {
    default: "Widyaloka - Sistem Manajemen Sekolah",
    template: "%s | Widyaloka",
  },
  description: appDescription,
  applicationName: "Widyaloka",
  authors: [{ name: "Tim Widyaloka" }],
  keywords: [
    "Widyaloka",
    "sistem manajemen sekolah",
    "manajemen siswa",
    "manajemen guru",
    "jadwal pelajaran",
    "ujian dan tugas",
    "kehadiran siswa",
    "administrasi sekolah",
  ],
  openGraph: {
    type: "website",
    locale: "id_ID",
    siteName: "Widyaloka",
    title: "Widyaloka - Sistem Manajemen Sekolah",
    description: appDescription,
    images: [
      {
        url: "/widyaloka-logo.png",
        width: 2000,
        height: 1920,
        alt: "Logo Widyaloka",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Widyaloka - Sistem Manajemen Sekolah",
    description: appDescription,
    images: ["/widyaloka-logo.png"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <ClerkProvider localization={idID}>
      <html lang="id">
        <body className={inter.className}>
          {children}
          <AppToaster />
        </body>
      </html>
    </ClerkProvider>
  );
}
