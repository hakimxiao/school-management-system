import { clerkMiddleware } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { isUserRole } from "./lib/route-access";

export default clerkMiddleware(async (auth, req) => {
  if (req.nextUrl.pathname !== "/") {
    return NextResponse.next();
  }

  const { isAuthenticated, sessionClaims } = await auth();

  if (!isAuthenticated) {
    return NextResponse.next();
  }

  const role = sessionClaims?.metadata?.role;

  if (isUserRole(role)) {
    return NextResponse.redirect(new URL(`/${role}`, req.url));
  }

  return NextResponse.redirect(new URL("/unauthorized", req.url));
});

export const config = {
  matcher: [
    // Skip Next.js internals and all static files, unless found in search params
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    // Always run for API routes
    "/(api|trpc)(.*)",
    // Always run for Clerk's frontend API proxy
    "/__clerk/(.*)",
  ],
};
