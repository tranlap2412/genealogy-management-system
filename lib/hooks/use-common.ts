import {
    QUERY_KEY_COMMON_LOCAL_COMMUNES,
    QUERY_KEY_COMMON_LOCAL_PROVINCE,
    STALE_TIME_COMMON_LOCAL_MS
} from "@/lib/constants/index";
import { CommonService } from "@/lib/services/common";
import { useQuery } from "@tanstack/react-query";

/** Fetch list of provinces */
export function useProvinces() {
  return useQuery({
    queryKey: QUERY_KEY_COMMON_LOCAL_PROVINCE,
    queryFn: () => CommonService.masterLocal({ type: "province" }),
    staleTime: STALE_TIME_COMMON_LOCAL_MS,
  });
}

/** Fetch list of communes for a specific province */
export function useCommunes(provinceId: number | string | null | undefined, keyword?: string) {
  return useQuery({
    queryKey: QUERY_KEY_COMMON_LOCAL_COMMUNES(provinceId ?? null, keyword),
    queryFn: () => CommonService.masterLocal({ type: "communes", parent_id: provinceId!, keyword }),
    enabled: !!provinceId && provinceId !== "0" && provinceId !== 0,
    staleTime: STALE_TIME_COMMON_LOCAL_MS,
  });
}

/** Fetch all master statuses (roles, types, etc.) */
export function useMasterStatus() {
  return useQuery({
    // bump key khi bổ sung genealogy_role_permission (demo RBAC)
    queryKey: ["common", "master", "status", "rbac-v1"],
    queryFn: () => CommonService.masterStatus(),
    staleTime: 1000 * 60 * 60, // 1 hour
  });
}
