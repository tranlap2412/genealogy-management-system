import { type User } from "@/lib/auth/session";
import { api } from "@/lib/axios";
import { ApiRoutes } from "@/lib/constants";
import * as DemoAuth from "@/lib/demo/auth";
import { DEMO_MODE } from "@/lib/public-env";
import { getApiErrorMessage } from "@/lib/services/error-handler";
import type { ApiEnvelope } from "@/lib/types/api";
import { unwrapEnvelope } from "@/lib/types/api";
import type {
    ApiAuthUser,
    ChangePasswordPayload,
    ChangePasswordResponse,
    ForgotPayload,
    ForgotResponse,
    LoginApiData,
    LoginPayload,
    LoginResult,
    ProfileUpdatePayload,
    ProfileUpdateResponse,
    RegisterPayload,
    RegisterResponse,
    ResendEmailPayload,
    ResendEmailResponse,
    ResetPasswordPayload,
    ResetPasswordResponse,
    Setup2FAResponse,
    Toggle2FAPayload,
    Toggle2FAResponse,
    VerifyLogin2FAPayload,
    VerifyLogin2FAResponse,
    VerifyOtpPayload,
    VerifyOtpResponse
} from "@/lib/types/auth";
import axios from "axios";

function pickVerifyResult(data: unknown, email: string): Extract<LoginResult, { type: "VERIFY" }> | null {
  if ((data as { data?: { type?: unknown } })?.data?.type !== "VERIFY") return null;
  const message = (data as { message?: unknown })?.message;
  return {
    type: "VERIFY",
    email,
    message: typeof message === "string" ? message.trim() : "",
  };
}

function mapApiAuthUser(data: ApiAuthUser): User {
  const profile = data.profile_detail ?? null;
  const addr = data.address ?? profile?.current_address ?? null;
  const province_id = addr?.province_id ?? data.province_id ?? null;
  const communes_id = addr?.communes_id ?? data.communes_id ?? null;
  const street = addr?.street ?? data.street ?? null;
  const fullname = data.fullname ?? data.name ?? profile?.fullname ?? "";

  return {
    id: String(data.id),
    fullname,
    name: data.name ?? fullname,
    email: data.email,
    avatar: data.avatar ?? profile?.avatar ?? null,
    phone: data.phone ?? profile?.phone ?? null,
    date_of_birth: profile?.date_of_birth ?? null,
    gender: profile?.gender ?? null,
    occupation: profile?.occupation ?? null,
    date_of_death: profile?.date_of_death ?? null,
    province_id,
    communes_id,
    street,
    hometown_address: profile?.hometown_address
      ? {
        province_id: profile.hometown_address.province_id,
        communes_id: profile.hometown_address.communes_id,
        street: profile.hometown_address.street ?? null,
        latitude: (profile.hometown_address as { latitude?: string | null }).latitude ?? null,
        longitude: (profile.hometown_address as { longitude?: string | null }).longitude ?? null,
        province: profile.hometown_address.province
          ? {
            id: Number(profile.hometown_address.province.id),
            code: String(profile.hometown_address.province.code ?? ""),
            name: String(profile.hometown_address.province.name ?? ""),
          }
          : null,
        communes: profile.hometown_address.communes
          ? {
            id: Number(profile.hometown_address.communes.id),
            code: String(profile.hometown_address.communes.code ?? ""),
            province_code: String(profile.hometown_address.communes.province_code ?? ""),
            name: String(profile.hometown_address.communes.name ?? ""),
          }
          : null,
      }
      : null,
    current_address: profile?.current_address
      ? {
        province_id: profile.current_address.province_id,
        communes_id: profile.current_address.communes_id,
        street: profile.current_address.street ?? null,
        latitude: (profile.current_address as { latitude?: string | null }).latitude ?? null,
        longitude: (profile.current_address as { longitude?: string | null }).longitude ?? null,
        province: profile.current_address.province
          ? {
            id: Number(profile.current_address.province.id),
            code: String(profile.current_address.province.code ?? ""),
            name: String(profile.current_address.province.name ?? ""),
          }
          : null,
        communes: profile.current_address.communes
          ? {
            id: Number(profile.current_address.communes.id),
            code: String(profile.current_address.communes.code ?? ""),
            province_code: String(profile.current_address.communes.province_code ?? ""),
            name: String(profile.current_address.communes.name ?? ""),
          }
          : null,
      }
      : null,
    grave_address: profile?.grave_address
      ? {
        province_id: profile.grave_address.province_id,
        communes_id: profile.grave_address.communes_id,
        street: profile.grave_address.street ?? null,
        latitude: (profile.grave_address as { latitude?: string | null }).latitude ?? null,
        longitude: (profile.grave_address as { longitude?: string | null }).longitude ?? null,
        province: profile.grave_address.province
          ? {
            id: Number(profile.grave_address.province.id),
            code: String(profile.grave_address.province.code ?? ""),
            name: String(profile.grave_address.province.name ?? ""),
          }
          : null,
        communes: profile.grave_address.communes
          ? {
            id: Number(profile.grave_address.communes.id),
            code: String(profile.grave_address.communes.code ?? ""),
            province_code: String(profile.grave_address.communes.province_code ?? ""),
            name: String(profile.grave_address.communes.name ?? ""),
          }
          : null,
      }
      : null,
    mfa: typeof data.mfa === "boolean" ? data.mfa : false,
    kyc: data.kyc,
    kyc_record: data.kyc_record ?? null,
    status: data.status,
    session_id: data.session_id ?? null,
    address: addr
      ? {
        province_id: addr.province_id,
        communes_id: addr.communes_id,
        street: addr.street ?? null,
        province:
          addr.province != null && addr.province.id != null
            ? {
              id: Number(addr.province.id),
              code: String(addr.province.code ?? ""),
              name: String(addr.province.name ?? ""),
            }
            : null,
        communes:
          addr.communes != null && addr.communes.id != null
            ? {
              id: Number(addr.communes.id),
              code: String(addr.communes.code ?? ""),
              province_code: String(addr.communes.province_code ?? ""),
              name: String(addr.communes.name ?? ""),
            }
            : null,
      }
      : null,
    biographies: data.biographies ?? [],
  };
}

