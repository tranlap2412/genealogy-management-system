import { getStoredToken, getStoredUser, setStoredAuth } from "@/lib/auth/session";
import { demoDelay } from "@/lib/demo/store";
import type { SubmitKycPayload, SubmitKycResponse } from "@/lib/services/kyc";

export async function demoSubmitKyc(payload: SubmitKycPayload): Promise<SubmitKycResponse> {
  await demoDelay(400);
  const user = getStoredUser();
  const token = getStoredToken();
  if (user && token) {
    setStoredAuth(token, {
      ...user,
      kyc: true,
      kyc_record: {
        status: "WAITING",
        firstname: payload.firstname,
        lastname: payload.lastname,
        gender: payload.gender,
        province_id: payload.province_id,
        communes_id: payload.communes_id,
        street: payload.street,
        passport: payload.passport,
        front_image: payload.front_image,
        back_image: payload.back_image,
        selfie_image: payload.selfie_image,
      },
    });
  }
  return { message: "Đã gửi KYC (demo — trạng thái WAITING)." };
}
