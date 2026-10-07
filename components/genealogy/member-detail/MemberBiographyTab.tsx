"use client";

import { Button } from "@/components/ui/button";
import type { MemberBiography, MemberDetail } from "@/lib/types/genealogy";
import { cn, formatDate } from "@/lib/utils/index";
import { Baby, Clock, Edit, Heart, History, Plus, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";

interface MemberBiographyTabProps {
    member: MemberDetail;
    onAddBiography: () => void;
    onEditBiography: (bio: MemberBiography) => void;
    onDeleteBiography: (id: number) => void;
    canManageMemberBiography?: boolean;
}

export function MemberBiographyTab({
    member,
    onAddBiography,
    onEditBiography,
    onDeleteBiography,
    canManageMemberBiography = true,
}: MemberBiographyTabProps) {
    const [isBioExpanded, setIsBioExpanded] = useState(false);

    const biographies = useMemo(() => {
        const list = member?.member?.biographies || [];
        const sorted = [...list].sort((a, b) => {
            const timeA = new Date(a.time).getTime();
            const timeB = new Date(b.time).getTime();
            if (!isNaN(timeA) && !isNaN(timeB)) return timeB - timeA;
            return b.time.localeCompare(a.time);
        });
        return isBioExpanded ? sorted : sorted.slice(0, 10);
    }, [member?.member?.biographies, isBioExpanded]);

    return (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
            <div className="flex items-center justify-between">
                <div>
                    <h3 className="flex items-center gap-3 font-heading text-lg font-black text-stone-900 uppercase tracking-tight">
                        <History className="h-5 w-5 text-accent" /> Tiểu sử & Sự nghiệp
                    </h3>
                    <p className="text-[12px] text-stone-500 font-bold uppercase tracking-widest mt-1 ml-8">Dấu ấn cuộc đời qua các năm</p>
                </div>
                {canManageMemberBiography && (
                    <Button
                        variant="ghost"
                        size="icon"
                        type="button"
                        className="h-10 w-10 rounded-full bg-accent text-white hover:bg-accent-dark transition-all active:scale-90 cursor-pointer"
                        onClick={onAddBiography}
                        title="Thêm mốc thời gian"
                    >
                        <Plus className="h-5 w-5" />
                    </Button>
                )}
            </div>

            {member?.member?.biographies && member.member.biographies.length > 0 ? (
                <div className="pt-2 sm:pt-4 px-1 sm:px-2">
                    <div className="relative space-y-6 sm:space-y-10 before:absolute before:left-[19px] before:top-2 before:h-full before:w-[2px] before:bg-linear-to-b before:from-accent/30 before:via-stone-200 before:to-transparent">
                        {biographies.map((bio, idx) => (
                            <div
                                key={bio.id}
                                className={cn(
                                    "relative pl-10 sm:pl-12 group animate-in fade-in slide-in-from-left-4 duration-500 fill-mode-both",
                                    canManageMemberBiography && "cursor-pointer"
                                )}
                                style={{ animationDelay: `${idx * 50}ms` }}
                                onClick={canManageMemberBiography ? () => onEditBiography(bio) : undefined}
                            >
                                <div className={cn(
                                    "absolute left-0 top-1.5 h-10 w-10 rounded-2xl border-4 border-white shadow-xl flex items-center justify-center z-10 transition-all group-hover:scale-110",
                                    idx === 0 && !isBioExpanded ? "bg-accent text-white ring-4 ring-accent/10" : "bg-white text-stone-500 ring-1 ring-stone-900/5 group-hover:text-accent"
                                )}>
                                    {bio.title.toLowerCase().includes('tốt nghiệp') || bio.title.toLowerCase().includes('đại học') ? <div className="text-[14px]">🎓</div> :
                                        bio.title.toLowerCase().includes('kết hôn') || bio.title.toLowerCase().includes('vợ') ? <Heart className="h-4 w-4" /> :
                                            bio.title.toLowerCase().includes('sinh') ? <Baby className="h-4 w-4" /> :
                                                <Clock className="h-4 w-4" />}
                                </div>

                                <div className="bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-5 border border-stone-100 shadow-sm transition-all hover:shadow-xl hover:shadow-stone-200/40 hover:border-accent/10 group-active:scale-[0.98]">
                                    <div className="flex items-center justify-between gap-3 sm:gap-4 mb-2 sm:mb-3">
                                        <span className={cn(
                                            "text-[11px] sm:text-[12px] font-black uppercase tracking-wider px-2.5 sm:px-3 py-0.5 sm:py-1 rounded-full",
                                            idx === 0 && !isBioExpanded ? "bg-accent/10 text-accent" : "bg-stone-100 text-stone-500"
                                        )}>
                                            {formatDate(bio.time)}
                                        </span>
                                        {canManageMemberBiography && (
                                            <div className="flex items-center gap-1 sm:gap-1.5 opacity-100 transition-all">
                                                <Button
                                                    variant="ghost"
                                                    type="button"
                                                    onClick={(e) => { e.stopPropagation(); onEditBiography(bio); }}
                                                    className="h-7 sm:h-8 px-2 sm:px-3 text-[11px] sm:text-[12px] font-black uppercase tracking-widest text-stone-500 hover:text-accent transition-colors bg-stone-50 hover:bg-accent/5 rounded-lg sm:rounded-xl border border-stone-100 cursor-pointer"
                                                >
                                                    <Edit className="h-3 w-3 mr-1 sm:mr-1.5 inline" /> Sửa
                                                </Button>
                                                <Button
                                                    variant="ghost"
                                                    type="button"
                                                    onClick={(e) => { e.stopPropagation(); onDeleteBiography(bio.id); }}
                                                    className="h-7 w-7 sm:h-8 sm:w-8 p-0 flex items-center justify-center text-stone-500 hover:text-red-500 transition-colors bg-stone-50 hover:bg-red-50 rounded-lg sm:rounded-xl cursor-pointer"
                                                >
                                                    <Trash2 className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
                                                </Button>
                                            </div>
                                        )}
                                    </div>
                                    <h4 className="font-heading text-[15px] sm:text-base font-black text-stone-900 group-hover:text-accent transition-colors leading-tight">{bio.title}</h4>
                                    <p className="mt-1.5 sm:mt-2 text-[13px] sm:text-sm text-stone-500/80 font-medium leading-relaxed line-clamp-2 sm:line-clamp-3 group-hover:line-clamp-none transition-all">{bio.description}</p>
                                </div>
                            </div>
                        ))}
                    </div>

                    {member.member.biographies.length > 10 && (
                        <div className="flex justify-center pt-8">
                            <Button
                                variant="outline"
                                size="sm"
                                type="button"
                                className="rounded-full h-10 px-8 text-[12px] font-black uppercase tracking-[0.18em] text-stone-500 hover:text-accent border-stone-100 hover:border-accent/20 bg-stone-50/50 cursor-pointer"
                                onClick={() => setIsBioExpanded(!isBioExpanded)}
                            >
                                {isBioExpanded ? "Thu gọn" : `Mở rộng ${member.member.biographies.length - 10} dấu mốc`}
                            </Button>
                        </div>
                    )}
                </div>
            ) : (
                <div className="rounded-[2.5rem] border border-dashed border-stone-200 bg-stone-50/40 p-10 text-center flex flex-col items-center gap-4">
                    <div className="h-14 w-14 rounded-[1.5rem] bg-stone-100 flex items-center justify-center text-stone-500 shadow-inner">
                        <History className="h-7 w-7" />
                    </div>
                    <div>
                        <p className="text-sm text-stone-900 font-black uppercase tracking-widest">Lịch sử trống</p>
                        <p className="text-[12px] text-stone-500 font-bold italic mt-1 uppercase tracking-wider">
                            {canManageMemberBiography
                                ? "Hãy ghi lại danh tiếng và sự nghiệp của người thân"
                                : "Chưa có mốc tiểu sử được ghi nhận"}
                        </p>
                    </div>
                    {canManageMemberBiography && (
                        <Button variant="default" type="button" className="cursor-pointer" onClick={onAddBiography}>
                            <Plus className="mr-1.5 h-4 w-4" /> Thêm mốc đầu tiên
                        </Button>
                    )}
                </div>
            )}
        </div>
    );
}
