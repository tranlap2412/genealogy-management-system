"use client";

import { Button } from "@/components/ui/button";
import { GenealogyInvitation, GenealogyTreeDetail } from "@/lib/types/genealogy";
import { GenealogyInvitationStatus, GenealogyRole } from "@/lib/types/master";
import { cn, formatDate, getAvatarSrc } from "@/lib/utils/index";
import { Check, Copy, Trash2, User, Users, ShieldCheck, Mail, Fingerprint, Sparkles, ArrowUpRight } from "lucide-react";
import Image from "next/image";

interface CollaborationInvitationsTableProps {
    isLoading: boolean;
    invitations: GenealogyInvitation[];
    treeData: GenealogyTreeDetail | null;
    copiedCode: string | null;
    onCopy: (code: string) => void;
    onDeleteRequest: (id: number, type: 'invitation') => void;
    canRevokeInvitation: boolean;
}

const RoleBadge = ({ role }: { role: GenealogyRole }) => {
    const config: Record<string, { label: string, gradient: string }> = {
        OWNER: { label: "Chủ quản", gradient: "from-stone-800 to-stone-950" },
        ADMIN: { label: "Quản trị viên", gradient: "from-rose-500 to-rose-600" },
        EDITOR: { label: "Người chỉnh sửa", gradient: "from-amber-500 to-amber-600" },
        CONTRIBUTOR: { label: "Đóng góp", gradient: "from-blue-500 to-blue-600" },
        VIEWER: { label: "Người xem gia phả", gradient: "from-emerald-500 to-teal-500" },
    };
    const item = config[role] || { label: role, gradient: "from-stone-400 to-stone-500" };
    return (
        <span className={cn("text-[10px] font-black uppercase tracking-widest text-white px-2.5 py-1 rounded-lg shadow-md shrink-0 bg-linear-to-br", item.gradient)}>
            {item.label}
        </span>
    );
};

