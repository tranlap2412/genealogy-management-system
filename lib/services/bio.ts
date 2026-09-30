import { api } from "@/lib/axios";
import { ApiRoutes } from "@/lib/constants";
import * as DemoBio from "@/lib/demo/bio";
import { DEMO_MODE } from "@/lib/public-env";
import { getApiErrorMessage } from "@/lib/services/error-handler";
import { type ApiEnvelope } from "@/lib/types/api";
import {
    type BioActionResponse, type BioItem,
    type BioListResponse,
    type CreateBioPayload,
    type UpdateBioPayload
} from "@/lib/types/bio";

export const BioService = {
  list: async (): Promise<BioListResponse> => {
    if (DEMO_MODE) return DemoBio.demoBioList();
    try {
      const { data } = await api.get<ApiEnvelope<BioListResponse>>(ApiRoutes.user.bio.list.path);
      if (!data.status) throw new Error(data.message?.trim() || "Lấy danh sách tiểu sử thất bại.");
      return data.data || { count: 0, rows: [] };
    } catch (err) {
      throw new Error(getApiErrorMessage(err, "Lấy danh sách tiểu sử thất bại."));
    }
  },

  create: async (payload: CreateBioPayload): Promise<BioActionResponse> => {
    if (DEMO_MODE) return DemoBio.demoBioCreate(payload);
    try {
      const { data } = await api.post<ApiEnvelope<BioItem>>(ApiRoutes.user.bio.create.path, payload);
      if (!data.status) throw new Error(data.message?.trim() || "Tạo tiểu sử thất bại.");
      return {
        message: data.message?.trim() || "Đã tạo tiểu sử thành công.",
        data: data.data!,
      };
    } catch (err) {
      throw new Error(getApiErrorMessage(err, "Tạo tiểu sử thất bại."));
    }
  },

  update: async (id: number, payload: UpdateBioPayload): Promise<BioActionResponse> => {
    if (DEMO_MODE) return DemoBio.demoBioUpdate(id, payload);
    try {
      const config = ApiRoutes.user.bio.update(id);
      const { data } = await api.put<ApiEnvelope<BioItem>>(config.path, payload);
      if (!data.status) throw new Error(data.message?.trim() || "Cập nhật tiểu sử thất bại.");
      return {
        message: data.message?.trim() || "Đã cập nhật tiểu sử thành công.",
        data: data.data!,
      };
    } catch (err) {
      throw new Error(getApiErrorMessage(err, "Cập nhật tiểu sử thất bại."));
    }
  },

  delete: async (id: number): Promise<{ message: string }> => {
    if (DEMO_MODE) return DemoBio.demoBioDelete(id);
    try {
      const config = ApiRoutes.user.bio.delete(id);
      const { data } = await api.delete<ApiEnvelope<null>>(config.path);
      if (!data.status) throw new Error(data.message?.trim() || "Xóa tiểu sử thất bại.");
      return {
        message: data.message?.trim() || "Đã xóa tiểu sử thành công.",
      };
    } catch (err) {
      throw new Error(getApiErrorMessage(err, "Xóa tiểu sử thất bại."));
    }
  },
};
