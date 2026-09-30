import { api } from "@/lib/axios";
import { ApiRoutes } from "@/lib/constants";
import { demoSubmitKyc } from "@/lib/demo/kyc";
import { DEMO_MODE } from "@/lib/public-env";
import { getApiErrorMessage } from "@/lib/services/error-handler";
import type { ApiEnvelope } from "@/lib/types/api";
import { unwrapEnvelope } from "@/lib/types/api";

export type SubmitKycPayload = {
  firstname: string;
  lastname: string;
  gender: string;
  province_id: number;
  communes_id: number;
  street: string;
  passport: string;
  front_image: string;
  back_image: string;
  selfie_image: string;
};

export type SubmitKycResponse = {
  message?: string;
};

export const KycService = {
  submit: async (payload: SubmitKycPayload): Promise<SubmitKycResponse> => {
    if (DEMO_MODE) return demoSubmitKyc(payload);
    try {
      const { data } = await api.post<ApiEnvelope<SubmitKycResponse>>(ApiRoutes.user.profileKyc.path, payload);
      return unwrapEnvelope(data, "Gửi KYC thất bại.");
    } catch (err) {
      throw new Error(getApiErrorMessage(err, "Gửi KYC thất bại."));
    }
  },
} as const;
