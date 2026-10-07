"use client";

import { Button } from "@/components/ui/button";
import type { MemberDetail } from "@/lib/types/genealogy";
import { getAvatarSrc } from "@/lib/utils/index";
import { Baby, ExternalLink, Heart, Link2, Plus, ShieldCheck, User } from "lucide-react";
import Image from "next/image";

interface MemberFamilyTabProps {
    member: MemberDetail;
    onSelectMember?: (id: number) => void;
    onManageRelationships?: () => void;
    canManageRelationship?: boolean;
}

export function MemberFamilyTab({
    member,
    onSelectMember,
    onManageRelationships,
    canManageRelationship = true,
}: MemberFamilyTabProps) {
    return (
        <div className="space-y-10 animate-in fade-in slide-in-from-bottom-2 duration-300">
            <div className="flex items-center justify-between gap-3">
                <h3 className="font-heading text-lg font-black text-stone-900 uppercase tracking-tight">
                    Mối quan hệ gia tộc
                </h3>
                {canManageRelationship && (
                    <Button
                        variant="default"
                        size="sm"
                        type="button"
                        onClick={onManageRelationships}
                    >
                        <Plus className="h-3 w-3 mr-1.5" /> Quản lý liên kết
                    </Button>
                )}
            </div>

            <div className="space-y-6 sm:space-y-10">
                <div className="space-y-4">
                    <p className="text-[11px] sm:text-[12px] font-black text-stone-500 uppercase tracking-[0.18em] flex items-center gap-2.5 px-3 sm:px-4 h-7 sm:h-8 bg-stone-100/50 rounded-lg w-fit">
                        <User className="h-3 w-3" /> Phụ mẫu {member?.parents?.length ? `(${member.parents.length})` : ""}
                    </p>
                    {member?.parents && member.parents.length > 0 ? (
                        <div className="grid grid-cols-1 gap-3 sm:gap-4">
                            {member.parents.map(p => (
                                <div
                                    key={p.id}
                                    className="group relative flex items-center gap-3 sm:gap-4 p-3 sm:p-3.5 rounded-2xl sm:rounded-[1.75rem] bg-white border border-stone-100 transition-all hover:shadow-2xl hover:shadow-stone-200/60 cursor-pointer active:scale-[0.98] ring-1 ring-stone-900/[0.02]"
                                    onClick={() => onSelectMember?.(p.id)}
                                >
                                    <div className="h-12 w-12 sm:h-14 sm:w-14 shrink-0 rounded-xl sm:rounded-2xl overflow-hidden border-2 border-white shadow-lg bg-stone-50 relative group-hover:ring-4 group-hover:ring-accent/5 transition-all">
                                        <Image
                                            src={getAvatarSrc(p.avatar, p.gender)}
                                            width={56}
                                            height={56}
                                            className="h-full w-full object-cover"
                                            alt={p.fullname}
                                        />
                                        {!p.date_of_death && <div className="absolute top-1 right-1 h-2.5 w-2.5 rounded-full bg-emerald-500 ring-2 ring-white" />}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <p className="text-[14px] font-black text-stone-900 truncate leading-tight group-hover:text-accent transition-colors flex items-center gap-1.5">
                                            {p.fullname}
                                        </p>
                                        <div className="flex items-center gap-1 mt-1">
                                            {(p.status === 'ACTIVE' || !!p.linked_user_id) && (
                                                <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-emerald-50 text-emerald-600 rounded-md text-[9px] font-black uppercase tracking-wider border border-emerald-100">
                                                    <ShieldCheck className="h-2.5 w-2.5" /> Xác thực
                                                </span>
                                            )}
                                            {!!p.linked_user_id && (
                                                <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-blue-50 text-blue-600 rounded-md text-[9px] font-black uppercase tracking-wider border border-blue-100">
                                                    <Link2 className="h-2.5 w-2.5" /> Liên kết
                                                </span>
                                            )}
                                        </div>
                                        <div className="flex items-center gap-1.5 mt-1">
                                            <span className="text-[11px] font-bold text-stone-500 uppercase tracking-widest">
                                                {p.gender === 'male' ? 'Thân phụ' : 'Thân mẫu'} · {typeof p.level === 'number' ? p.level : (typeof member.member.level === 'number' ? Math.max(1, member.member.level - 1) : '')}
                                            </span>
                                            {p.date_of_death && <span className="h-1 w-1 rounded-full bg-stone-300" />}
                                            {p.date_of_death && <span className="text-[11px] font-bold text-stone-500 lowercase italic">({p.date_of_death.split('-')[0]})</span>}
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-1">
                                        <div className="h-9 w-9 flex items-center justify-center rounded-xl bg-stone-50 border border-stone-100 text-stone-500 group-hover:text-accent group-hover:border-accent/20 transition-all">
                                            <ExternalLink className="h-4 w-4" />
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="p-6 rounded-[2rem] border border-dashed border-stone-200 bg-stone-50/20 text-center">
                            <p className="text-[12px] font-black text-stone-500 uppercase tracking-[0.18em] italic">Chưa xác định phụ mẫu</p>
                        </div>
                    )}
                </div>

                <div className="space-y-4">
                    <p className="text-[11px] sm:text-[12px] font-black text-pink-500 uppercase tracking-[0.18em] flex items-center gap-2.5 px-3 sm:px-4 h-7 sm:h-8 bg-pink-50/50 rounded-lg w-fit">
                        <Heart className="h-3 w-3" /> Hôn phối {member?.spouses?.length ? `(${member.spouses.length})` : ""}
                    </p>
                    {member?.spouses && member.spouses.length > 0 ? (
                        <div className="grid grid-cols-1 gap-3 sm:gap-4">
                            {member.spouses.map(s => (
                                <div
                                    key={s.id}
                                    className="group relative flex items-center gap-3 sm:gap-4 p-3 sm:p-3.5 rounded-2xl sm:rounded-[1.75rem] bg-white border border-pink-100/30 transition-all hover:shadow-2xl hover:shadow-pink-200/50 cursor-pointer active:scale-[0.98] ring-1 ring-pink-900/[0.02]"
                                    onClick={() => onSelectMember?.(s.id)}
                                >
                                    <div className="h-12 w-12 sm:h-14 sm:w-14 shrink-0 rounded-xl sm:rounded-2xl overflow-hidden border-2 border-white shadow-lg bg-pink-50 relative group-hover:ring-4 group-hover:ring-pink-100 transition-all">
                                        <Image
                                            src={getAvatarSrc(s.avatar, s.gender)}
                                            width={56}
                                            height={56}
                                            className="h-full w-full object-cover"
                                            alt={s.fullname}
                                        />
                                        {!s.date_of_death && <div className="absolute top-1 right-1 h-2.5 w-2.5 rounded-full bg-emerald-500 ring-2 ring-white" />}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <p className="text-[14px] font-black text-stone-900 truncate leading-tight group-hover:text-pink-600 transition-colors flex items-center gap-1.5">
                                            {s.fullname}
                                        </p>
                                        <div className="flex items-center gap-1 mt-1">
                                            {(s.status === 'ACTIVE' || !!s.linked_user_id) && (
                                                <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-emerald-50 text-emerald-600 rounded-md text-[9px] font-black uppercase tracking-wider border border-emerald-100">
                                                    <ShieldCheck className="h-2.5 w-2.5" /> Xác thực
                                                </span>
                                            )}
                                            {!!s.linked_user_id && (
                                                <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-blue-50 text-blue-600 rounded-md text-[9px] font-black uppercase tracking-wider border border-blue-100">
                                                    <Link2 className="h-2.5 w-2.5" /> Liên kết
                                                </span>
                                            )}
                                        </div>
                                        <div className="flex items-center gap-1.5 mt-1">
                                            <span className="text-[11px] font-bold text-pink-400 uppercase tracking-widest">Bạn đời</span>
                                            {s.date_of_death && <span className="h-1 w-1 rounded-full bg-pink-200" />}
                                            {s.date_of_death && <span className="text-[11px] font-bold text-pink-300 lowercase italic">({s.date_of_death.split('-')[0]})</span>}
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-1">
                                        <div className="h-9 w-9 flex items-center justify-center rounded-xl bg-pink-50 border border-pink-100 text-pink-300 group-hover:text-pink-500 group-hover:border-pink-200 transition-all">
                                            <ExternalLink className="h-4 w-4" />
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="p-6 rounded-[2rem] border border-dashed border-pink-200/40 bg-pink-50/5 text-center">
                            <p className="text-[12px] font-black text-pink-300 uppercase tracking-[0.18em] italic">Chưa cập nhật thông tin</p>
                        </div>
                    )}
                </div>

                <div className="space-y-4">
                    <p className="text-[11px] sm:text-[12px] font-black text-blue-500 uppercase tracking-[0.18em] flex items-center gap-2.5 px-3 sm:px-4 h-7 sm:h-8 bg-blue-50/50 rounded-lg w-fit">
                        <Baby className="h-3 w-3" /> Hậu duệ {member?.children?.length ? `(${member.children.length})` : ""}
                    </p>
                    {member?.children && member.children.length > 0 ? (
                        <div className="grid grid-cols-1 gap-3 sm:gap-4">
                            {member.children.map(c => (
                                <div
                                    key={c.id}
                                    className="group relative flex items-center gap-3 sm:gap-4 p-3 sm:p-3.5 rounded-2xl sm:rounded-[1.75rem] bg-white border border-blue-100/30 transition-all hover:shadow-2xl hover:shadow-blue-200/50 cursor-pointer active:scale-[0.98] ring-1 ring-blue-900/[0.02]"
                                    onClick={() => onSelectMember?.(c.id)}
                                >
                                    <div className="h-12 w-12 sm:h-14 sm:w-14 shrink-0 rounded-xl sm:rounded-2xl overflow-hidden border-2 border-white shadow-lg bg-blue-50 relative group-hover:ring-4 group-hover:ring-blue-100 transition-all">
                                        <Image
                                            src={getAvatarSrc(c.avatar, c.gender)}
                                            width={56}
                                            height={56}
                                            className="h-full w-full object-cover"
                                            alt={c.fullname}
                                        />
                                        {!c.date_of_death && <div className="absolute top-1 right-1 h-2.5 w-2.5 rounded-full bg-emerald-500 ring-2 ring-white" />}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <p className="text-[14px] font-black text-stone-900 truncate leading-tight group-hover:text-blue-600 transition-colors">
                                            {c.fullname}
                                        </p>
                                        <div className="flex items-center gap-1 mt-1">
                                            {(c.status === 'ACTIVE' || !!c.linked_user_id) && (
                                                <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-emerald-50 text-emerald-600 rounded-md text-[9px] font-black uppercase tracking-wider border border-emerald-100">
                                                    <ShieldCheck className="h-2.5 w-2.5" /> Xác thực
                                                </span>
                                            )}
                                            {!!c.linked_user_id && (
                                                <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-blue-50 text-blue-600 rounded-md text-[9px] font-black uppercase tracking-wider border border-blue-100">
                                                    <Link2 className="h-2.5 w-2.5" /> Liên kết
                                                </span>
                                            )}
                                        </div>
                                        <div className="flex items-center gap-1.5 mt-1">
                                            <span className="text-[11px] font-bold text-blue-400 uppercase tracking-widest">
                                                {c.gender === 'male' ? 'Con trai' : 'Con gái'} · {typeof c.level === 'number' ? c.level : (typeof member.member.level === 'number' ? member.member.level + 1 : '')}
                                            </span>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-1">
                                        <div className="h-9 w-9 flex items-center justify-center rounded-xl bg-blue-50 border border-blue-100 text-blue-300 group-hover:text-blue-500 group-hover:border-blue-200 transition-all">
                                            <ExternalLink className="h-4 w-4" />
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="p-6 rounded-[2rem] border border-dashed border-blue-200/40 bg-blue-50/5 text-center">
                            <p className="text-[12px] font-black text-blue-300 uppercase tracking-[0.18em] italic">Chưa có thông tin hậu duệ</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
