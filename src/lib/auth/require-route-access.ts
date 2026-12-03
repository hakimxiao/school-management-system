import { auth } from "@clerk/nextjs/server";
import {
  isUserRole,
  routeAccessMap,
  type RouteAccessKey,
  type UserRole,
} from "../route-access";
import { redirect } from "next/navigation";

const { isAuthenticated, redirectToSignIn, sessionClaims, userId } =
  await auth();

export const currentUserId = userId;

export async function requireRouteAccess(
  routeKey: RouteAccessKey,
): Promise<UserRole> {
  if (!isAuthenticated) return redirectToSignIn();

  const role = sessionClaims.metadata?.role;
  if (!isUserRole(role)) {
    redirect("/unauthorized");
  }

  const allowedRoles = routeAccessMap[routeKey];
  const isAllowed = allowedRoles.some((allowedRole) => allowedRole === role);
  if (!isAllowed) redirect(`/${role}`);

  return role;
}
