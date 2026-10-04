"use client";

import { AuthSplitLayout } from "@/components/auth/AuthSplitLayout";
import { BackLink } from "@/components/auth/BackLink";
import { OtpCodeInput } from "@/components/auth/OtpCodeInput";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { AuthService } from "@/lib/services/auth";
import { getApiErrorMessage } from "@/lib/services/error-handler";
import { createVerifyOtpSchema, type VerifyOtpFormValues } from "@/lib/validations/auth";
import { yupResolver } from "@hookform/resolvers/yup";
import { useMutation } from "@tanstack/react-query";
import { KeyRound } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
export function VerifyOtpClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const emailFromUrl = searchParams.get("email") ?? "";
  const [otpCode, setOtpCode] = useState("");

  const mutation = useMutation({
    mutationFn: ({ email, otp }: { email: string; otp: string }) =>
      AuthService.verifyOtp({ email: email.trim(), otp: otp.trim() }),
  });
  const resendMutation = useMutation({
    mutationFn: (email: string) => AuthService.resendEmail({ email: email.trim() }),
  });

  const schema = createVerifyOtpSchema();
  const {
    register,
    handleSubmit,
    getValues,
    setValue,
    formState: { errors, touchedFields, isValid, isDirty, isSubmitting },
  } = useForm<VerifyOtpFormValues>({
    resolver: yupResolver(schema),
    mode: "onChange",
    defaultValues: { email: emailFromUrl, otp: "" },
  });

  useEffect(() => {
    setValue("email", emailFromUrl, { shouldValidate: true, shouldDirty: true });
  }, [emailFromUrl, setValue]);

  useEffect(() => {
    setValue("otp", otpCode, { shouldValidate: true, shouldDirty: true });
  }, [otpCode, setValue]);

  const onSubmit = handleSubmit(async ({ email, otp }) => {
    try {
      await mutation.mutateAsync({ email, otp });
      toast.success("Xác minh OTP thành công. Bạn có thể đăng nhập.");
      setTimeout(() => router.replace("/login"), 900);
    } catch (err) {
      toast.error(getApiErrorMessage(err, "Mã OTP không đúng."));
    }
  });

  const handleResend = async () => {
    const email = getValues("email").trim();
    if (!email) {
      toast.error("Vui lòng nhập email trước.");
      return;
    }
    try {
      await resendMutation.mutateAsync(email);
      toast.success("Đã gửi lại email xác minh!");
    } catch (err) {
      toast.error(getApiErrorMessage(err, "Gửi lại OTP thất bại."));
    }
  };

  return (
    <AuthSplitLayout subtitle="Nhập mã 6 chữ số đã gửi tới email để xác minh.">
      <div className="mb-10 mt-8 lg:mt-0">
        <h1 className="text-4xl font-heading font-extrabold text-stone-900 mb-2">Xác minh OTP</h1>
        <p className="text-stone-500">Xác minh email trước khi đăng nhập.</p>
      </div>

      <form className="space-y-5" onSubmit={onSubmit} noValidate>
        <Input
          id="email"
          type="email"
          placeholder="an.nguyen@dongtoc.com"
          label="Địa chỉ Email"
          autoComplete="email"
          spellCheck={false}
          error={Boolean(touchedFields.email && errors.email)}
          errorText={touchedFields.email ? errors.email?.message : undefined}
          {...register("email")}
        />

        <div className="space-y-2">
          <label className="text-[12px] font-bold text-stone-500 uppercase tracking-widest ml-1 block">
            Mã OTP
          </label>
          <OtpCodeInput value={otpCode} onChange={setOtpCode} />
          <input
            type="hidden"
            {...register("otp", {
              setValueAs: (v) => String(v ?? "").replace(/\D/g, "").slice(0, 6),
            })}
          />
          {touchedFields.otp && errors.otp ? (
            <p className="text-[12px] font-bold ml-1 mt-1 text-red-500">{errors.otp.message}</p>
          ) : null}
        </div>

        <Button
          type="submit"
          className="w-full"
          loading={isSubmitting || mutation.isPending}
          loadingText="Đang xác minh..."
          disabled={!isDirty || !isValid}
        >
          Xác minh <KeyRound className="w-4 h-4" />
        </Button>
      </form>

      <div className="mt-6 text-center space-y-2">
        <button
          type="button"
          onClick={handleResend}
          disabled={resendMutation.isPending}
          className="text-[13px] font-bold text-accent hover:underline underline-offset-4 disabled:opacity-60"
        >
          {resendMutation.isPending ? "Đang gửi..." : "Gửi lại OTP"}
        </button>
        <p className="text-sm text-stone-500">
          Quay lại <BackLink href="/login">Đăng nhập</BackLink>
        </p>
      </div>
    </AuthSplitLayout>
  );
}

