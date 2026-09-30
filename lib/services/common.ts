import { api } from "@/lib/axios";
import { ApiRoutes } from "@/lib/constants";
import * as DemoCommon from "@/lib/demo/common";
import { DEMO_MODE } from "@/lib/public-env";
import { getApiErrorMessage } from "@/lib/services/error-handler";
import type { ApiEnvelope } from "@/lib/types/api";
import { unwrapEnvelope } from "@/lib/types/api";
import type { CommonSingleUploadResponse, MasterLocalItem, MasterStatusData } from "@/lib/types/common";
import { compressImage } from "@/lib/utils/image";

function extractFileName(value: unknown): string | null {
  if (!value) return null;
  if (typeof value === "string") {
    const parts = value.split("/");
    return parts[parts.length - 1] || value;
  }
  if (typeof value === "object") {
    const obj = value as Record<string, unknown>;
    const nameLike = obj.filename ?? obj.file_name ?? obj.name ?? obj.path ?? obj.url;
    return typeof nameLike === "string" ? extractFileName(nameLike) : null;
  }
  return null;
}

export const CommonService = {
  singleUpload: async (file: File): Promise<string> => {
    if (DEMO_MODE) return DemoCommon.demoSingleUpload(file);
    try {
      let fileToUpload = file;

      // Automatically compress if it's an image and we are on the client side
      if (typeof window !== "undefined" && file.type.startsWith("image/")) {
        try {
          fileToUpload = await compressImage(file, {
            maxWidth: 1200,
            maxHeight: 1200,
            quality: 0.8,
          });
        } catch (compressErr) {
          console.error("Image compression failed, uploading original:", compressErr);
        }
      }

      const form = new FormData();
      form.append("file", fileToUpload);

      const { data } = await api.post<ApiEnvelope<CommonSingleUploadResponse>>(ApiRoutes.common.singleUpload.path, form, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      const res = unwrapEnvelope(data, "Tải file thất bại.");

      const filename =
        (typeof res.url === "string" ? extractFileName(res.url) : null) ??
        extractFileName(res.filename) ??
        extractFileName(res.file_name) ??
        extractFileName(res.name) ??
        extractFileName((res as { file?: unknown }).file);

      if (!filename) throw new Error("Phản hồi tải file thiếu tên file.");
      return filename;
    } catch (err) {
      throw new Error(getApiErrorMessage(err, "Tải file thất bại."));
    }
  },

  masterLocal: async (params: { type: string; parent_id?: number | string; keyword?: string }): Promise<MasterLocalItem[]> => {
    if (DEMO_MODE) return DemoCommon.demoMasterLocalFn(params);
    try {
      const { data } = await api.get<ApiEnvelope<MasterLocalItem[]>>(ApiRoutes.common.masterLocal.path, {
        params,
      });
      return unwrapEnvelope(data, "Không tải được danh mục địa phương.");
    } catch (err) {
      throw new Error(getApiErrorMessage(err, "Không tải được danh mục địa phương."));
    }
  },

  masterStatus: async (): Promise<MasterStatusData> => {
    if (DEMO_MODE) return DemoCommon.demoMasterStatusFn();
    try {
      const { data } = await api.get<ApiEnvelope<MasterStatusData>>(ApiRoutes.common.masterStatus.path);
      return unwrapEnvelope(data, "Không tải được danh mục trạng thái.");
    } catch (err) {
      throw new Error(getApiErrorMessage(err, "Không tải được danh mục trạng thái."));
    }
  },
} as const;
