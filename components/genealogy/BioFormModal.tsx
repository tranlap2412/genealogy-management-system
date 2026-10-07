"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { type BioItem, type CreateBioPayload } from "@/lib/types/bio";
import { createBioSchema, type BioFormValues } from "@/lib/validations/bio";
import { yupResolver } from "@hookform/resolvers/yup";
import { AlignLeft, Type, X } from "lucide-react";
import { useEffect } from "react";
import { Controller, useForm } from "react-hook-form";
import { MemberDateInput } from "./MemberDateInput";

interface BioFormModalProps {
  open: boolean;
  initialData?: BioItem | null;
  loading: boolean;
  onClose: () => void;
  onSubmit: (values: CreateBioPayload) => void;
}

export function BioFormModal({ open, initialData, loading, onClose, onSubmit }: BioFormModalProps) {
  const schema = createBioSchema();

  const {
    register,
    handleSubmit,
    reset,
    control,
    formState: { errors, isDirty, isValid },
  } = useForm<BioFormValues>({
    resolver: yupResolver(schema),
    mode: "onChange",
    defaultValues: {
      time: "",
      title: "",
      description: "",
    },
  });

  useEffect(() => {
    if (initialData) {
      reset({
        time: itemToDateString(initialData.time),
        title: initialData.title,
        description: initialData.description || "",
      });
    } else {
      reset({
        time: "",
        title: "",
        description: "",
      });
    }
  }, [initialData, reset, open]);

  // Chuyển đổi format date từ API sang input date (YYYY-MM-DD)
  function itemToDateString(timeStr: string) {
    if (!timeStr) return "";
    try {
      return new Date(timeStr).toISOString().split('T')[0];
    } catch (e) {
      return "";
    }
  }

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-900/40 backdrop-blur-sm animate-in fade-in duration-200" onClick={onClose}>
      <div
        className="w-full max-w-lg bg-white rounded-[2.5rem] shadow-2xl border border-stone-200 overflow-hidden animate-in zoom-in-95 duration-200 relative"
        onClick={(e) => e.stopPropagation()}
      >
        <header className="px-8 py-6 border-b border-stone-100 flex items-center justify-between bg-stone-50/50">
          <div>
            <h2 className="text-xl font-bold text-stone-900 font-heading">
              {initialData ? "Sửa tiểu sử" : "Thêm tiểu sử mới"}
            </h2>
            <p className="text-[13px] text-stone-500 mt-1">Lưu lại những cột mốc đáng nhớ của bạn.</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full bg-stone-100 p-2.5 text-stone-500 transition-all hover:bg-stone-200 hover:text-stone-900 shadow-sm ring-1 ring-stone-900/5 active:scale-95 z-10"
            aria-label="Đóng"
          >
            <X className="h-5 w-5" />
          </button>
        </header>

        <form onSubmit={handleSubmit(onSubmit)} className="p-8 space-y-6" noValidate>
          <div className="space-y-5">
            <div className="space-y-2">
              <label className="text-[12px] font-bold text-stone-500 uppercase tracking-widest ml-1">
                Thời gian xảy ra
              </label>
              <Controller
                name="time"
                control={control}
                render={({ field }) => (
                  <MemberDateInput
                    value={field.value}
                    onChange={field.onChange}
                    error={Boolean(errors.time)}
                  />
                )}
              />
              {errors.time && (
                <p className="text-[13px] font-bold text-red-500 ml-1 mt-1.5 animate-in slide-in-from-top-1">
                  {errors.time.message}
                </p>
              )}
            </div>

            <Input
              id="title"
              type="text"
              label="Tiêu đề"
              placeholder="Ví dụ: Tốt nghiệp Đại học, Khởi nghiệp..."
              startIcon={<Type className="w-5 h-5" />}
              error={Boolean(errors.title)}
              errorText={errors.title?.message}
              {...register("title")}
            />

            <div className="space-y-2">
              <label className="text-[12px] font-bold text-stone-500 uppercase tracking-widest ml-1">
                Nội dung chi tiết
              </label>
              <div className="relative group">
                <div className="absolute top-3.5 left-4 text-stone-500 group-focus-within:text-accent transition-colors">
                  <AlignLeft className="w-5 h-5" />
                </div>
                <Textarea
                  id="description"
                  placeholder="Hãy kể chi tiết về dấu mốc này..."
                  className="pl-12 min-h-[120px] rounded-2xl border-stone-200 focus:border-accent focus:ring-accent/10 transition-all resize-none"
                  error={Boolean(errors.description)}
                  // note: Textarea in shadcn typically doesn't have errorText prop, 
                  // but let's assume it handles it or we'll wrap it.
                  {...register("description")}
                />
              </div>
              {errors.description && (
                <p className="text-[13px] font-bold text-red-500 ml-1 mt-1.5 animate-in slide-in-from-top-1">
                  {errors.description.message}
                </p>
              )}
            </div>
          </div>

          <footer className="px-5 py-3.5 sm:px-8 sm:py-5 border-t border-stone-100 bg-stone-50/50 shrink-0">
            <div className="flex flex-row gap-2 sm:gap-3">
              <Button
                type="button"
                variant="outline"
                className="flex-1 h-10 sm:h-12 rounded-full font-bold text-[12px] sm:text-[13px] border-stone-200"
                onClick={onClose}
                disabled={loading}
              >
                Hủy
              </Button>
              <Button
                type="submit"
                className="flex-1 h-10 sm:h-12 rounded-full font-bold text-[12px] sm:text-[13px]"
                loading={loading}
                loadingText="Lưu..."
                disabled={!isValid || loading}
              >
                Lưu thông tin
              </Button>
            </div>
          </footer>
        </form>
      </div>
    </div>
  );
}
