import type { BioItem } from "@/lib/types/bio";

const AUTH_TOKEN_KEY = "genealogy_token";
const AUTH_USER_KEY = "genealogy_user";

/** Địa chỉ đã chuẩn hoá để hiển thị (từ API `address`). */
export type UserAddressSnapshot = {
  province_id?: number;
  communes_id?: number;
  street?: string | null;
  latitude?: string | null;
  longitude?: string | null;
  province?: { id: number; code: string; name: string } | null;
  communes?: { id: number; code: string; province_code: string; name: string } | null;
};

export type KycRecord = {
  status?: string;
  firstname?: string;
  lastname?: string;
  gender?: string;
  province_id?: number;
  communes_id?: number;
  street?: string;
  passport?: string;
  front_image?: string;
  back_image?: string;
  selfie_image?: string;
  [key: string]: unknown;
};

export type User = {
  id: string;
  fullname?: string;
  name?: string;
  email?: string;
  avatar?: string | null;
  phone?: string | null;
  date_of_birth?: string | null;
  gender?: string | null;
  occupation?: string | null;
  date_of_death?: string | null;
  province_id?: number | null;
  communes_id?: number | null;
  street?: string | null;
  hometown_address?: UserAddressSnapshot | null;
  current_address?: UserAddressSnapshot | null;
  grave_address?: UserAddressSnapshot | null;
  mfa?: boolean;
  kyc?: boolean;
  kyc_record?: KycRecord | null;
  status?: string;
  session_id?: string | null;
  address?: UserAddressSnapshot | null;
  biographies?: BioItem[];
};

export function getStoredToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(AUTH_TOKEN_KEY);
}

export function setStoredAuth(token: string, user: User): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(AUTH_TOKEN_KEY, token);
  localStorage.setItem(AUTH_USER_KEY, JSON.stringify(user));
}

export function getStoredUser(): User | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(AUTH_USER_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as User;
  } catch {
    return null;
  }
}

export function clearStoredAuth(): void {
  if (typeof window === "undefined") return;
  localStorage.removeItem(AUTH_TOKEN_KEY);
  localStorage.removeItem(AUTH_USER_KEY);
}

