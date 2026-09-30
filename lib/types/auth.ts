import type { KycRecord, User } from "@/lib/auth/session";
import type { BioItem } from "./bio";

export type LoginPayload = { email: string; password: string };
export type RegisterPayload = { name: string; email: string; password: string; ref?: string };
export type ForgotPayload = { email: string };
export type ResendEmailPayload = { email: string };
export type VerifyOtpPayload = { email: string; otp: string };
export type ResetPasswordPayload = { email: string; code: string; newPassword: string };
export type VerifyLogin2FAPayload = { code: string; sessionId?: string; email?: string };
export type Toggle2FAPayload = { code: string };
export type ChangePasswordPayload = { old_password: string; new_password: string };

/** Body PUT cập nhật hồ sơ. */
export type ProfileUpdatePayload = {
  fullname: string;
  avatar?: string | null;
  phone: string | null;
  date_of_birth?: string | null;
  gender?: string | null;
  occupation?: string | null;
  date_of_death?: string | null;
  hometown_address: {
    province_id: number | null;
    communes_id: number | null;
    street: string | null;
    latitude?: string | null;
    longitude?: string | null;
  } | null;
  current_address: {
    province_id: number | null;
    communes_id: number | null;
    street: string | null;
    latitude?: string | null;
    longitude?: string | null;
  } | null;
};

export type ProfileUpdateResponse = { message: string };

export type LoginResponse = { token: string; user: User };
export type LoginVerifyResponse = { type: "VERIFY"; email: string; message: string };
export type Login2FARequiredResponse = {
  type: "REQUIRES_2FA";
  email: string;
  sessionId?: string;
  message?: string;
};
export type LoginResult = LoginResponse | LoginVerifyResponse | Login2FARequiredResponse;

export type RegisterResponse = { token: string | null; user: User | null; message?: string };
export type ForgotResponse = { requestId: string; message: string };
export type ResendEmailResponse = { message: string };
export type VerifyOtpResponse = { message?: string };
export type ResetPasswordResponse = { message: string };
export type VerifyLogin2FAResponse = LoginResponse;
export type Setup2FAResponse = { otpauthUrl?: string; qrCodeUrl?: string; secret?: string };
export type Toggle2FAResponse = { message?: string };
export type ChangePasswordResponse = { message: string };

/** Khớp `GET .../profile/info` và login — địa chỉ lồng trong `address`. */
export type ApiUserAddressProvince = {
  id?: number | string;
  code?: string;
  name?: string;
};

export type ApiUserAddressCommunes = {
  id?: number | string;
  code?: string;
  province_code?: string;
  name?: string;
};

export type ApiUserAddress = {
  id?: number | string;
  user_id?: number;
  province_id?: number;
  communes_id?: number;
  street?: string | null;
  latitude?: string | null;
  longitude?: string | null;
  created_at?: string;
  updated_at?: string;
  province?: ApiUserAddressProvince | null;
  communes?: ApiUserAddressCommunes | null;
};

export type ApiAuthUser = {
  id: number | string;
  fullname?: string;
  name?: string;
  email?: string;
  avatar?: string | null;
  phone?: string | null;
  province_id?: number | null;
  communes_id?: number | null;
  street?: string | null;
  address?: ApiUserAddress | null;
  referral_code?: string | null;
  ref?: unknown;
  parent?: unknown;
  mfa?: boolean;
  kyc?: boolean;
  status?: string;
  session_id?: string | null;
  created_at?: string;
  updated_at?: string;
  statistical?: unknown;
  kyc_record?: KycRecord | null;
  profile_detail?: {
    fullname?: string | null;
    avatar?: string | null;
    phone?: string | null;
    date_of_birth?: string | null;
    gender?: string | null;
    occupation?: string | null;
    date_of_death?: string | null;
    hometown_address?: ApiUserAddress | null;
    current_address?: ApiUserAddress | null;
    grave_address?: ApiUserAddress | null;
    [key: string]: unknown;
  } | null;
  biographies?: BioItem[];
};

export type LoginApiData = {
  token?: string;
  accessToken?: string;
  user?: ApiAuthUser;
  mfa_required?: boolean;
  session_id?: string;
  type?: string;
  role?: string;
};

