import type { User } from "@/lib/auth/session";
import { getStoredToken, getStoredUser, setStoredAuth } from "@/lib/auth/session";
import {
  DEMO_ACCOUNTS,
  DEMO_PASSWORD,
  findDemoAccount,
  findDemoUserByEmail,
} from "@/lib/demo/accounts";
import { demoDelay } from "@/lib/demo/store";
import type {
  ChangePasswordPayload,
  ChangePasswordResponse,
  ForgotPayload,
  ForgotResponse,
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
  VerifyOtpResponse,
} from "@/lib/types/auth";

export const DEMO_TOKEN_PREFIX = "demo-session:";

export function isDemoToken(token: string | null | undefined): boolean {
  return typeof token === "string" && token.startsWith(DEMO_TOKEN_PREFIX);
}

function makeToken(userId: string): string {
  const rand =
    typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID()
      : String(Date.now());
  return `${DEMO_TOKEN_PREFIX}${userId}:${rand}`;
}

export async function demoLogin(payload: LoginPayload): Promise<LoginResult> {
  await demoDelay();
  const account = findDemoAccount(payload.email, payload.password);
  if (!account) {
    // Cho phép bất kỳ email nào với mật khẩu demo chung (tiện thử)
    if (payload.password === DEMO_PASSWORD) {
      const existing = findDemoUserByEmail(payload.email);
      const user: User = existing ?? {
        id: "99",
        fullname: payload.email.split("@")[0] || "Khách demo",
        name: payload.email.split("@")[0] || "Khách demo",
        email: payload.email.trim(),
        avatar: null,
        status: "ACTIVE",
        mfa: false,
        kyc: false,
      };
      const token = makeToken(user.id);
      return { token, user };
    }
    throw new Error("Email hoặc mật khẩu không đúng. Thử admin@dongtoc.com / Demo@123");
  }
  const token = makeToken(account.user.id);
  return { token, user: { ...account.user } };
}

export async function demoVerifyLogin2FA(
  payload: VerifyLogin2FAPayload
): Promise<VerifyLogin2FAResponse> {
  await demoDelay();
  if (!payload.code || payload.code.trim().length < 4) {
    throw new Error("Mã xác thực không đúng.");
  }
  const email = payload.email?.trim() || DEMO_ACCOUNTS[0].email;
  const user = findDemoUserByEmail(email) ?? DEMO_ACCOUNTS[0].user;
  return { token: makeToken(user.id), user: { ...user } };
}

export async function demoRegister(payload: RegisterPayload): Promise<RegisterResponse> {
  await demoDelay();
  const user: User = {
    id: String(Date.now() % 100000),
    fullname: payload.name,
    name: payload.name,
    email: payload.email.trim(),
    avatar: null,
    status: "ACTIVE",
    mfa: false,
    kyc: false,
  };
  const token = makeToken(user.id);
  return {
    token,
    user,
    message: "Đăng ký demo thành công (không gọi API).",
  };
}

export async function demoMe(): Promise<User> {
  await demoDelay(80);
  const token = getStoredToken();
  if (!isDemoToken(token)) throw new Error("Không tải được hồ sơ.");
  const stored = getStoredUser();
  if (stored) return stored;
  return { ...DEMO_ACCOUNTS[0].user };
}

export async function demoUpdateProfile(payload: ProfileUpdatePayload): Promise<ProfileUpdateResponse> {
  await demoDelay();
  const user = getStoredUser();
  const token = getStoredToken();
  if (user && token) {
    const next: User = {
      ...user,
      fullname: payload.fullname,
      name: payload.fullname,
      avatar: payload.avatar ?? user.avatar,
      phone: payload.phone,
      date_of_birth: payload.date_of_birth ?? user.date_of_birth,
      gender: payload.gender ?? user.gender,
      occupation: payload.occupation ?? user.occupation,
      date_of_death: payload.date_of_death ?? user.date_of_death,
      hometown_address: payload.hometown_address
        ? {
            province_id: payload.hometown_address.province_id ?? undefined,
            communes_id: payload.hometown_address.communes_id ?? undefined,
            street: payload.hometown_address.street,
            latitude: payload.hometown_address.latitude,
            longitude: payload.hometown_address.longitude,
          }
        : user.hometown_address,
      current_address: payload.current_address
        ? {
            province_id: payload.current_address.province_id ?? undefined,
            communes_id: payload.current_address.communes_id ?? undefined,
            street: payload.current_address.street,
            latitude: payload.current_address.latitude,
            longitude: payload.current_address.longitude,
          }
        : user.current_address,
      province_id: payload.current_address?.province_id ?? user.province_id,
      communes_id: payload.current_address?.communes_id ?? user.communes_id,
      street: payload.current_address?.street ?? user.street,
    };
    setStoredAuth(token, next);
  }
  return { message: "Đã cập nhật hồ sơ (demo)." };
}

export async function demoChangePassword(
  _payload: ChangePasswordPayload
): Promise<ChangePasswordResponse> {
  await demoDelay();
  return { message: "Đã đổi mật khẩu (demo — không lưu thật)." };
}

export async function demoForgotPassword(_payload: ForgotPayload): Promise<ForgotResponse> {
  await demoDelay();
  return {
    requestId: "demo-forgot",
    message: "OTP demo: dùng mã 123456 (không gửi email thật).",
  };
}

export async function demoResendEmail(_payload: ResendEmailPayload): Promise<ResendEmailResponse> {
  await demoDelay();
  return { message: "Đã gửi lại email xác minh (demo)." };
}

export async function demoVerifyOtp(payload: VerifyOtpPayload): Promise<VerifyOtpResponse> {
  await demoDelay();
  if (payload.otp !== "123456") throw new Error("Mã OTP không đúng. Demo: 123456");
  return { message: "Xác minh thành công (demo)." };
}

export async function demoResetPassword(
  payload: ResetPasswordPayload
): Promise<ResetPasswordResponse> {
  await demoDelay();
  if (payload.code !== "123456") throw new Error("Mã OTP không đúng. Demo: 123456");
  return { message: "Đặt lại mật khẩu thành công (demo)." };
}

export async function demoSetup2FA(): Promise<Setup2FAResponse> {
  await demoDelay();
  return {
    secret: "DEMO2FASECRETKEY",
    otpauthUrl: "otpauth://totp/DongToc:admin@dongtoc.com?secret=DEMO2FASECRETKEY&issuer=DongToc",
    qrCodeUrl: undefined,
  };
}

export async function demoEnable2FA(payload: Toggle2FAPayload): Promise<Toggle2FAResponse> {
  await demoDelay();
  if (!payload.code?.trim()) throw new Error("Nhập mã 2FA.");
  const user = getStoredUser();
  const token = getStoredToken();
  if (user && token) setStoredAuth(token, { ...user, mfa: true });
  return { message: "Đã bật 2FA (demo)." };
}

export async function demoDisable2FA(payload: Toggle2FAPayload): Promise<Toggle2FAResponse> {
  await demoDelay();
  if (!payload.code?.trim()) throw new Error("Nhập mã 2FA.");
  const user = getStoredUser();
  const token = getStoredToken();
  if (user && token) setStoredAuth(token, { ...user, mfa: false });
  return { message: "Đã tắt 2FA (demo)." };
}
