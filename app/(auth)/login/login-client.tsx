"use client";

import { AuthSplitLayout } from "@/components/auth/AuthSplitLayout";
import { TwoFACodeModal } from "@/components/auth/TwoFACodeModal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { DEMO_ACCOUNTS, DEMO_PASSWORD } from "@/lib/demo/accounts";
import { DEMO_MODE } from "@/lib/public-env";
import { getApiErrorMessage } from "@/lib/services/error-handler";
import { useAuth } from "@/lib/state/AuthContext";
import { nowMs } from "@/lib/utils/index";
import { createLoginSchema, type LoginFormValues } from "@/lib/validations/auth";
import { yupResolver } from "@hookform/resolvers/yup";
import { Eye, EyeOff, Fingerprint, Lock, Mail } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

const MAX_ATTEMPTS = 5;
const LOCK_MS = 3 * 60 * 1000;
const LOCK_PREFIX = "login-2fa-lock-until:";


function lockKey(email: string) {
  return `${LOCK_PREFIX}${email.trim().toLowerCase()}`;
}

function getLockUntil(email: string) {
  if (typeof window === "undefined" || !email) return 0;
  const raw = window.localStorage.getItem(lockKey(email));
  const parsed = Number(raw);
  return Number.isFinite(parsed) ? parsed : 0;
}

function setLockUntil(email: string, until: number) {
  if (typeof window === "undefined" || !email) return;
  window.localStorage.setItem(lockKey(email), String(until));
}

function clearLockUntil(email: string) {
  if (typeof window === "undefined" || !email) return;
  window.localStorage.removeItem(lockKey(email));
}

