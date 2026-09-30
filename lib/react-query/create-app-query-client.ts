import { isCancelledError, QueryCache, QueryClient } from "@tanstack/react-query";
import axios from "axios";
import { toast } from "sonner";

import { getApiErrorMessage } from "@/lib/services/error-handler";

/** Dùng với `useQuery({ meta: { skipGlobalErrorToast: true } })` khi tự xử lý lỗi / không muốn toast chung. */
export type AppQueryMeta = {
  skipGlobalErrorToast?: boolean;
};

const GLOBAL_QUERY_ERROR_TOAST_ID = "global-api-query-error";

function metaSkipsGlobalToast(meta: unknown): boolean {
  if (!meta || typeof meta !== "object") return false;
  return Boolean((meta as AppQueryMeta).skipGlobalErrorToast);
}

function shouldSilenceQueryErrorToast(error: unknown): boolean {
  if (typeof window === "undefined") return true;
  if (isCancelledError(error)) return true;
  if (axios.isAxiosError(error) && error.response?.status === 401) return true;
  const cause = error instanceof Error ? error.cause : undefined;
  if (axios.isAxiosError(cause) && cause.response?.status === 401) return true;
  return false;
}

export function createAppQueryClient(): QueryClient {
  return new QueryClient({
    queryCache: new QueryCache({
      onError: (error, query) => {
        if (metaSkipsGlobalToast(query.meta)) return;
        if (shouldSilenceQueryErrorToast(error)) return;
        const message = getApiErrorMessage(error, "Không tải được dữ liệu. Vui lòng thử lại.");
        toast.error(message, { id: GLOBAL_QUERY_ERROR_TOAST_ID, duration: 6000 });
      },
    }),
    defaultOptions: {
      queries: { staleTime: 60 * 1000 },
    },
  });
}
