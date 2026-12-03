import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { ClerkProvider } from "@clerk/nextjs";
import { idID } from "@clerk/localizations/id-ID";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Sistem Manajemen Sekolah",
  description: "Aplikasi pengelolaan kegiatan dan administrasi sekolah.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <ClerkProvider localization={idID}>
      <html lang="id">
        <body className={inter.className}>{children}</body>
      </html>
    </ClerkProvider>
  );
}
