"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { type CreateMemberBiographyPayload, type MemberBiography } from "@/lib/types/genealogy";
import { createBioSchema, type BioFormValues } from "@/lib/validations/bio";
import { yupResolver } from "@hookform/resolvers/yup";
import { AlignLeft, Type, X } from "lucide-react";
import { useEffect } from "react";
import { Controller, useForm } from "react-hook-form";
import { MemberDateInput } from "./MemberDateInput";

interface MemberBiographyModalProps {
    open: boolean;
    memberId: number;
    initialData?: MemberBiography | null;
    loading: boolean;
    onClose: () => void;
    onSubmit: (values: CreateMemberBiographyPayload) => void;
}

export function MemberBiographyModal({
    open,
    memberId,
    initialData,
    loading,
    onClose,
    onSubmit
}: MemberBiographyModalProps) {
    const schema = createBioSchema();

    const {
        register,
        handleSubmit,
        reset,
        control,
        formState: { errors, isValid },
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

    // Chuyển đổi format date sang input date (YYYY-MM-DD)
    function itemToDateString(timeStr: string) {
        if (!timeStr) return "";
        try {
            return new Date(timeStr).toISOString().split('T')[0];
        } catch (e) {
            // In case time is just a year or has weird format from legacy data
            return timeStr.includes('-') ? timeStr : "";
        }
    }

    const handleFormSubmit = (values: BioFormValues) => {
        onSubmit({
            member_id: memberId,
            ...values
        });
    };

    if (!open) return null;

    return (
        <div className="fixed inset-0 z-[160] flex items-center justify-center p-4 bg-stone-900/40 backdrop-blur-sm animate-in fade-in duration-200" onClick={onClose}>
            <div
                className="w-full max-w-lg bg-white rounded-3xl sm:rounded-[2.5rem] shadow-2xl border border-stone-200 overflow-hidden animate-in zoom-in-95 duration-200 relative"
                onClick={(e) => e.stopPropagation()}
            >
                <header className="px-5 py-4 sm:px-8 sm:py-6 border-b border-stone-100 flex items-center justify-between bg-stone-50/50">
                    <div>
                        <h2 className="text-xl font-bold text-stone-900 font-heading">
                            {initialData ? "Sửa tiểu sử" : "Thêm mốc sự nghiệp"}
                        </h2>
                        <p className="text-[13px] text-stone-500 mt-1 italic uppercase tracking-wider font-bold">Thành viên ID: {memberId}</p>
                    </div>
                    <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={onClose}
                        className="h-10 w-10 rounded-full bg-stone-100 p-0 text-stone-500 transition-all hover:bg-stone-200 hover:text-stone-900 shadow-sm ring-1 ring-stone-900/5 active:scale-95 z-10"
                        aria-label="Đóng"
                    >
                        <X className="h-5 w-5" />
                    </Button>
                </header>

                <form onSubmit={handleSubmit(handleFormSubmit)} className="p-5 sm:p-8 space-y-6" noValidate>
                    <div className="space-y-5">
                        <div className="space-y-2">
                            <label className="text-[12px] font-bold text-stone-500 uppercase tracking-widest ml-1">
                                Thời gian / Ngày tháng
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

                        <div className="space-y-2">
                            <label className="text-[12px] font-bold text-stone-500 uppercase tracking-widest ml-1">
                                Tiêu đề sự kiện
                            </label>
                            <div className="relative group">
                                <div className="absolute top-1/2 left-4 -translate-y-1/2 text-stone-500 group-focus-within:text-accent transition-colors">
                                    <Type className="w-5 h-5" />
                                </div>
                                <Input
                                    id="title"
                                    type="text"
                                    placeholder="Ví dụ: Tốt nghiệp Đại học, Khởi nghiệp..."
                                    className="pl-12 h-12 rounded-2xl border-stone-200 focus:border-accent focus:ring-accent/10 transition-all font-bold"
                                    {...register("title")}
                                />
                            </div>
                            {errors.title && (
                                <p className="text-[13px] font-bold text-red-500 ml-1 mt-1.5 animate-in slide-in-from-top-1">
                                    {errors.title.message}
                                </p>
                            )}
                        </div>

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
                                    className="pl-12 min-h-[120px] rounded-2xl border-stone-200 focus:border-accent focus:ring-accent/10 transition-all resize-none font-medium leading-relaxed"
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

                    <div className="pt-4 flex flex-col sm:flex-row gap-3">
                        <Button
                            type="submit"
                            className="flex-1 rounded-full h-11 sm:h-12 font-bold"
                            disabled={!isValid || loading}
                        >
                            {loading ? "Đang lưu..." : "Lưu tiểu sử"}
                        </Button>
                        <Button
                            type="button"
                            variant="outline"
                            className="flex-1 sm:flex-none h-11 sm:h-12 rounded-full border-stone-200 font-bold"
                            onClick={onClose}
                            disabled={loading}
                        >
                            Hủy
                        </Button>
                    </div>
                </form>
            </div>
        </div>
    );
}
