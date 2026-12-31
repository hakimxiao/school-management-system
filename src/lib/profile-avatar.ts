import type { UserRole } from "./route-access";

export type ProfileAvatarRole = Extract<UserRole, "teacher" | "student" | "parent">;
export type ProfileSex = "MALE" | "FEMALE" | string | null | undefined;

const roleFallbacks: Record<ProfileAvatarRole, { male: string; female: string }> = {
  teacher: {
    male: "/guru-cowok.png",
    female: "/guru-cewek.png",
  },
  student: {
    male: "/siswa-cowok.png",
    female: "/siswa-cewek.png",
  },
  parent: {
    male: "/orangtua-umum.png",
    female: "/orangtua-umum.png",
  },
};

export const getProfileAvatarFallback = (
  role: ProfileAvatarRole,
  sex?: ProfileSex,
): string => {
  if (role === "parent") return "/orangtua-umum.png";
  return sex === "FEMALE" ? roleFallbacks[role].female : roleFallbacks[role].male;
};

export const getRoleAvatarFallback = (role: UserRole): string => {
  if (role === "student" || role === "teacher" || role === "parent") {
    return getProfileAvatarFallback(role);
  }
  return "/guru-cowok.png";
};

export const getCustomProfileImage = (
  img?: string | null,
): string | undefined => {
  if (!img || img === "/noAvatar.png" || img === "/avatar.png") return undefined;
  return img;
};

export const getProfileImageSource = (
  img: string | null | undefined,
  role: ProfileAvatarRole,
  sex?: ProfileSex,
): string => getCustomProfileImage(img) ?? getProfileAvatarFallback(role, sex);
