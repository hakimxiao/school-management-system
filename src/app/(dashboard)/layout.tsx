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
    <div className="flex h-screen overflow-hidden bg-slate-50/80 text-slate-800">
      {/* SIDEBAR */}
      <aside
        aria-label="Bilah sisi aplikasi"
        className="relative z-20 flex h-screen w-[68px] shrink-0 flex-col overflow-hidden border-r border-slate-200/80 bg-white px-2.5 py-4 shadow-[1px_0_12px_rgba(15,23,42,0.03)] sm:w-[76px] sm:px-3 lg:w-[248px] lg:px-4 xl:w-[264px]"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-indigo-600 via-sky-500 to-cyan-400"
        />
        <div className=" shrink-0 border-b border-slate-100 pb-3.5 pt-0.5">
          <Link
            href={`/${role}`}
            prefetch={false}
            className="group flex items-center justify-center rounded-xl px-1.5 py-1.5 transition-colors hover:bg-slate-50/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/40 lg:justify-start"
          >
            <Image
              src="/widyaloka-icon.png"
              alt="Logo Widyaloka"
              width={1024}
              height={1024}
              className="size-8 shrink-0 object-contain transition-transform duration-200 group-hover:scale-105 lg:hidden"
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
        </div>
        <NavMenu role={role} />
      </aside>

      {/* MAIN CONTENT SHELL */}
      <div className="relative flex min-w-0 flex-1 flex-col overflow-y-auto overflow-x-hidden bg-slate-50/80 bg-[radial-gradient(ellipse_80%_35%_at_50%_-10%,rgba(79,70,229,0.055),transparent)]">
        <DashboardNavigationProvider>
          <Navbar role={role} />
          <DashboardPageContent>{children}</DashboardPageContent>
        </DashboardNavigationProvider>
      </div>
    </div>
  );
}
