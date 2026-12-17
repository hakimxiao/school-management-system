import { auth } from "@clerk/nextjs/server";
import {
  isUserRole,
  routeAccessMap,
  type RouteAccessKey,
  type UserRole,
} from "../route-access";
import { redirect } from "next/navigation";

export async function requireRouteAccess(
  routeKey: RouteAccessKey,
): Promise<{ role: UserRole; userId: string }> {
  const { isAuthenticated, redirectToSignIn, sessionClaims, userId } =
    await auth();

  if (!isAuthenticated || !userId) return redirectToSignIn();

  const role = sessionClaims?.metadata?.role;
  if (!isUserRole(role)) {
    redirect("/unauthorized");
  }

  const allowedRoles = routeAccessMap[routeKey];
  const isAllowed = allowedRoles.some((allowedRole) => allowedRole === role);
  if (!isAllowed) redirect(`/${role}`);

  return { role, userId };
}
