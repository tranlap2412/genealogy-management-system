"use client";

import { OtpCodeInput } from "@/components/auth/OtpCodeInput";
import { Button } from "@/components/ui/button";
import { KeyRound, X } from "lucide-react";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";

type TwoFACodeModalProps = {
  open: boolean;
  submitLabel?: string;
  loading?: boolean;
  onClose?: () => void;
  onSubmit: (code: string) => Promise<void> | void;
};

export function TwoFACodeModal({
  open,
  submitLabel,
  loading = false,
  onClose,
  onSubmit,
}: TwoFACodeModalProps) {
  const [otpCode, setOtpCode] = useState("");

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

  if (!open || typeof window === "undefined") return null;

  const isCodeValid = /^\d{6}$/.test(otpCode);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isCodeValid || loading) return;
    await onSubmit(otpCode);
  };

  const handleClose = () => {
    setOtpCode("");
    onClose?.();
  };

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-0" onClick={handleClose}>
      <div className="absolute inset-0 bg-stone-950/40 backdrop-blur-md" aria-hidden />
      <div
        className="relative z-10 w-full max-w-[420px] rounded-[1.75rem] sm:rounded-[2rem] border border-stone-200/60 bg-white p-6 sm:p-8 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >

        {/* Decorative Background Blur */}
        <div className="absolute -top-10 -right-10 h-32 w-32 rounded-full bg-accent/10 blur-3xl" />

        <div className="relative mb-8">
          {onClose ? (
            <button
              type="button"
              onClick={handleClose}
              className="absolute top-0 right-0 rounded-full bg-stone-100 p-2.5 text-stone-500 transition-all hover:bg-stone-200 hover:text-stone-900 shadow-sm ring-1 ring-stone-900/5 active:scale-95 z-20"
              aria-label="Đóng"
            >
              <X className="h-5 w-5" />
            </button>
          ) : null}

          <div className="text-center relative z-10">
            <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-[1.25rem] bg-accent/5 ring-1 ring-accent/20 shadow-inner">
              <KeyRound className="h-6 w-6 text-accent drop-shadow-sm" />
            </div>
            <h2 className="font-heading text-2xl font-extrabold text-stone-900 tracking-tight">
              Xác thực 2 bước
            </h2>
            <p className="mx-auto mt-2.5 max-w-[280px] text-[13px] leading-relaxed text-stone-500">
              Nhập mã 6 chữ số từ ứng dụng xác thực của bạn để tiếp tục.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} noValidate className="space-y-8 relative z-10">
          <OtpCodeInput value={otpCode} onChange={setOtpCode} autoFocus disabled={loading} />
          <Button
            type="submit"
            className="h-12 w-full text-[13px] uppercase tracking-widest font-bold shadow-[0_4px_0_0_var(--color-accent-dark)] hover:-translate-y-0.5 active:translate-y-0 active:shadow-none transition-all"
            loading={loading}
            loadingText="Đang xác minh..."
            disabled={!isCodeValid || loading}
          >
            {submitLabel || "Xác minh & tiếp tục"}
          </Button>
        </form>
      </div>
    </div>,
    document.body
  );
}

