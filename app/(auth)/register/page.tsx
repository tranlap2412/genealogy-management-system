"use client";

import { AuthSplitLayout } from "@/components/auth/AuthSplitLayout";
import { BackLink } from "@/components/auth/BackLink";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { getApiErrorMessage } from "@/lib/services/error-handler";
import { useAuth } from "@/lib/state/AuthContext";
import { createRegisterSchema, type RegisterFormValues } from "@/lib/validations/auth";
import { yupResolver } from "@hookform/resolvers/yup";
import { Eye, EyeOff, Lock, Mail, ShieldCheck, User } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

export default function RegisterPage() {
  const { register: doRegister } = useAuth();
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const schema = createRegisterSchema();
  const {
    register,
    handleSubmit,
    formState: { errors, touchedFields, isValid, isDirty },
  } = useForm<RegisterFormValues>({
    resolver: yupResolver(schema),
    mode: "onChange",
    defaultValues: { fullName: "", email: "", password: "", confirmPassword: "", ref: undefined },
  });

  const onRegisterSubmit = handleSubmit(async ({ fullName, email, password, ref }) => {
    setLoading(true);
    try {
      const normalizedEmail = email.trim();
      await doRegister(fullName.trim(), normalizedEmail, password, ref?.trim() || undefined);
      toast.success("Đăng ký thành công. Vui lòng xác minh email.");
      setTimeout(() => {
        router.replace(`/verify-otp?email=${encodeURIComponent(normalizedEmail)}`);
      }, 800);
    } catch (err) {
      toast.error(getApiErrorMessage(err, "Đăng ký thất bại. Vui lòng thử lại."));
    } finally {
      setLoading(false);
    }
  });

  return (
    <AuthSplitLayout subtitle="Xây dựng nền tảng vững chắc cho thế hệ sau. Bắt đầu với một hồ sơ gia phả chuẩn xác và minh bạch.">
      <div className="mb-10 mt-8 lg:mt-0">
        <h1 className="text-4xl font-heading font-extrabold text-stone-900 mb-2">Tạo Tài Khoản</h1>
        <p className="text-stone-500">Trở thành một phần của mạng lưới di sản bất biến.</p>
      </div>

      <form className="space-y-5" onSubmit={onRegisterSubmit} noValidate>
        <Input
          id="fullName"
          type="text"
          placeholder="Nguyễn Văn An"
          label="Họ và Tên"
          startIcon={<User className="w-5 h-5" />}
          autoComplete="name"
          error={Boolean(touchedFields.fullName && errors.fullName)}
          errorText={touchedFields.fullName ? errors.fullName?.message : undefined}
          {...register("fullName")}
        />

        <Input
          id="email"
          type="email"
          placeholder="an.nguyen@dongtoc.com"
          label="Địa chỉ Email"
          startIcon={<Mail className="w-5 h-5" />}
          autoComplete="email"
          spellCheck={false}
          error={Boolean(touchedFields.email && errors.email)}
          errorText={touchedFields.email ? errors.email?.message : undefined}
          {...register("email")}
        />

        <Input
          id="password"
          type={showPassword ? "text" : "password"}
          placeholder="••••••••"
          label="Mật khẩu"
          startIcon={<Lock className="w-5 h-5" />}
          endIcon={showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
          endIconButtonProps={{
            onClick: () => setShowPassword((v) => !v),
            "aria-label": showPassword ? "Ẩn mật khẩu" : "Hiện mật khẩu",
          }}
          autoComplete="new-password"
          error={Boolean(touchedFields.password && errors.password)}
          errorText={touchedFields.password ? errors.password?.message : undefined}
          {...register("password")}
        />

        <Input
          id="confirmPassword"
          type={showConfirmPassword ? "text" : "password"}
          placeholder="••••••••"
          label="Xác nhận mật khẩu"
          startIcon={<Lock className="w-5 h-5" />}
          endIcon={showConfirmPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
          endIconButtonProps={{
            onClick: () => setShowConfirmPassword((v) => !v),
            "aria-label": showConfirmPassword ? "Ẩn mật khẩu" : "Hiện mật khẩu",
          }}
          autoComplete="new-password"
          error={Boolean(touchedFields.confirmPassword && errors.confirmPassword)}
          errorText={touchedFields.confirmPassword ? errors.confirmPassword?.message : undefined}
          {...register("confirmPassword")}
        />

        <Button
          type="submit"
          className="w-full"
          loading={loading}
          loadingText="Đang tạo tài khoản..."
          disabled={!isDirty || !isValid || loading}
        >
          Đăng ký <ShieldCheck className="w-4 h-4" />
        </Button>
      </form>

      <div className="mt-8 pt-8 border-t border-stone-200 text-center">
        <p className="text-sm text-stone-500">
          Đã có tài khoản? <BackLink href="/login">Đăng nhập</BackLink>
        </p>
      </div>
    </AuthSplitLayout>
  );
}
