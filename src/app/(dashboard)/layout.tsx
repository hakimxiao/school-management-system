import Navbar from "@/components/Navbar";
import NavMenu from "@/components/NavMenu";
import DashboardLink from "@/components/DashboardLink";
import DashboardPageContent from "@/components/DashboardPageContent";
import { DashboardNavigationProvider } from "@/components/DashboardNavigation";
import { isUserRole } from "@/lib/route-access";
import { auth } from "@clerk/nextjs/server";
import Image from "next/image";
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
    <DashboardNavigationProvider>
      <div className="h-screen flex">
        {/* LEFT */}
        <div
          className={`w-[14%] md:w-[8%] lg:w-[16%] xl:w-[14%] ${role === "admin" ? "px-4 pt-2" : "p-4"}`}
        >
          <DashboardLink
            href={`/${role}`}
            className="flex items-center justify-center gap-2 lg:justify-start"
          >
            <Image src="/logo.png" alt="logo" width={32} height={32} />
            <span className="hidden font-bold lg:block">SchoolBuddy</span>
          </DashboardLink>
          <NavMenu role={role} />
        </div>

        {/* RIGHT */}
        <div className="flex w-[86%] flex-col overflow-scroll bg-[#F7F8FA] md:w-[92%] lg:w-[84%] xl:w-[86%]">
          <Navbar />
          <DashboardPageContent>{children}</DashboardPageContent>
        </div>
      </div>
    </DashboardNavigationProvider>
  );
}