function formatRemain(ms: number) {
  const sec = Math.max(0, Math.ceil(ms / 1000));
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

type Login2FAContext = {
  email: string;
  sessionId?: string;
  redirect?: string;
};

export function LoginClient() {
  const [loading, setLoading] = useState(false);
  const [twoFALoading, setTwoFALoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [twoFAContext, setTwoFAContext] = useState<Login2FAContext | null>(null);
  const [failedAttempts, setFailedAttempts] = useState(0);
  const [lockUntil, setLockUntilState] = useState(0);
  const { login, verifyLogin2FA } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirect = searchParams.get("redirect") ?? "/dashboard";

  useEffect(() => {
    if (!twoFAContext?.email) return;
    setLockUntilState(getLockUntil(twoFAContext.email));
  }, [twoFAContext?.email]);

  useEffect(() => {
    if (lockUntil <= nowMs()) return;
    const id = window.setInterval(() => {
      if (nowMs() >= lockUntil) {
        setLockUntilState(0);
        window.clearInterval(id);
      }
    }, 1000);
    return () => window.clearInterval(id);
  }, [lockUntil]);

  const schema = createLoginSchema();

  const {
    register,
    handleSubmit,
    setValue,
    trigger,
    formState: { errors, touchedFields, isValid },
  } = useForm<LoginFormValues>({
    resolver: yupResolver(schema),
    mode: "onChange",
    defaultValues: {
      email: DEMO_MODE ? DEMO_ACCOUNTS[0].email : "",
      password: DEMO_MODE ? DEMO_PASSWORD : "",
    },
  });

  // Prefill demo không làm form "dirty" → trước đây nút bị khóa vì !isDirty
  useEffect(() => {
    if (!DEMO_MODE) return;
    void trigger();
  }, [trigger]);

  const fillDemoAccount = (email: string) => {
    setValue("email", email, { shouldDirty: true, shouldValidate: true });
    setValue("password", DEMO_PASSWORD, { shouldDirty: true, shouldValidate: true });
  };

  const onLoginSubmit = handleSubmit(async ({ email, password }) => {
    setLoading(true);
    try {
      const result = await login(email.trim(), password);
      if ("type" in result && result.type === "REQUIRES_2FA") {
        const nextEmail = result.email.trim() || email.trim();
        setTwoFAContext({
          email: nextEmail,
          sessionId: result.sessionId ?? "",
          redirect,
        });
        toast.success("Vui lòng nhập mã 2FA để tiếp tục.");
        return;
      }
      if ("type" in result && result.type === "VERIFY") {
        toast.error(result.message || "Tài khoản chưa được xác minh.");
        router.replace(`/verify-otp?email=${encodeURIComponent(result.email)}`);
        return;
      }
      toast.success("Đăng nhập thành công.");
      router.replace(redirect);
    } catch (err) {
      toast.error(getApiErrorMessage(err, "Đăng nhập thất bại. Vui lòng thử lại."));
    } finally {
      setLoading(false);
    }
  });

  const handleVerifyLogin2FA = async (code: string) => {
    if (!twoFAContext) return;
    const now = nowMs();
    const activeLock = Math.max(lockUntil, getLockUntil(twoFAContext.email));
    if (activeLock > now) {
      toast.error(`Quá nhiều lần sai. Thử lại sau ${formatRemain(activeLock - now)}.`);
      setLockUntilState(activeLock);
      return;
    }

    setTwoFALoading(true);
    try {
      await verifyLogin2FA({
        code: code.trim(),
        sessionId: twoFAContext.sessionId,
        email: twoFAContext.email,
      });
      clearLockUntil(twoFAContext.email);
      setLockUntilState(0);
      setFailedAttempts(0);
      setTwoFAContext(null);
      toast.success("Đăng nhập thành công.");
      router.replace(twoFAContext.redirect || "/dashboard");
    } catch (err) {
      const next = failedAttempts + 1;
      if (next >= MAX_ATTEMPTS) {
        const until = nowMs() + LOCK_MS;
        setLockUntil(twoFAContext.email, until);
        setLockUntilState(until);
        setFailedAttempts(0);
        toast.error(`Quá nhiều lần sai. Thử lại sau ${formatRemain(LOCK_MS)}.`);
      } else {
        setFailedAttempts(next);
        toast.error(getApiErrorMessage(err, "Mã 2FA không đúng."));
      }
    } finally {
      setTwoFALoading(false);
    }
  };

  return (
    <AuthSplitLayout>
      <div className="mb-10 mt-8 lg:mt-0">
        <h1 className="text-4xl font-heading font-extrabold text-stone-900 mb-2">Chào mừng trở lại</h1>
        <p className="text-stone-500">
          {DEMO_MODE
            ? "Chế độ demo — dữ liệu giả, không gọi API thật."
            : "Truy cập hồ sơ gia phả và hệ thống lưu trữ."}
        </p>
      </div>

      {DEMO_MODE ? (
        <div className="mb-6 rounded-2xl border border-amber-200/80 bg-amber-50/80 p-4 text-left">
          <p className="text-[11px] font-bold uppercase tracking-widest text-amber-800/80 mb-2">
            Tài khoản mẫu · mật khẩu {DEMO_PASSWORD}
          </p>
          <ul className="space-y-2">
            {DEMO_ACCOUNTS.map((acc) => (
              <li key={acc.email}>
                <button
                  type="button"
                  onClick={() => fillDemoAccount(acc.email)}
                  className="w-full rounded-xl border border-amber-200/60 bg-white/70 px-3 py-2 text-left hover:bg-white transition-colors"
                >
                  <span className="block text-sm font-semibold text-stone-900">{acc.label}</span>
                  <span className="block text-xs text-stone-500 font-mono">{acc.email}</span>
                  <span className="block text-[11px] text-stone-400 mt-0.5">{acc.roleHint}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      <form className="space-y-5" onSubmit={onLoginSubmit} noValidate>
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

        <div className="space-y-2">
          <div className="flex items-center justify-between ml-1">
            <label className="text-[12px] font-bold text-stone-500 uppercase tracking-widest">Mật khẩu</label>
            <Link href="/forgot-password" className="text-[13px] font-bold text-accent hover:underline underline-offset-4">
              Quên mật khẩu?
            </Link>
          </div>
          <Input
            id="password"
            type={showPassword ? "text" : "password"}
            placeholder="••••••••"
            startIcon={<Lock className="w-5 h-5" />}
            endIcon={showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
            endIconButtonProps={{
              onClick: () => setShowPassword((v) => !v),
              "aria-label": showPassword ? "Ẩn mật khẩu" : "Hiện mật khẩu",
            }}
            autoComplete="current-password"
            error={Boolean(touchedFields.password && errors.password)}
            errorText={touchedFields.password ? errors.password?.message : undefined}
            {...register("password")}
          />
        </div>

        <Button
          type="submit"
          className="w-full"
          loading={loading}
          loadingText="Đang đăng nhập..."
          disabled={!isValid || loading}
        >
          Đăng nhập <Fingerprint className="w-4 h-4" />
        </Button>
      </form>

      <div className="mt-8 pt-8 border-t border-stone-200 text-center">
        <p className="text-sm text-stone-500">
          Bạn là người dùng mới?{" "}
          <Link href="/register" className="text-accent font-bold hover:underline underline-offset-4">
            Tạo tài khoản
          </Link>
        </p>
      </div>
      <TwoFACodeModal
        open={Boolean(twoFAContext)}
        submitLabel="Xác minh & tiếp tục"
        loading={twoFALoading}
        onClose={() => setTwoFAContext(null)}
        onSubmit={handleVerifyLogin2FA}
      />
    </AuthSplitLayout>
  );
}

