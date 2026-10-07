"use client";

import { Button } from "@/components/ui/button";
import type { MemberDetail } from "@/lib/types/genealogy";
import { RelationshipType } from "@/lib/types/master";
import { cn, formatDate } from "@/lib/utils/index";
import { Baby, Briefcase, Calendar, Edit, Heart, Trash2, User, UserPlus } from "lucide-react";

interface MemberOverviewTabProps {
    member: MemberDetail;
    onInvite?: () => void;
    onEdit?: (tab?: "info" | "address") => void;
    onDelete?: () => void;
    onQuickAddRelation?: (type: RelationshipType) => void;
    canManageMember?: boolean;
    canInviteUser?: boolean;
}

export function MemberOverviewTab({
    member,
    onInvite,
    onEdit,
    onDelete,
    onQuickAddRelation,
    canManageMember = true,
    canInviteUser = true,
}: MemberOverviewTabProps) {
    return (
        <div className="space-y-5 sm:space-y-8 animate-in fade-in slide-in-from-bottom-2 duration-300">
            {canManageMember && (
                <section className="grid grid-cols-2 gap-2 sm:gap-3">
                    <Button
                        variant="outline"
                        type="button"
                        onClick={() => onQuickAddRelation?.("SPOUSE_OF")}
                        className="flex h-9 sm:h-12 items-center justify-center gap-2 px-2 sm:px-3 rounded-xl sm:rounded-2xl bg-white border-stone-100 hover:border-pink-200 hover:bg-pink-50/50 text-stone-700 hover:text-pink-600 transition-all active:scale-[0.98] group cursor-pointer shadow-sm"
                    >
                        <Heart className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-pink-500 group-hover:scale-110 transition-transform" />
                        <span className="text-[11px] sm:text-[12px] font-black uppercase tracking-widest">Vợ Chồng</span>
                    </Button>
                    <Button
                        variant="outline"
                        type="button"
                        onClick={() => onQuickAddRelation?.("CHILD_OF")}
                        className="flex h-9 sm:h-12 items-center justify-center gap-2 px-2 sm:px-3 rounded-xl sm:rounded-2xl bg-white border-stone-100 hover:border-emerald-200 hover:bg-emerald-50/50 text-stone-700 hover:text-emerald-600 transition-all active:scale-[0.98] group cursor-pointer shadow-sm"
                    >
                        <Baby className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-emerald-600 group-hover:scale-110 transition-transform" />
                        <span className="text-[11px] sm:text-[12px] font-black uppercase tracking-widest">Thêm Con</span>
                    </Button>
                    <Button
                        variant="outline"
                        type="button"
                        onClick={() => onEdit?.("info")}
                        className="flex h-9 sm:h-12 items-center justify-center gap-2 px-2 sm:px-3 rounded-xl sm:rounded-2xl bg-white border-stone-100 hover:border-accent/30 hover:bg-accent/5 text-stone-700 hover:text-accent transition-all active:scale-[0.98] group cursor-pointer shadow-sm"
                    >
                        <Edit className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-accent/60 group-hover:text-accent transition-all" />
                        <span className="text-[11px] sm:text-[12px] font-black uppercase tracking-widest">Chỉnh sửa</span>
                    </Button>
                    <Button
                        variant="outline"
                        type="button"
                        onClick={onDelete}
                        className="flex h-9 sm:h-12 items-center justify-center gap-2 px-2 sm:px-3 rounded-xl sm:rounded-2xl bg-white border-stone-100 hover:border-red-200 hover:bg-red-50/50 text-stone-700 hover:text-red-600 transition-all active:scale-[0.98] group cursor-pointer shadow-sm"
                    >
                        <Trash2 className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-red-200 group-hover:text-red-500 transition-all" />
                        <span className="text-[11px] sm:text-[12px] font-black uppercase tracking-widest">Xóa hồ sơ</span>
                    </Button>
                </section>
            )}

            {canInviteUser && !member?.member?.linked_user_id && (
                <section
                    className="bg-white rounded-[2.5rem] p-6 text-stone-900 relative overflow-hidden group border border-stone-200 shadow-xl shadow-stone-200/40 cursor-pointer transition-all hover:border-accent/20"
                    onClick={onInvite}
                >
                    <div className="absolute top-0 right-0 h-32 w-32 bg-accent/20 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 group-hover:bg-accent/30 transition-all duration-700" />
                    <div className="relative z-10 flex flex-col gap-4">
                        <div className="flex items-center gap-3">
                            <div className="h-10 w-10 rounded-2xl bg-accent/10 flex items-center justify-center text-accent">
                                <UserPlus className="h-5 w-5" />
                            </div>
                            <div>
                                <h4 className="font-heading text-sm font-black text-stone-900 uppercase tracking-tight">Mời người thân vào hồ sơ</h4>
                                <p className="text-[12px] text-stone-500 font-bold italic mt-0.5 uppercase tracking-widest">Hồ sơ chưa được xác thực</p>
                            </div>
                        </div>
                        <p className="text-[13px] text-stone-500 leading-relaxed font-bold">
                            Khi họ chấp nhận lời mời, họ sẽ có quyền chỉnh sửa và bổ sung thông tin cho chính mình và các nhánh con liên quan.
                        </p>
                        <Button
                            size="sm"
                            type="button"
                            onClick={(e) => { e.stopPropagation(); onInvite?.(); }}
                            className="w-full rounded-2xl h-12 font-black text-[12px] uppercase tracking-widest bg-accent hover:bg-accent-dark transition-all active:scale-95 text-white cursor-pointer"
                        >
                            Mời gia nhập ngay
                        </Button>
                    </div>
                </section>
            )}

            <section
                className={
                    canManageMember
                        ? "bg-stone-50/50 rounded-2xl sm:rounded-3xl border border-stone-100 shadow-inner px-4 py-6 sm:px-6 sm:py-8 relative overflow-hidden group font-black cursor-pointer"
                        : "bg-stone-50/50 rounded-2xl sm:rounded-3xl border border-stone-100 shadow-inner px-4 py-6 sm:px-6 sm:py-8 relative overflow-hidden group font-black"
                }
                onClick={canManageMember ? () => onEdit?.("info") : undefined}
            >
                <div className="absolute top-0 right-0 w-32 h-32 bg-accent/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 font-black" />

                <div className="grid grid-cols-2 lg:grid-cols-3 gap-y-6 sm:gap-y-10 gap-x-4 sm:gap-x-8 relative z-10">
                    <div className="p-4 sm:p-5 rounded-xl sm:rounded-2xl bg-white border border-stone-100 shadow-sm space-y-2 sm:space-y-3 group/item transition-all hover:border-accent/20 hover:shadow-md">
                        <div className="flex items-center justify-between">
                            <span className="text-[11px] sm:text-[12px] font-black uppercase tracking-[0.18em] text-stone-500">Ngày sinh</span>
                            <Calendar className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-stone-300 group-hover/item:text-accent transition-colors" />
                        </div>
                        <p className="text-lg sm:text-xl font-black text-stone-900 tracking-tight">
                            {formatDate(member?.member?.date_of_birth)}
                        </p>
                    </div>

                    {member?.member?.life_status === "DECEASED" && (
                        <div className="p-4 sm:p-5 rounded-xl sm:rounded-2xl bg-stone-50/50 border border-stone-200 shadow-sm space-y-2 sm:space-y-3 group/item transition-all hover:bg-stone-100/50 hover:shadow-md">
                            <div className="flex items-center justify-between">
                                <span className={cn("text-[11px] sm:text-[12px] font-black uppercase tracking-[0.18em]", "text-stone-500")}>Ngày đã mất</span>
                                <Heart className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-stone-400 group-hover/item:text-stone-600 transition-colors" />
                            </div>
                            <p className="text-lg sm:text-xl font-black text-stone-900 tracking-tight">
                                {formatDate(member?.member?.date_of_death)}
                            </p>
                        </div>
                    )}

                    <div className="p-4 sm:p-5 rounded-xl sm:rounded-2xl bg-white border border-stone-100 shadow-sm space-y-2 sm:space-y-3 group/item transition-all hover:border-accent/20 hover:shadow-md">
                        <div className="flex items-center justify-between">
                            <span className="text-[11px] sm:text-[12px] font-black uppercase tracking-[0.18em] text-stone-500">Giới tính</span>
                            <User className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-stone-300 group-hover/item:text-blue-500 transition-colors" />
                        </div>
                        <p className="text-lg sm:text-xl font-black text-stone-900 uppercase tracking-widest text-[13px] sm:text-[14px]">
                            {member?.member?.gender === 'female' ? 'Nữ giới' : member?.member?.gender === 'male' ? 'Nam giới' : 'Khác'}
                        </p>
                    </div>

                    <div className="space-y-2 col-span-2 lg:col-span-3 pt-4 sm:pt-6 border-t border-stone-200/50 group/item">
                        <div className="flex items-center justify-between mb-2 sm:mb-3">
                            <div className="flex items-center gap-2 text-[11px] sm:text-[12px] font-black uppercase tracking-[0.18em] text-stone-500 transition-colors group-hover/item:text-accent">
                                <div className="h-1 w-1 rounded-full bg-accent" />
                                Nghề nghiệp & Vị thế
                            </div>
                            <Briefcase className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-stone-500 group-hover/item:text-accent group-hover/item:animate-bounce" />
                        </div>
                        <p className="text-sm sm:text-base font-bold text-stone-900 leading-relaxed bg-white/50 backdrop-blur-sm p-3 sm:p-4 rounded-xl sm:rounded-2xl border border-stone-100 shadow-sm italic transition-all group-hover/item:border-accent/20 group-hover/item:bg-white shadow">
                            {member?.member?.occupation || "Gia tộc chưa cập nhật thông tin nghề nghiệp cho thành viên này."}
                        </p>
                    </div>
                </div>
            </section>
        </div>
    );
}
