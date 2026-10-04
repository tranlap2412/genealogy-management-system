"use client";

import { AuthSplitLayout } from "@/components/auth/AuthSplitLayout";
import { BackLink } from "@/components/auth/BackLink";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { AuthService } from "@/lib/services/auth";
import { getApiErrorMessage } from "@/lib/services/error-handler";
import { createForgotPasswordSchema, type ForgotPasswordFormValues } from "@/lib/validations/auth";
import { yupResolver } from "@hookform/resolvers/yup";
import { useMutation } from "@tanstack/react-query";
import { Mail, Send } from "lucide-react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

export default function ForgotPasswordPage() {
  const router = useRouter();
  const mutation = useMutation({
    mutationFn: (email: string) => AuthService.forgotPassword({ email: email.trim() }),
  });

  const schema = createForgotPasswordSchema();
  const {
    register,
    handleSubmit,
    formState: { errors, touchedFields, isValid, isDirty, isSubmitting },
  } = useForm<ForgotPasswordFormValues>({
    resolver: yupResolver(schema),
    mode: "onChange",
    defaultValues: { email: "" },
  });

  const onSubmit = handleSubmit(async ({ email }) => {
    try {
      await mutation.mutateAsync(email);
      toast.success("OTP đã được gửi tới email. Đang chuyển trang...");
      setTimeout(() => {
        router.push(`/reset-password?email=${encodeURIComponent(email.trim())}`);
      }, 900);
    } catch (err) {
      toast.error(getApiErrorMessage(err, "Có lỗi xảy ra."));
    }
  });

  return (
    <AuthSplitLayout subtitle="Nhập email để nhận mã OTP đặt lại mật khẩu.">
      <div className="mb-10 mt-8 lg:mt-0">
        <h1 className="text-4xl font-heading font-extrabold text-stone-900 mb-2">Quên mật khẩu</h1>
        <p className="text-stone-500">Gửi mã OTP qua email để đặt lại mật khẩu.</p>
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

        <Button
          type="submit"
          className="w-full"
          loading={isSubmitting || mutation.isPending}
          loadingText="Đang gửi..."
          disabled={!isDirty || !isValid}
        >
          Gửi OTP <Send className="w-4 h-4" />
        </Button>
      </form>

      <div className="mt-8 pt-8 border-t border-stone-200 text-center">
        <p className="text-sm text-stone-500">
          Đã nhớ mật khẩu? <BackLink href="/login">Đăng nhập</BackLink>
        </p>
      </div>
    </AuthSplitLayout>
  );
}
