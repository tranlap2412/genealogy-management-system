"use client";

import { AuthSplitLayout } from "@/components/auth/AuthSplitLayout";
import { BackLink } from "@/components/auth/BackLink";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { AuthService } from "@/lib/services/auth";
import { getApiErrorMessage } from "@/lib/services/error-handler";
import { createResetPasswordSchema, type ResetPasswordFormValues } from "@/lib/validations/auth";
import { yupResolver } from "@hookform/resolvers/yup";
import { useMutation } from "@tanstack/react-query";
import { CheckCircle, Eye, EyeOff, KeyRound, Lock, Mail } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
export function ResetPasswordClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const emailFromUrl = searchParams.get("email") ?? "";
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const mutation = useMutation({
    mutationFn: (payload: { email: string; code: string; newPassword: string }) =>
      AuthService.resetPassword(payload),
  });

  const schema = createResetPasswordSchema();
  const {
    register,
    handleSubmit,
    formState: { errors, touchedFields, isValid, isDirty, isSubmitting },
  } = useForm<ResetPasswordFormValues>({
    resolver: yupResolver(schema),
    mode: "onChange",
    defaultValues: { email: emailFromUrl, code: "", newPassword: "", confirmPassword: "" },
  });

  const onSubmit = handleSubmit(async ({ email, code, newPassword }) => {
    try {
      await mutation.mutateAsync({ email: email.trim(), code: code.trim(), newPassword });
      toast.success("Đặt lại mật khẩu thành công. Bạn có thể đăng nhập.");
      setTimeout(() => router.replace("/login"), 900);
    } catch (err) {
      toast.error(getApiErrorMessage(err, "Đặt lại mật khẩu thất bại."));
    }
  });

  return (
    <AuthSplitLayout subtitle="Nhập email, mã OTP và mật khẩu mới để hoàn tất.">
      <div className="mb-10 mt-8 lg:mt-0">
        <h1 className="text-4xl font-heading font-extrabold text-stone-900 mb-2">Đặt lại mật khẩu</h1>
        <p className="text-stone-500">Tạo mật khẩu mới cho tài khoản của bạn.</p>
      </div>

      <form className="space-y-5" onSubmit={onSubmit} noValidate>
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
          id="code"
          type="text"
          inputMode="numeric"
          placeholder="123456"
          label="Mã OTP"
          startIcon={<KeyRound className="w-5 h-5" />}
          autoComplete="one-time-code"
          error={Boolean(touchedFields.code && errors.code)}
          errorText={touchedFields.code ? errors.code?.message : undefined}
          {...register("code")}
        />

        <Input
          id="newPassword"
          type={showNewPassword ? "text" : "password"}
          placeholder="••••••••"
          label="Mật khẩu mới"
          startIcon={<Lock className="w-5 h-5" />}
          endIcon={showNewPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
          endIconButtonProps={{
            onClick: () => setShowNewPassword((v) => !v),
            "aria-label": showNewPassword ? "Ẩn mật khẩu" : "Hiện mật khẩu",
          }}
          autoComplete="new-password"
          error={Boolean(touchedFields.newPassword && errors.newPassword)}
          errorText={touchedFields.newPassword ? errors.newPassword?.message : undefined}
          {...register("newPassword")}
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
          loading={isSubmitting || mutation.isPending}
          loadingText="Đang xử lý..."
          disabled={!isDirty || !isValid}
        >
          Đặt lại mật khẩu <CheckCircle className="w-4 h-4" />
        </Button>
      </form>

      <div className="mt-8 pt-8 border-t border-stone-200 text-center">
        <p className="text-sm text-stone-500">
          Quay lại <BackLink href="/login">Đăng nhập</BackLink>
        </p>
      </div>
    </AuthSplitLayout>
  );
}
