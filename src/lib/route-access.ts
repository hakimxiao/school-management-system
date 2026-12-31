const userRoles = ["admin", "student", "teacher", "parent"] as const;

export type UserRole = (typeof userRoles)[number];

export function isUserRole(value: unknown): value is UserRole {
  return (
    typeof value === "string" &&
    userRoles.some((userRole) => userRole === value)
  );
}

type RouteAccessMap = Record<string, readonly UserRole[]>;

export const routeAccessMap = {
  "/admin(.*)": ["admin"],
  "/student(.*)": ["student"],
  "/teacher(.*)": ["teacher"],
  "/parent(.*)": ["parent"],
  "/list/teachers": ["admin", "teacher"],
  "/list/students": ["admin", "teacher"],
  "/list/parents": ["admin", "teacher"],
  "/list/subjects": ["admin"],
  "/list/classes": ["admin", "teacher"],
  "/list/exams": ["admin", "teacher", "student", "parent"],
  "/list/assignments": ["admin", "teacher", "student", "parent"],
  "/list/results": ["admin", "teacher", "student", "parent"],
  "/list/attendance": ["admin", "teacher", "student", "parent"],
  "/list/events": ["admin", "teacher", "student", "parent"],
  "/list/announcements": ["admin", "teacher", "student", "parent"],
  "/list/lessons": ["admin", "teacher", "student", "parent"],
  "/qna": ["admin", "teacher", "student", "parent"],
} as const satisfies RouteAccessMap;

export type RouteAccessKey = keyof typeof routeAccessMap;