function normalizeUser(data: LoginApiData["user"]): User | null {
  if (data == null || data.id == null) return null;
  return mapApiAuthUser(data);
}

function pickToken(data: LoginApiData): string {
  return (data.token?.trim() || data.accessToken?.trim() || "");
}

export const AuthService = {
  login: async (payload: LoginPayload): Promise<LoginResult> => {
    if (DEMO_MODE) return DemoAuth.demoLogin(payload);
    try {
      const { data } = await api.post<ApiEnvelope<LoginApiData>>(ApiRoutes.auth.login.path, payload);
      if (!data.status || !data.data) {
        throw new Error(data.message?.trim() || "Đăng nhập thất bại. Vui lòng thử lại.");
      }

      const auth = data.data;
      const requires2FA = Boolean(auth.mfa_required);
      const token = pickToken(auth);
      const normalizedUser = normalizeUser(auth.user);

      if (requires2FA) {
        return {
          type: "REQUIRES_2FA",
          email: payload.email.trim(),
          sessionId: auth.session_id?.trim() || undefined,
          message: data.message?.trim() || undefined,
        };
      }

      if (!token || !normalizedUser) {
        throw new Error(data.message?.trim() || "Đăng nhập thất bại. Vui lòng thử lại.");
      }

      return { token, user: normalizedUser };
    } catch (err) {
      const verify = pickVerifyResult(axios.isAxiosError(err) ? err.response?.data : null, payload.email);
      if (verify) return verify;
      throw new Error(getApiErrorMessage(err, "Đăng nhập thất bại. Vui lòng thử lại."));
    }
  },

  verifyLogin2FA: async (payload: VerifyLogin2FAPayload): Promise<VerifyLogin2FAResponse> => {
    if (DEMO_MODE) return DemoAuth.demoVerifyLogin2FA(payload);
    try {
      const { data } = await api.post<ApiEnvelope<LoginApiData>>(ApiRoutes.auth.verifyLogin2FA.path, {
        session_id: payload.sessionId,
        mfa: payload.code,
      });
      const auth = unwrapEnvelope(data, "Mã xác thực không đúng.");
      const token = pickToken(auth);
      const user = normalizeUser(auth.user);
      if (!token || !user) throw new Error(data.message?.trim() || "Mã xác thực không đúng.");
      return { token, user };
    } catch (err) {
      throw new Error(getApiErrorMessage(err, "Mã xác thực không đúng."));
    }
  },

  setup2FA: async (): Promise<Setup2FAResponse> => {
    if (DEMO_MODE) return DemoAuth.demoSetup2FA();
    try {
      const { data } = await api.post<ApiEnvelope<{ key?: string; url?: string; base64?: string }>>(
        ApiRoutes.auth.setup2FA.path,
        {}
      );
      const res = unwrapEnvelope(data, "Không lấy được dữ liệu cài đặt 2FA.");
      return {
        otpauthUrl: res.url,
        qrCodeUrl: res.base64,
        secret: res.key,
      };
    } catch (err) {
      throw new Error(getApiErrorMessage(err, "Không lấy được dữ liệu cài đặt 2FA."));
    }
  },

  enable2FA: async (payload: Toggle2FAPayload): Promise<Toggle2FAResponse> => {
    if (DEMO_MODE) return DemoAuth.demoEnable2FA(payload);
    try {
      const { data } = await api.post<ApiEnvelope<{ message?: string }>>(ApiRoutes.auth.enable2FA.path, {
        mfa: payload.code,
      });
      if (!data.status) throw new Error(data.message?.trim() || "Bật 2FA thất bại.");
      return { message: data.data?.message?.trim() || data.message?.trim() };
    } catch (err) {
      throw new Error(getApiErrorMessage(err, "Bật 2FA thất bại."));
    }
  },

  disable2FA: async (payload: Toggle2FAPayload): Promise<Toggle2FAResponse> => {
    if (DEMO_MODE) return DemoAuth.demoDisable2FA(payload);
    try {
      const { data } = await api.post<ApiEnvelope<{ message?: string }>>(ApiRoutes.auth.disable2FA.path, {
        mfa: payload.code,
      });
      if (!data.status) throw new Error(data.message?.trim() || "Tắt 2FA thất bại.");
      return { message: data.data?.message?.trim() || data.message?.trim() };
    } catch (err) {
      throw new Error(getApiErrorMessage(err, "Tắt 2FA thất bại."));
    }
  },

  register: async (payload: RegisterPayload): Promise<RegisterResponse> => {
    if (DEMO_MODE) return DemoAuth.demoRegister(payload);
    try {
      const refTrimmed = payload.ref?.trim();
      const body: Record<string, string> = {
        email: payload.email,
        password: payload.password,
        fullname: payload.name,
      };
      if (refTrimmed) body.ref = refTrimmed;

      const { data } = await api.post<ApiEnvelope<LoginApiData>>(ApiRoutes.auth.register.path, body);
      if (!data.status) {
        throw new Error(data.message?.trim() || "Đăng ký thất bại. Vui lòng thử lại.");
      }
      if (!data.data) {
        return { token: null, user: null, message: data.message?.trim() || "Thành công!" };
      }
      const user = normalizeUser(data.data.user);
      const token = pickToken(data.data);
      if (!user || !token) throw new Error(data.message?.trim() || "Đăng ký thất bại. Vui lòng thử lại.");
      return { token, user, message: data.message?.trim() };
    } catch (err) {
      throw new Error(getApiErrorMessage(err, "Đăng ký thất bại. Vui lòng thử lại."));
    }
  },

  forgotPassword: async (payload: ForgotPayload): Promise<ForgotResponse> => {
    if (DEMO_MODE) return DemoAuth.demoForgotPassword(payload);
    try {
      const { data } = await api.post<ApiEnvelope<{ requestId?: string; message?: string }>>(
        ApiRoutes.auth.forgot.path,
        payload
      );
      if (!data.status) throw new Error(data.message?.trim() || "Có lỗi xảy ra.");
      return {
        requestId: data.data?.requestId?.trim() || "unknown",
        message:
          data.data?.message?.trim() ||
          data.message?.trim() ||
          "OTP đã được gửi tới email. Đang chuyển trang...",
      };
    } catch (err) {
      throw new Error(getApiErrorMessage(err, "Có lỗi xảy ra."));
    }
  },

  resendEmail: async (payload: ResendEmailPayload): Promise<ResendEmailResponse> => {
    if (DEMO_MODE) return DemoAuth.demoResendEmail(payload);
    try {
      const { data } = await api.post<ApiEnvelope<{ message?: string }>>(
        ApiRoutes.auth.resendEmail.path,
        payload
      );
      if (!data.status) throw new Error(data.message?.trim() || "Gửi lại email thất bại.");
      return { message: data.data?.message?.trim() || data.message?.trim() || "Đã gửi lại email xác minh!" };
    } catch (err) {
      throw new Error(getApiErrorMessage(err, "Gửi lại email thất bại."));
    }
  },

  verifyOtp: async (payload: VerifyOtpPayload): Promise<VerifyOtpResponse> => {
    if (DEMO_MODE) return DemoAuth.demoVerifyOtp(payload);
    try {
      const { data } = await api.post<ApiEnvelope<null>>(ApiRoutes.auth.verifyOtp.path, {
        email: payload.email,
        code: payload.otp,
      });
      if (!data.status) throw new Error(data.message?.trim() || "Mã OTP không đúng.");
      return { message: data.message?.trim() };
    } catch (err) {
      throw new Error(getApiErrorMessage(err, "Mã OTP không đúng."));
    }
  },

  resetPassword: async (payload: ResetPasswordPayload): Promise<ResetPasswordResponse> => {
    if (DEMO_MODE) return DemoAuth.demoResetPassword(payload);
    try {
      const { data } = await api.post<ApiEnvelope<{ message?: string }>>(ApiRoutes.auth.resetPassword.path, {
        email: payload.email,
        code: payload.code,
        password: payload.newPassword,
      });
      if (!data.status) throw new Error(data.message?.trim() || "Đặt lại mật khẩu thất bại.");
      return { message: data.data?.message?.trim() || data.message?.trim() || "Đặt lại mật khẩu thành công." };
    } catch (err) {
      throw new Error(getApiErrorMessage(err, "Đặt lại mật khẩu thất bại."));
    }
  },

  me: async (): Promise<User> => {
    if (DEMO_MODE) return DemoAuth.demoMe();
    const { data: envelope } = await api.get<ApiEnvelope<LoginApiData["user"]>>(ApiRoutes.auth.me.path);
    const picked = unwrapEnvelope(envelope, "Không tải được hồ sơ.");
    const user = normalizeUser(picked);
    if (!user) throw new Error("Không tải được hồ sơ.");
    return user;
  },

  updateProfile: async (payload: ProfileUpdatePayload): Promise<ProfileUpdateResponse> => {
    if (DEMO_MODE) return DemoAuth.demoUpdateProfile(payload);
    try {
      const { data } = await api.put<ApiEnvelope<{ message?: string }>>(ApiRoutes.user.profileUpdate.path, payload);
      if (!data.status) throw new Error(data.message?.trim() || "Cập nhật hồ sơ thất bại.");
      return {
        message: data.data?.message?.trim() || data.message?.trim() || "Đã cập nhật hồ sơ.",
      };
    } catch (err) {
      throw new Error(getApiErrorMessage(err, "Cập nhật hồ sơ thất bại."));
    }
  },

  changePassword: async (payload: ChangePasswordPayload): Promise<ChangePasswordResponse> => {
    if (DEMO_MODE) return DemoAuth.demoChangePassword(payload);
    try {
      const { data } = await api.put<ApiEnvelope<{ message?: string }>>(ApiRoutes.user.changePassword.path, payload);
      if (!data.status) throw new Error(data.message?.trim() || "Đổi mật khẩu thất bại.");
      return {
        message: data.data?.message?.trim() || data.message?.trim() || "Đã đổi mật khẩu thành công.",
      };
    } catch (err) {
      throw new Error(getApiErrorMessage(err, "Đổi mật khẩu thất bại."));
    }
  },
};