export function CollaborationInvitationsTable({
    isLoading,
    invitations,
    copiedCode,
    onCopy,
    onDeleteRequest,
    canRevokeInvitation
}: CollaborationInvitationsTableProps) {
    if (isLoading) return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-pulse">
            {[1, 2, 3].map(i => <div key={i} className="h-64 bg-stone-50 rounded-3xl border border-stone-100" />)}
        </div>
    );

    if (invitations.length === 0) {
        return (
            <div className="bg-stone-50/50 p-12 sm:p-20 rounded-[3rem] border border-stone-100 text-center relative overflow-hidden group">
                <div className="relative z-10 max-w-xs mx-auto">
                    <div className="h-16 w-16 rounded-full bg-white flex items-center justify-center mx-auto mb-6 shadow-xl shadow-stone-200/50 border border-stone-100">
                        <Mail className="h-6 w-6 text-stone-200" />
                    </div>
                    <h3 className="font-heading text-lg font-black text-stone-900 uppercase tracking-tight">Chưa có mã cộng tác</h3>
                    <p className="text-[13px] text-stone-500 mt-2">Mời các thành viên khác cùng xây dựng cây phả hệ của bạn.</p>
                </div>
            </div>
        );
    }

    return (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 pb-12">
            {invitations.map((i) => {
                const isActive = i.status === 'ACTIVE';
                const isUsed = i.status === 'USED';

                return (
                    <div key={i.id} className={cn(
                        "group relative bg-white rounded-[1.5rem] border border-stone-200 transition-all duration-500 flex flex-col overflow-hidden h-full",
                        isActive
                            ? "shadow-lg shadow-stone-200/30 hover:shadow-xl hover:shadow-stone-200/50 hover:border-stone-300"
                            : cn(
                                "opacity-80 border-stone-100",
                                isUsed ? "opacity-95 border-stone-200" : "bg-stone-200/30 border-stone-200"
                            )
                    )}>
                        {/* Abstract Decorator */}
                        <div className="absolute top-0 right-0 h-32 w-32 opacity-[0.02] group-hover:opacity-[0.05] transition-opacity translate-x-12 -translate-y-12 rounded-full bg-stone-900 pointer-events-none" />

                        {/* Compact Interaction Area */}
                        <div className="p-4 flex-1 flex flex-col gap-4 relative z-10">
                            {/* Role & Member Header */}
                            <div className="flex items-start justify-between gap-3">
                                <div className="flex-1 min-w-0 space-y-2">
                                    <div className="flex flex-col gap-1">
                                        <RoleBadge role={i.role} />
                                        {!isActive && (
                                            <div className="flex items-center gap-1.5 px-0.5">
                                                <div className={cn("h-1 w-1 rounded-full shrink-0", isUsed ? "bg-amber-500 animate-pulse" : "bg-stone-300")} />
                                                <span className={cn(
                                                    "text-[8px] font-black uppercase tracking-widest",
                                                    isUsed ? "text-amber-600" : "text-stone-400"
                                                )}>
                                                    {isUsed ? "Hết lượt" : "Hết hạn"}
                                                </span>
                                            </div>
                                        )}
                                    </div>
                                    {i.member_id && i.member?.fullname && (
                                        <h3 className="font-heading text-base font-black text-stone-900 leading-tight uppercase italic truncate">
                                            {i.member.fullname}
                                        </h3>
                                    )}
                                </div>
                                <div className="flex flex-col items-end gap-2.5 shrink-0 relative z-10">
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        disabled={!canRevokeInvitation || i.status === 'REVOKED'}
                                        onClick={() => onDeleteRequest(i.id, 'invitation')}
                                        className="h-9 w-9 rounded-lg text-stone-300 hover:text-rose-600 hover:bg-rose-50 hover:border-rose-100 border border-transparent transition-all shadow-sm bg-white"
                                    >
                                        <Trash2 className="h-4 w-4" />
                                    </Button>
                                </div>
                            </div>

                            {/* Minimalist Code Block */}
                            <div className={cn(
                                "relative p-2.5 rounded-xl border border-dashed transition-all duration-500 flex items-center justify-between gap-2.5",
                                isActive
                                    ? "bg-stone-50/50 border-stone-200 group-hover:border-stone-950 group-hover:bg-white"
                                    : "bg-stone-50 border-stone-100"
                            )}>
                                {/* Punch holes decor */}
                                <div className="absolute -left-2 top-1/2 -translate-y-1/2 w-4 h-4 rounded-full bg-white border-r border-stone-200/40" />
                                <div className="absolute -right-2 top-1/2 -translate-y-1/2 w-4 h-4 rounded-full bg-white border-l border-stone-200/40" />

                                <div className="min-w-0 flex-1">
                                    <label className="text-[9px] font-black uppercase text-stone-400 tracking-wider mb-0.5 block italic">Mã mời</label>
                                    <p className={cn(
                                        "text-base font-mono font-black break-all leading-tight",
                                        isActive ? "text-stone-900" : "text-stone-300 line-through"
                                    )}>
                                        {i.code}
                                    </p>
                                </div>

                                {isActive && (
                                    <button
                                        onClick={() => onCopy(i.code)}
                                        className={cn(
                                            "h-9 w-9 rounded-lg flex items-center justify-center transition-all shrink-0 active:scale-90 group/copy relative overflow-hidden",
                                            copiedCode === i.code ? "bg-emerald-500 text-white shadow-lg shadow-emerald-200" : "bg-stone-950 text-white hover:bg-stone-800"
                                        )}
                                    >
                                        {copiedCode === i.code ? (
                                            <Check className="h-4 w-4 animate-in zoom-in duration-300 text-white" />
                                        ) : (
                                            <>
                                                <Copy className="h-4 w-4 transition-transform group-hover/copy:-translate-y-9" />
                                                <ArrowUpRight className="h-4 w-4 absolute translate-y-9 transition-transform group-hover/copy:translate-y-0" />
                                            </>
                                        )}
                                    </button>
                                )}
                            </div>
                        </div>

                        <div className="mt-auto border-t border-stone-100 p-3.5 sm:p-4 relative z-10 bg-stone-50/20">
                            <div className="grid grid-cols-2 divide-x divide-stone-200/50">
                                <div className="space-y-0.5 pr-3">
                                    <span className="text-[9px] font-black uppercase text-stone-400 tracking-[0.15em] block">Lượt dùng</span>
                                    <div className="flex items-baseline gap-1">
                                        <span className={cn("text-xl font-black tabular-nums font-heading tracking-tighter", isActive ? "text-stone-900" : "text-stone-400")}>
                                            {i.used_count}
                                        </span>
                                        <span className="text-[10px] font-bold text-stone-300 italic">/ {i.max_uses}</span>
                                    </div>
                                </div>
                                <div className="space-y-0.5 pl-3">
                                    <span className="text-[9px] font-black uppercase text-stone-400 tracking-[0.15em] block">Hạn cuối</span>
                                    <span className="text-[11px] font-bold text-stone-600 block tabular-nums tracking-tight font-mono">
                                        {formatDate(i.expired_at)}
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>
                );
            })}
        </div>
    );
}
