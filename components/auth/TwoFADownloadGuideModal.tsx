"use client";

import { Button } from "@/components/ui/button";
import { Download, ShieldCheck, Smartphone, X } from "lucide-react";
import { createPortal } from "react-dom";

type TwoFADownloadGuideModalProps = {
  open: boolean;
  onClose: () => void;
};

export function TwoFADownloadGuideModal({ open, onClose }: TwoFADownloadGuideModalProps) {
  if (!open || typeof window === "undefined") return null;

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-0" onClick={onClose}>
      <div className="absolute inset-0 bg-stone-950/40 backdrop-blur-md" aria-hidden />
      <div 
        className="relative z-10 w-full max-w-[480px] rounded-[2rem] border border-stone-200/60 bg-white p-8 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        
        {/* Decorative Background Blur */}
        <div className="absolute -top-10 -right-10 h-32 w-32 rounded-full bg-accent/10 blur-3xl" />
        
        <div className="relative mb-6 flex items-start justify-between gap-4 z-10">
          <div>
            <h2 className="text-xl font-heading font-extrabold text-stone-900 tracking-tight">
              Cài ứng dụng xác thực 2FA
            </h2>
            <p className="mt-2 text-[13px] leading-relaxed text-stone-500">
              Dùng Google Authenticator hoặc Microsoft Authenticator để quét mã QR.
            </p>
          </div>
            <button
            type="button"
            onClick={onClose}
            className="absolute top-0 right-0 rounded-full bg-stone-100 p-2.5 text-stone-500 transition-all hover:bg-stone-200 hover:text-stone-900 shadow-sm ring-1 ring-stone-900/5 active:scale-95 z-20"
            aria-label="Đóng"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-4 rounded-3xl border border-stone-200/50 bg-stone-50/80 p-5 relative z-10">
          <div className="flex items-start gap-3.5 text-[13px] text-stone-700 font-medium">
            <div className="flex h-6 w-6 items-center justify-center rounded-full bg-accent/10 shrink-0">
              <Download className="h-3 w-3 text-accent" />
            </div>
            <p className="pt-1">Tải ứng dụng Authenticator từ App Store / Google Play.</p>
          </div>
          <div className="flex items-start gap-3.5 text-[13px] text-stone-700 font-medium">
            <div className="flex h-6 w-6 items-center justify-center rounded-full bg-accent/10 shrink-0">
              <Smartphone className="h-3 w-3 text-accent" />
            </div>
            <p className="pt-1">Mở ứng dụng, chọn thêm tài khoản mới rồi quét QR trên màn hình 2FA.</p>
          </div>
          <div className="flex items-start gap-3.5 text-[13px] text-stone-700 font-medium">
            <div className="flex h-6 w-6 items-center justify-center rounded-full bg-accent/10 shrink-0">
              <ShieldCheck className="h-3 w-3 text-accent" />
            </div>
            <p className="pt-1">Nhập mã 6 số trong app xác thực để bật bảo vệ đăng nhập.</p>
          </div>
        </div>

        <Button type="button" className="mt-8 w-full h-12 text-[13px] uppercase tracking-widest font-bold shadow-[0_4px_0_0_var(--color-accent-dark)] hover:-translate-y-0.5 active:translate-y-0 active:shadow-none transition-all relative z-10" onClick={onClose}>
          Đã hiểu thao tác
        </Button>
      </div>
    </div>,
    document.body
  );
}
