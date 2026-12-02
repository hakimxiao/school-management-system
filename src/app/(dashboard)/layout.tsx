import Navbar from "@/components/Navbar";
import NavMenu from "@/components/NavMenu";
import { isUserRole } from "@/lib/route-access";
import { auth } from "@clerk/nextjs/server";
import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";

export default async function DashboardLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const { isAuthenticated, redirectToSignIn, sessionClaims } = await auth();
  if (!isAuthenticated) return redirectToSignIn();

  const role = sessionClaims?.metadata?.role;

  if (!isUserRole(role)) {
    redirect("/unauthorized");
  }

  return (
    <div className="h-screen flex">
      {/* LEFT */}
      <div
        className={`w-[14%] md:w-[8%] lg:w-[16%] xl:w-[14%] ${role === "admin" ? "px-4 pt-2" : "p-4"}`}
      >
        <Link
          href={`/${role}`}
          className="flex items-center justify-center lg:justify-start gap-2"
        >
          <Image src="/logo.png" alt="logo" width={32} height={32} />
          <span className="hidden lg:block font-bold">SchoolBuddy</span>
        </Link>
        <NavMenu role={role} />
      </div>

      {/* RIGHT */}
      <div className="w-[86%] md:w-[92%] lg:w-[84%] xl:w-[86%] bg-[#F7F8FA] overflow-scroll flex flex-col">
        <Navbar />
        {children}
      </div>
    </div>
  );
}
