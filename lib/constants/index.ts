export const QUERY_KEY_AUTH = ["auth"] as const;

export function QUERY_KEY_AUTH_SESSION_ME(token: string | null) {
  return ["auth", "me", token] as const;
}

export const STALE_TIME_AUTH_ME_MS = 1_000 * 60 * 5;
export const QUERY_KEY_AUTH_2FA_SETUP = ["auth", "2fa-setup"] as const;

export const QUERY_KEY_COMMON_LOCAL_PROVINCE = ["common", "masterLocal", "province"] as const;

/** Optional `keyword` keeps cache separate when communes are searched by keyword. */
export function QUERY_KEY_COMMON_LOCAL_COMMUNES(parentId: number | string | null, keyword?: string) {
  return ["common", "masterLocal", "communes", parentId ?? "", ...(keyword ? [keyword] : [])] as const;
}

/** Master local data changes rarely; align with shared hooks in `lib/hooks/use-common.ts`. */
export const STALE_TIME_COMMON_LOCAL_MS = 1_000 * 60 * 60;

export * from "./api-routes";
