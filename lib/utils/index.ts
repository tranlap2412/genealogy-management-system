import { resolveAvatarSrc } from "@/lib/client/user-avatar";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(date: string | number | Date | undefined | null, pattern: string = "dd/MM/yyyy"): string {
  if (date == null || String(date).trim() === "") return "—";

  // Handle simple year strings like "1990"
  const dateStr = String(date).trim();
  if (/^\d{4}$/.test(dateStr)) {
    return dateStr;
  }

  const d = new Date(date);
  if (isNaN(d.getTime())) {
    // Fallback: if it contains a year but fails Date parsing, try to extract digits
    const yearMatch = dateStr.match(/\d{4}/);
    return yearMatch ? yearMatch[0] : dateStr;
  }

  if (pattern === "yyyy") return String(d.getFullYear());

  return d.toLocaleDateString("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
}

const DATETIME_DISPLAY_OPTIONS: Intl.DateTimeFormatOptions = {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
};

export function formatDateTime(iso: string | undefined | null): string {
  if (iso == null || !String(iso).trim()) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleString("vi-VN", DATETIME_DISPLAY_OPTIONS);
}

export function formatDateTimeShort(iso: string | undefined | null): string {
  if (iso == null || !String(iso).trim()) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleString("vi-VN", {
    dateStyle: "short",
    timeStyle: "short",
  });
}

export function nowMs(): number {
  return new Date().valueOf();
}

export function getAvatarSrc(avatar?: string | null, gender?: string): string {
  return resolveAvatarSrc(avatar ?? null, gender);
}
