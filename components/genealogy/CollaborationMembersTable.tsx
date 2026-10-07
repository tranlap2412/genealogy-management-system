"use client";

import { Loader } from "@/components/common/Loader";
import { Button } from "@/components/ui/button";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow
} from "@/components/ui/table";
import { isRemoteOrBlobAvatarSrc } from "@/lib/client/user-avatar";
import { getGenealogyRoleLabel } from "@/lib/mappers/role";
import { GenealogyMembership } from "@/lib/types/genealogy";
import { cn, formatDate, getAvatarSrc } from "@/lib/utils/index";
import { Calendar, ShieldCheck, Trash2, UserCheck, UserCog } from "lucide-react";
import Image from "next/image";

interface CollaborationMembersTableProps {
    isLoading: boolean;
    memberships: GenealogyMembership[];
    onDeleteRequest: (id: number, type: 'membership') => void;
    canManageMembership: boolean;
    deniedReason: string;
}

export function CollaborationMembersTable({
    isLoading,
    memberships,
    onDeleteRequest,
    canManageMembership,
    deniedReason
}: CollaborationMembersTableProps) {
    return (
        <div className="bg-white rounded-3xl border border-stone-200 shadow-xl shadow-stone-200 overflow-hidden">
            <div className="hidden md:block overflow-x-auto scrollbar-soft">
                <Table className="min-w-[800px]">
                    <TableHeader className="bg-stone-50/50">
                        <TableRow className="hover:bg-transparent border-stone-100">
                            <TableHead className="w-12 sm:w-16 text-center text-[10px] sm:text-[12px] font-black uppercase tracking-widest text-stone-500">STT</TableHead>
                            <TableHead className="text-[10px] sm:text-[12px] font-black uppercase tracking-widest text-stone-500">Quản trị viên</TableHead>
                            <TableHead className="text-[10px] sm:text-[12px] font-black uppercase tracking-widest text-stone-500 min-w-[190px]">Vai trò</TableHead>
                            <TableHead className="text-[10px] sm:text-[12px] font-black uppercase tracking-widest text-stone-500 min-w-[150px] sm:min-w-[200px]">Đối tượng quản trị</TableHead>
                            <TableHead className="text-[10px] sm:text-[12px] font-black uppercase tracking-widest text-stone-500 min-w-[120px] sm:min-w-[150px]">Ngày tham gia</TableHead>
                            <TableHead className="text-right text-[10px] sm:text-[12px] font-black uppercase tracking-widest text-stone-500 pr-4 sm:pr-8">Thao tác</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {isLoading ? (
                            <TableRow className="border-none">
                                <TableCell colSpan={6} className="h-64 text-center">
                                    <Loader message="Đang tải danh sách..." size="md" />
                                </TableCell>
                            </TableRow>
                        ) : memberships.length === 0 ? (
                            <TableRow className="border-none">
                                <TableCell colSpan={6} className="h-64 text-center">
                                    <div className="flex flex-col items-center justify-center gap-4">
                                        <div className="h-16 w-16 rounded-2xl bg-stone-50 flex items-center justify-center text-stone-500">
                                            <UserCog className="h-8 w-8" />
                                        </div>
                                        <div className="space-y-1">
                                            <p className="font-heading text-lg font-black text-stone-900">Chưa có quản trị viên</p>
                                            <p className="text-sm text-stone-500 font-medium">Sử dụng form bên phải để cấp quyền cho thành viên.</p>
                                        </div>
                                    </div>
                                </TableCell>
                            </TableRow>
                        ) : memberships.map((m, index) => {
                            const avatarSrc = m.user?.avatar ? getAvatarSrc(m.user.avatar) : null;
                            const isOwner = m.role === 'OWNER';

                            return (
                                <TableRow key={m.id} className="group hover:bg-stone-50/50 transition-colors border-stone-50">
                                    <TableCell className="text-center">
                                        <span className="inline-flex items-center justify-center h-8 w-8 rounded-xl bg-stone-100 text-[12px] font-black text-stone-500 border border-stone-200/50 shadow-sm">
                                            {(index + 1).toString().padStart(2, '0')}
                                        </span>
                                    </TableCell>
                                    <TableCell>
                                        <div className="flex items-center gap-4 py-1">
                                            <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-2xl border border-stone-200 bg-stone-100 shadow-inner group-hover:border-accent/30 transition-colors">
                                                {avatarSrc ? (
                                                    <Image
                                                        src={avatarSrc}
                                                        alt=""
                                                        fill
                                                        className="object-cover"
                                                        unoptimized={isRemoteOrBlobAvatarSrc(avatarSrc)}
                                                    />
                                                ) : (
                                                    <div className="flex h-full w-full items-center justify-center bg-stone-100/50">
                                                        <UserCog className="h-5 w-5 text-stone-500" />
                                                    </div>
                                                )}
                                            </div>
                                            <div>
                                                <p className="text-[14px] font-black text-stone-900 leading-tight">{m.user?.email || "N/A"}</p>
                                                <p className="mt-1 text-[12px] text-stone-500 font-bold uppercase tracking-wider">ID: {m.user_id}</p>
                                            </div>
                                        </div>
                                    </TableCell>
                                    <TableCell>
                                        <span className={cn(
                                            "inline-flex items-center px-3 py-1 rounded-lg text-[12px] font-black uppercase tracking-widest border",
                                            isOwner ? "bg-amber-50 text-amber-600 border-amber-100 shadow-sm shadow-amber-500/10" :
                                                m.role === 'EDITOR' ? "bg-emerald-50 text-emerald-600 border-emerald-100 shadow-sm shadow-emerald-500/10" :
                                                    "bg-stone-50 text-stone-500 border-stone-100"
                                        )}>
                                            {getGenealogyRoleLabel(m.role)}
                                        </span>
                                    </TableCell>
                                    <TableCell>
                                        {m.member ? (
                                            <div className="flex flex-col">
                                                <span className="text-[14px] font-bold text-stone-800 leading-tight flex items-center gap-2">
                                                    <UserCheck className="h-3.5 w-3.5 text-stone-500" />
                                                    {m.member.fullname}
                                                </span>
                                                <span className="text-[12px] text-stone-500 font-black font-mono tracking-tighter mt-1">QUẢN TRỊ CÁ NHÂN</span>
                                            </div>
                                        ) : (
                                            <div className="flex flex-col">
                                                <span className="text-[12px] font-black text-stone-500 uppercase tracking-widest leading-tight">TOÀN BỘ CÂY</span>
                                                <span className="text-[12px] text-stone-500 font-medium italic mt-0.5">Admin hệ thống</span>
                                            </div>
                                        )}
                                    </TableCell>
                                    <TableCell>
                                        <div className="flex items-center gap-2 text-stone-500">
                                            <Calendar className="h-3.5 w-3.5 text-stone-500" />
                                            <span className="text-[12px] font-bold text-stone-700 tabular-nums">
                                                {formatDate(m.joined_at)}
                                            </span>
                                        </div>
                                    </TableCell>
                                    <TableCell className="text-right pr-6">
                                        {!isOwner ? (
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                disabled={!canManageMembership}
                                                title={!canManageMembership ? deniedReason : "Gỡ quyền"}
                                                className="h-10 w-10 rounded-xl bg-red-50 text-red-500 border border-red-100 shadow-sm hover:bg-red-500 hover:text-white transition-all duration-300"
                                                onClick={() => onDeleteRequest(m.id, 'membership')}
                                            >
                                                <Trash2 className="h-5 w-5" />
                                            </Button>
                                        ) : (
                                            <div className="pr-2">
                                                <div className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-stone-50 border border-stone-100 text-stone-500">
                                                    <ShieldCheck className="h-4 w-4 opacity-40" />
                                                </div>
                                            </div>
                                        )}
                                    </TableCell>
                                </TableRow>
                            );
                        })}
                    </TableBody>
                </Table>
            </div>

            <div className="grid grid-cols-1 gap-4 md:hidden p-4">
                {isLoading ? (
                    <div className="h-48 flex items-center justify-center">
                        <Loader message="Đang tải..." size="sm" />
                    </div>
                ) : memberships.length === 0 ? (
                    <div className="h-48 flex flex-col items-center justify-center gap-2 bg-stone-50 rounded-3xl border border-dashed border-stone-200">
                        <UserCog className="h-8 w-8 text-stone-300" />
                        <p className="text-[12px] font-black text-stone-400 uppercase tracking-widest">Chưa có quản trị viên</p>
                    </div>
                ) : memberships.map((m) => {
                    const avatarSrc = m.user?.avatar ? getAvatarSrc(m.user.avatar) : null;
                    const isOwner = m.role === 'OWNER';

                    return (
                        <div key={m.id} className="bg-white p-5 rounded-2xl border border-stone-200 shadow-sm space-y-4">
                            <div className="flex items-center gap-4">
                                <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-2xl border border-stone-100 bg-stone-50 shadow-inner">
                                    {avatarSrc ? (
                                        <Image src={avatarSrc} alt="" fill className="object-cover" unoptimized={isRemoteOrBlobAvatarSrc(avatarSrc)} />
                                    ) : (
                                        <div className="flex h-full w-full items-center justify-center bg-stone-100/50">
                                            <UserCog className="h-6 w-6 text-stone-400" />
                                        </div>
                                    )}
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p className="text-[15px] font-black text-stone-900 truncate leading-tight">{m.user?.email || "N/A"}</p>
                                    <p className="mt-1 text-[11px] text-stone-500 font-bold uppercase tracking-wider">ID: {m.user_id}</p>
                                </div>
                                {!isOwner ? (
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        disabled={!canManageMembership}
                                        title={!canManageMembership ? deniedReason : "Gỡ quyền"}
                                        className="h-10 w-10 rounded-xl bg-red-50 text-red-500 shrink-0"
                                        onClick={() => onDeleteRequest(m.id, 'membership')}
                                    >
                                        <Trash2 className="h-5 w-5" />
                                    </Button>
                                ) : (
                                    <div className="h-10 w-10 flex items-center justify-center rounded-xl bg-amber-50 text-amber-500 shrink-0 border border-amber-100/50">
                                        <ShieldCheck className="h-5 w-5" />
                                    </div>
                                )}
                            </div>

                            <div className="space-y-3">
                                <div className="flex items-center justify-between py-2 border-b border-stone-50">
                                    <span className="text-[11px] font-bold text-stone-400 uppercase tracking-widest">Vai trò</span>
                                    <span className={cn(
                                        "text-[12px] font-black uppercase tracking-widest",
                                        isOwner ? "text-amber-600" : m.role === 'EDITOR' ? "text-emerald-600" : "text-stone-500"
                                    )}>
                                        {getGenealogyRoleLabel(m.role)}
                                    </span>
                                </div>

                                <div className="flex items-center justify-between py-2 border-b border-stone-50">
                                    <span className="text-[11px] font-bold text-stone-400 uppercase tracking-widest">Đối tượng</span>
                                    <div className="text-right">
                                        {m.member ? (
                                            <span className="text-[12px] font-black text-stone-900">{m.member.fullname}</span>
                                        ) : (
                                            <span className="text-[12px] font-black text-stone-500">Toàn bộ cây</span>
                                        )}
                                    </div>
                                </div>

                                <div className="flex items-center justify-between pt-1">
                                    <span className="text-[11px] font-bold text-stone-400 uppercase tracking-widest">Ngày tham gia</span>
                                    <div className="flex items-center gap-1.5 text-stone-600">
                                        <Calendar className="h-3 w-3" />
                                        <span className="text-[12px] font-bold tabular-nums">{formatDate(m.joined_at)}</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
