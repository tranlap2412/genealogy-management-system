import * as Yup from "yup";

const STRONG_PASSWORD_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z\d]).+$/;

export type LoginFormValues = {
  email: string;
  password: string;
};

export type RegisterFormValues = {
  fullName: string;
  email: string;
  password: string;
  confirmPassword: string;
  ref?: string;
};

export type ForgotPasswordFormValues = {
  email: string;
};

export type VerifyOtpFormValues = {
  email: string;
  otp: string;
};

export type ResetPasswordFormValues = {
  email: string;
  code: string;
  newPassword: string;
  confirmPassword: string;
};
 
export type ChangePasswordFormValues = {
  oldPassword: string;
  newPassword: string;
  confirmPassword: string;
};

export function createLoginSchema(): Yup.ObjectSchema<LoginFormValues> {
  return Yup.object({
    email: Yup.string().trim().email("Email không hợp lệ.").max(254).required("Vui lòng nhập email."),
    password: Yup.string().required("Vui lòng nhập mật khẩu."),
  }) as Yup.ObjectSchema<LoginFormValues>;
}

export function createRegisterSchema(): Yup.ObjectSchema<RegisterFormValues> {
  return Yup.object({
    fullName: Yup.string()
      .trim()
      .min(2, "Họ và tên tối thiểu 2 ký tự.")
      .max(80, "Họ và tên tối đa 80 ký tự.")
      .required("Vui lòng nhập họ và tên."),
    email: Yup.string().trim().email("Email không hợp lệ.").max(254).required("Vui lòng nhập email."),
    password: Yup.string()
      .min(6, "Mật khẩu tối thiểu 6 ký tự.")
      .matches(STRONG_PASSWORD_REGEX, "Mật khẩu cần chữ hoa, chữ thường, số và ký tự đặc biệt.")
      .required("Vui lòng nhập mật khẩu."),
    confirmPassword: Yup.string()
      .oneOf([Yup.ref("password")], "Mật khẩu xác nhận không khớp.")
      .required("Vui lòng xác nhận mật khẩu."),
    ref: Yup.string()
      .trim()
      .transform((v) => (v === "" ? undefined : v))
      .optional(),
  }) as Yup.ObjectSchema<RegisterFormValues>;
}

export function createForgotPasswordSchema(): Yup.ObjectSchema<ForgotPasswordFormValues> {
  return Yup.object({
    email: Yup.string().trim().email("Email không hợp lệ.").max(254).required("Vui lòng nhập email."),
  }) as Yup.ObjectSchema<ForgotPasswordFormValues>;
}

export function createVerifyOtpSchema(): Yup.ObjectSchema<VerifyOtpFormValues> {
  return Yup.object({
    email: Yup.string().trim().email("Email không hợp lệ.").max(254).required("Vui lòng nhập email."),
    otp: Yup.string()
      .trim()
      .matches(/^\d{6}$/, "Mã OTP không hợp lệ.")
      .required("Vui lòng nhập mã OTP."),
  }) as Yup.ObjectSchema<VerifyOtpFormValues>;
}

export function createResetPasswordSchema(): Yup.ObjectSchema<ResetPasswordFormValues> {
  return Yup.object({
    email: Yup.string().trim().email("Email không hợp lệ.").max(254).required("Vui lòng nhập email."),
    code: Yup.string()
      .trim()
      .matches(/^\d{6}$/, "Mã OTP không hợp lệ.")
      .required("Vui lòng nhập mã OTP."),
    newPassword: Yup.string()
      .min(6, "Mật khẩu tối thiểu 6 ký tự.")
      .matches(STRONG_PASSWORD_REGEX, "Mật khẩu cần chữ hoa, chữ thường, số và ký tự đặc biệt.")
      .required("Vui lòng nhập mật khẩu mới."),
    confirmPassword: Yup.string()
      .oneOf([Yup.ref("newPassword")], "Mật khẩu xác nhận không khớp.")
      .required("Vui lòng xác nhận mật khẩu mới."),
  }) as Yup.ObjectSchema<ResetPasswordFormValues>;
}
 
export function createChangePasswordSchema(): Yup.ObjectSchema<ChangePasswordFormValues> {
  return Yup.object({
    oldPassword: Yup.string().required("Vui lòng nhập mật khẩu cũ."),
    newPassword: Yup.string()
      .min(6, "Mật khẩu tối thiểu 6 ký tự.")
      .matches(STRONG_PASSWORD_REGEX, "Mật khẩu cần chữ hoa, chữ thường, số và ký tự đặc biệt.")
      .required("Vui lòng nhập mật khẩu mới."),
    confirmPassword: Yup.string()
      .oneOf([Yup.ref("newPassword")], "Mật khẩu xác nhận không khớp.")
      .required("Vui lòng xác nhận mật khẩu mới."),
  }) as Yup.ObjectSchema<ChangePasswordFormValues>;
}

