import { DEFAULT_API_BASE_URL } from "@/lib/public-env";

export const DEFAULT_USER_AVATAR_PATH = "/avatar.jpg";
export const DEFAULT_FEMALE_AVATAR_PATH = "/avatar-female.jpg";

function apiBaseOrigin(): string {
  const fromEnv =
    typeof process !== "undefined" && process.env.NEXT_PUBLIC_API_BASE_URL
      ? process.env.NEXT_PUBLIC_API_BASE_URL.replace(/\/$/, "")
      : "";
  return fromEnv || DEFAULT_API_BASE_URL.replace(/\/$/, "");
}

export function resolveAvatarSrc(avatar: string | null | undefined, gender?: string): string {
  const v = typeof avatar === "string" ? avatar.trim() : "";
  if (!v) {
    return gender === "female" ? DEFAULT_FEMALE_AVATAR_PATH : DEFAULT_USER_AVATAR_PATH;
  }
  if (/^https?:\/\//i.test(v)) return v;
  if (v.startsWith("/")) return v;
  return `${apiBaseOrigin()}/image/temp/${encodeURIComponent(v)}`;
}

export function isRemoteOrBlobAvatarSrc(src: string): boolean {
  return /^https?:\/\//i.test(src) || src.startsWith("blob:");
}
