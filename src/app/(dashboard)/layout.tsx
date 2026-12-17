import Navbar from "@/components/Navbar";
import NavMenu from "@/components/NavMenu";
import DashboardPageContent from "@/components/DashboardPageContent";
import { DashboardNavigationProvider } from "@/components/DashboardNavigation";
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
      <div className="flex h-screen w-[14%] flex-col overflow-hidden bg-white px-2 py-4 sm:px-3 md:w-[8%] lg:w-[16%] lg:px-4 xl:w-[14%]">
        <Link
          href={`/${role}`}
          prefetch={false}
          className="flex shrink-0 items-center justify-center rounded-lg bg-white py-0.5 lg:justify-start"
        >
          <Image
            src="/widyaloka-icon.png"
            alt="Logo Widyaloka"
            width={1024}
            height={1024}
            className="size-8 shrink-0 object-contain lg:hidden"
            priority
          />
          <Image
            src="/widyaloka-logo-horizontal.png"
            alt="Logo Widyaloka"
            width={2812}
            height={800}
            className="hidden h-9 w-auto max-w-full object-contain lg:block"
            priority
          />
        </Link>
        <NavMenu role={role} />
      </div>

      {/* RIGHT */}
      <div className="flex w-[86%] flex-col overflow-y-auto overflow-x-hidden bg-[#F7F8FA] md:w-[92%] lg:w-[84%] xl:w-[86%]">
        <Navbar role={role} />
        <DashboardNavigationProvider>
          <DashboardPageContent>{children}</DashboardPageContent>
        </DashboardNavigationProvider>
      </div>
    </div>
  );
}
