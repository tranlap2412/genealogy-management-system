import axios from "axios";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function pickMessageFromData(data: unknown): string | undefined {
  if (!isRecord(data)) return undefined;
  const message = data.message;
  if (typeof message === "string" && message.trim()) return message.trim();
  const error = data.error;
  if (typeof error === "string" && error.trim()) return error.trim();
  return undefined;
}

export function getApiErrorMessage(error: unknown, fallback: string): string {
  if (axios.isAxiosError(error)) {
    const fromData = pickMessageFromData(error.response?.data);
    if (fromData) return fromData;
    if (typeof error.message === "string" && error.message.trim()) return error.message.trim();
    return fallback;
  }

  if (error instanceof Error && error.message.trim()) return error.message.trim();
  return fallback;
}

