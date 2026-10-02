"use client";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils/index";
import { AlertTriangle, Trash2, X } from "lucide-react";

interface ConfirmModalProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  variant?: "danger" | "warning";
  loading?: boolean;
}

export function ConfirmModal({
  open,
  onClose,
  onConfirm,
  title,
  message,
  confirmText = "Xác nhận",
  cancelText = "Hủy bỏ",
  variant = "danger",
  loading = false,
}: ConfirmModalProps) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 backdrop-blur-md bg-stone-900/40 animate-in fade-in duration-200" onClick={onClose}>
      <div
        className="relative w-full max-w-md overflow-hidden rounded-3xl sm:rounded-[2.5rem] border border-stone-200 bg-white shadow-2xl animate-in zoom-in-95 duration-300"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-6 sm:p-8">
          <div className="absolute top-4 right-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-full bg-stone-100 p-2 text-stone-500 transition-all hover:bg-stone-200 hover:text-stone-900 shadow-sm ring-1 ring-stone-900/5 active:scale-95"
              aria-label="Đóng"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="flex items-center gap-4 mb-6 mt-2">
            <div className={cn(
              "flex h-14 w-14 items-center justify-center rounded-2xl shadow-inner",
              variant === "danger" ? "bg-red-50 text-red-600" : "bg-accent/10 text-accent"
            )}>
              {variant === "danger" ? <Trash2 className="h-7 w-7" /> : <AlertTriangle className="h-7 w-7" />}
            </div>
            <div>
              <h3 className="font-heading text-xl font-black text-stone-900 leading-tight">{title}</h3>
              <p className="text-[12px] uppercase font-bold tracking-widest text-stone-500 mt-1">Xác nhận hành động</p>
            </div>
          </div>

          <p className="text-stone-500 text-sm leading-relaxed mb-8 italic">
            {message}
          </p>

          <footer className="p-4 sm:p-5 border-t border-stone-100 bg-stone-50/50 shrink-0">
            <div className="flex flex-row items-center gap-2 sm:gap-3 w-full">
              <Button
                variant="outline"
                className="h-10 sm:h-12 flex-1 rounded-full font-bold border-stone-200 hover:bg-stone-50 text-[12px] sm:text-[13px]"
                onClick={onClose}
                disabled={loading}
              >
                {cancelText}
              </Button>
              <Button
                className={cn(
                  "h-10 sm:h-12 flex-1 rounded-full font-bold shadow-lg transition-all text-[12px] sm:text-[13px]",
                  variant === "danger"
                    ? "bg-red-600 hover:bg-red-700 shadow-red-600/20"
                    : "bg-accent hover:bg-accent-dark shadow-accent/20"
                )}
                onClick={onConfirm}
                disabled={loading}
              >
                {loading ? (
                  <div className="h-5 w-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : confirmText}
              </Button>
            </div>
          </footer>
        </div>

        <div className={cn(
          "h-1.5 w-full",
          variant === "danger" ? "bg-red-600" : "bg-accent"
        )} />
      </div>
    </div>
  );
}
