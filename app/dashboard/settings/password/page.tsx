"use client";

import AppLayout from "@/components/layout/AppLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { AuthService } from "@/lib/services/auth";
import { getApiErrorMessage } from "@/lib/services/error-handler";
import { createChangePasswordSchema, type ChangePasswordFormValues } from "@/lib/validations/auth";
import { yupResolver } from "@hookform/resolvers/yup";
import { Eye, EyeOff, KeyRound, Lock, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

export default function ChangePasswordPage() {
  const [loading, setLoading] = useState(false);
  const [showOldPassword, setShowOldPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const schema = createChangePasswordSchema();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isValid, isDirty },
  } = useForm<ChangePasswordFormValues>({
    resolver: yupResolver(schema),
    mode: "onChange",
    defaultValues: {
      oldPassword: "",
      newPassword: "",
      confirmPassword: "",
    },
  });

  const onSubmit = handleSubmit(async (values) => {
    setLoading(true);
    try {
      const res = await AuthService.changePassword({
        old_password: values.oldPassword,
        new_password: values.newPassword,
      });
      toast.success(res.message || "Đã đổi mật khẩu thành công.");
      reset();
    } catch (err) {
      toast.error(getApiErrorMessage(err, "Đổi mật khẩu thất bại."));
    } finally {
      setLoading(false);
    }
  });

  return (
    <AppLayout>
      <div className="mx-auto max-w-2xl space-y-6">
        <Link
          href="/dashboard/settings"
          className="inline-flex items-center text-sm font-semibold text-stone-500 transition-colors hover:text-stone-900"
        >
          ← Quay lại cài đặt
        </Link>

        <header>
          <p className="mb-2 flex items-center gap-2 text-[13px] font-semibold tracking-wide text-accent">
            <span className="h-px w-6 bg-accent/30" />
            Bảo mật
          </p>
          <h1 className="font-heading text-2xl font-extrabold text-stone-900 md:text-3xl">Đổi mật khẩu</h1>
          <p className="mt-2 text-sm text-stone-500">Cập nhật mật khẩu để bảo vệ tài khoản của bạn.</p>
        </header>

        <div className="overflow-hidden rounded-4xl border border-stone-200 bg-white shadow-sm">
          <div className="border-b border-stone-100 bg-stone-50/80 px-6 py-5 md:px-8">
            <h2 className="flex items-center gap-2 text-base font-bold text-stone-900">
              <ShieldCheck className="h-5 w-5 text-accent" />
              Chi tiết mật khẩu
            </h2>
          </div>

          <form onSubmit={onSubmit} className="space-y-6 p-6 md:p-8" noValidate>
            <div className="space-y-4">
              <Input
                id="oldPassword"
                type={showOldPassword ? "text" : "password"}
                label="Mật khẩu hiện tại"
                placeholder="••••••••"
                startIcon={<Lock className="w-5 h-5" />}
                endIcon={showOldPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                endIconButtonProps={{
                  onClick: () => setShowOldPassword((v) => !v),
                  "aria-label": showOldPassword ? "Ẩn mật khẩu" : "Hiện mật khẩu",
                }}
                error={Boolean(errors.oldPassword)}
                errorText={errors.oldPassword?.message}
                {...register("oldPassword")}
              />

              <div className="h-px w-full bg-stone-100" />

              <Input
                id="newPassword"
                type={showNewPassword ? "text" : "password"}
                label="Mật khẩu mới"
                placeholder="••••••••"
                startIcon={<KeyRound className="w-5 h-5" />}
                endIcon={showNewPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                endIconButtonProps={{
                  onClick: () => setShowNewPassword((v) => !v),
                  "aria-label": showNewPassword ? "Ẩn mật khẩu" : "Hiện mật khẩu",
                }}
                error={Boolean(errors.newPassword)}
                errorText={errors.newPassword?.message}
                {...register("newPassword")}
              />

              <Input
                id="confirmPassword"
                type={showConfirmPassword ? "text" : "password"}
                label="Xác nhận mật khẩu mới"
                placeholder="••••••••"
                startIcon={<KeyRound className="w-5 h-5" />}
                endIcon={showConfirmPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                endIconButtonProps={{
                  onClick: () => setShowConfirmPassword((v) => !v),
                  "aria-label": showConfirmPassword ? "Ẩn mật khẩu" : "Hiện mật khẩu",
                }}
                error={Boolean(errors.confirmPassword)}
                errorText={errors.confirmPassword?.message}
                {...register("confirmPassword")}
              />
            </div>

            <div className="pt-2">
              <Button
                type="submit"
                className="w-full sm:w-auto"
                loading={loading}
                loadingText="Đang cập nhật..."
                disabled={!isDirty || !isValid || loading}
              >
                Cập nhật mật khẩu
              </Button>
            </div>
          </form>
        </div>

        <div className="rounded-2xl border border-amber-100 bg-amber-50/50 p-4">
          <p className="text-[13px] leading-relaxed text-amber-800">
            <span className="font-bold">Lưu ý:</span> Mật khẩu mạnh giúp bảo vệ tài khoản của bạn tốt hơn. Sau khi đổi mật khẩu, bạn có thể cần phải đăng nhập lại trên các thiết bị khác.
          </p>
        </div>
      </div>
    </AppLayout>
  );
}
