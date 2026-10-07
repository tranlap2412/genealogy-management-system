"use client";

import { MemberAvatar } from "@/components/genealogy/MemberAvatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow
} from "@/components/ui/table";
import { type GenealogyMember } from "@/lib/types/genealogy";
import { cn, formatDate } from "@/lib/utils";
import {
    ChevronLeft,
    ChevronRight,
    Search
} from "lucide-react";
import { useMemo, useState } from "react";

interface GenealogyMemberTableProps {
    nodes: GenealogyMember[];
    onSelectMember: (id: number) => void;
    onInvite: (id: number, name: string) => void;
}

const ITEMS_PER_PAGE = 10;

export function GenealogyMemberTable({ nodes, onSelectMember, onInvite }: GenealogyMemberTableProps) {
    const [currentPage, setCurrentPage] = useState(1);
    const [searchQuery, setSearchQuery] = useState("");

    const filteredNodes = useMemo(() => {
        return nodes.filter(n =>
            n.fullname.toLowerCase().includes(searchQuery.toLowerCase()) ||
            n.level?.toString() === searchQuery
        ).sort((a, b) => (a.level || 0) - (b.level || 0));
    }, [nodes, searchQuery]);

    const totalPages = Math.ceil(filteredNodes.length / ITEMS_PER_PAGE);
    const paginatedNodes = useMemo(() => {
        const start = (currentPage - 1) * ITEMS_PER_PAGE;
        return filteredNodes.slice(start, start + ITEMS_PER_PAGE);
    }, [filteredNodes, currentPage]);

    return (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="flex flex-col sm:flex-row gap-4 items-center justify-between px-0">
                <div className="relative w-full group">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-stone-500 group-focus-within:text-accent transition-colors" />
                    <Input
                        placeholder="Tìm kiếm thành viên dòng họ..."
                        value={searchQuery}
                        onChange={(e) => { setSearchQuery(e.target.value); setCurrentPage(1); }}
                        className="pl-11 h-12 rounded-2xl bg-white border-stone-200 shadow-sm focus:ring-accent/10"
                    />
                </div>
            </div>

            <div className="hidden md:block bg-white rounded-3xl border border-stone-200 shadow-xl shadow-stone-200/40 overflow-hidden">
                <div className="overflow-x-auto scrollbar-soft">
                    <Table className="min-w-[800px]">
                        <TableHeader className="bg-stone-50/50">
                            <TableRow className="border-stone-100">
                                <TableHead className="w-20 text-center text-[12px] font-black uppercase tracking-widest text-stone-500 min-w-[90px]">Thế hệ</TableHead>
                                <TableHead className="text-[12px] font-black uppercase tracking-widest text-stone-500 min-w-[200px]">Họ và tên</TableHead>
                                <TableHead className="text-[12px] font-black uppercase tracking-widest text-stone-500 min-w-[100px]">Giới tính</TableHead>
                                <TableHead className="text-[12px] font-black uppercase tracking-widest text-stone-500 min-w-[120px]">Ngày sinh</TableHead>
                                <TableHead className="text-[12px] font-black uppercase tracking-widest text-stone-500 min-w-[120px]">Tình trạng</TableHead>
                                <TableHead className="text-[12px] font-black uppercase tracking-widest text-stone-500 min-w-[150px]">Định danh</TableHead>
                                <TableHead className="text-right text-[12px] font-black uppercase tracking-widest text-stone-500 pr-8">Thao tác</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {paginatedNodes.length > 0 ? (
                                paginatedNodes.map((member) => (
                                    <TableRow key={member.id} className="group hover:bg-stone-50/50 transition-colors border-stone-50">
                                        <TableCell className="text-center">
                                            <span className="inline-flex items-center justify-center h-8 w-8 rounded-xl bg-stone-100/50 text-[13px] font-black text-stone-500 border border-stone-200/50">
                                                {typeof member.level === 'number' ? member.level : ''}
                                            </span>
                                        </TableCell>
                                        <TableCell>
                                            <div className="flex items-center gap-4">
                                                <MemberAvatar
                                                    src={member.avatar}
                                                    gender={member.gender}
                                                    name={member.fullname}
                                                    className="h-11 w-11 rounded-2xl"
                                                    iconClassName="h-6 w-6"
                                                />
                                                <div>
                                                    <p className="text-[15px] font-black text-stone-900 leading-tight">{member.fullname}</p>
                                                    {member.occupation && <p className="text-[12px] text-stone-500 mt-0.5 font-medium">{member.occupation}</p>}
                                                </div>
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <span className={cn(
                                                "inline-flex items-center px-2.5 py-1 rounded-full text-[12px] font-black uppercase tracking-wider",
                                                member.gender === 'male' ? "bg-blue-50 text-blue-600" : "bg-pink-50 text-pink-600"
                                            )}>
                                                {member.gender === 'male' ? "Nam" : member.gender === 'female' ? "Nữ" : "Khác"}
                                            </span>
                                        </TableCell>
                                        <TableCell className="text-[12px] font-bold text-stone-500">
                                            {formatDate(member.date_of_birth) || "---"}
                                        </TableCell>
                                        <TableCell>
                                            <span className={cn(
                                                "px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider",
                                                member.life_status === "ALIVE" ? "bg-emerald-50 text-emerald-600 border border-emerald-100" :
                                                    "bg-stone-50 text-stone-500 border border-stone-200"
                                            )}>
                                                {member.life_status === "ALIVE" ? "Còn sống" : "Đã mất"}
                                            </span>
                                        </TableCell>
                                        <TableCell>
                                            <span className={cn(
                                                "px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-widest border",
                                                member.linked_user_id ? "bg-emerald-50 text-emerald-600 border-emerald-100 shadow-sm shadow-emerald-500/10" : "bg-stone-50 text-stone-500 border-stone-100"
                                            )}>
                                                {member.linked_user_id ? "Đã liên kết" : "Chưa liên kết"}
                                            </span>
                                        </TableCell>
                                        <TableCell className="text-right pr-6">
                                            <div className="flex items-center justify-end">
                                                <Button
                                                    variant="outline"
                                                    size="sm"
                                                    className="h-9 px-5 rounded-xl border-stone-200 bg-stone-50 text-stone-700 shadow-sm hover:bg-accent hover:text-white hover:border-accent font-black text-[12px]! uppercase tracking-widest transition-all duration-300 group/btn"
                                                    onClick={() => onSelectMember(member.id)}
                                                >
                                                    Chi tiết
                                                    <ChevronRight className="h-4 w-4 ml-1.5 transition-transform group-hover/btn:translate-x-0.5" />
                                                </Button>
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                ))
                            ) : (
                                <TableRow>
                                    <TableCell colSpan={6} className="h-64 text-center">
                                        <div className="flex flex-col items-center justify-center gap-4">
                                            <div className="h-16 w-16 rounded-2xl bg-stone-50 flex items-center justify-center text-stone-500">
                                                <Search className="h-8 w-8" />
                                            </div>
                                            <div className="space-y-1">
                                                <p className="font-heading text-lg font-black text-stone-900">Không tìm thấy thành viên</p>
                                                <p className="text-sm text-stone-500 font-medium">Thử thay đổi từ khóa tìm kiếm hoặc kiểm tra lại bộ lọc.</p>
                                            </div>
                                        </div>
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </div>
            </div>

            <div className="grid grid-cols-1 gap-4 md:hidden">
                {paginatedNodes.length > 0 ? (
                    paginatedNodes.map((member) => (
                        <div
                            key={member.id}
                            onClick={() => onSelectMember(member.id)}
                            className="bg-white p-2.5 sm:p-4 rounded-2xl border border-stone-200 shadow-sm active:scale-[0.98] transition-all"
                        >
                            <div className="flex items-start gap-2 sm:gap-4">
                                <div className="relative">
                                    <MemberAvatar
                                        src={member.avatar}
                                        gender={member.gender}
                                        name={member.fullname}
                                        className="h-14 w-14 rounded-2xl"
                                        iconClassName="h-7 w-7"
                                    />
                                    <div className="absolute -top-2 -right-2 h-6 w-6 rounded-lg bg-stone-900 text-white flex items-center justify-center text-[10px] font-black border-2 border-white shadow-sm">
                                        {member.level}
                                    </div>
                                </div>
                                <div className="flex-1 min-w-0">
                                    <div className="flex items-center justify-between gap-2 mb-1">
                                        <p className="text-[15px] font-black text-stone-900 truncate tracking-tight">{member.fullname}</p>
                                        <span className={cn(
                                            "shrink-0 px-2 py-0.5 rounded-full text-[9px] sm:text-[10px] font-black uppercase tracking-wider",
                                            member.gender === 'male' ? "bg-blue-50 text-blue-600" : "bg-pink-50 text-pink-600"
                                        )}>
                                            {member.gender === 'male' ? "Nam" : member.gender === 'female' ? "Nữ" : "Khác"}
                                        </span>
                                        <span className={cn(
                                            "shrink-0 px-2 py-0.5 rounded-full text-[9px] sm:text-[10px] font-black uppercase tracking-wider",
                                            member.life_status === "ALIVE" ? "bg-emerald-50 text-emerald-600" : "bg-stone-100 text-stone-400"
                                        )}>
                                            {member.life_status === "ALIVE" ? "Còn sống" : "Đã mất"}
                                        </span>
                                    </div>
                                    <div className="flex flex-wrap items-center gap-2">
                                        <p className="text-[12px] font-bold text-stone-500">{formatDate(member.date_of_birth) || "Vô danh"}</p>
                                        <span className="text-stone-300">·</span>
                                        <span className={cn(
                                            "text-[10px] font-black uppercase tracking-widest",
                                            member.linked_user_id ? "text-emerald-600" : "text-stone-400"
                                        )}>
                                            {member.linked_user_id ? "Đã liên kết" : "Chờ liên kết"}
                                        </span>
                                    </div>
                                </div>
                                <ChevronRight className="h-5 w-5 text-stone-300 shrink-0 mt-1" />
                            </div>
                        </div>
                    ))
                ) : (
                    <div className="h-64 flex flex-col items-center justify-center gap-4 bg-stone-50 rounded-3xl border border-stone-200/50">
                        <Search className="h-8 w-8 text-stone-300" />
                        <p className="text-sm font-black text-stone-500 uppercase tracking-widest">Không có dữ liệu</p>
                    </div>
                )}
            </div>

            {totalPages > 1 && (
                <div className="flex items-center justify-center gap-6 py-8">
                    <Button
                        variant="ghost"
                        size="icon"
                        className="h-12 w-12 rounded-xl border border-stone-200 bg-white shadow-sm disabled:opacity-30 disabled:shadow-none"
                        onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                        disabled={currentPage === 1}
                    >
                        <ChevronLeft className="h-5 w-5" />
                    </Button>
                    <div className="flex items-center gap-2">
                        <span className="text-sm font-black text-stone-900">{currentPage}</span>
                        <span className="text-[13px] font-bold text-stone-500">/</span>
                        <span className="text-sm font-black text-stone-500">{totalPages}</span>
                    </div>
                    <Button
                        variant="ghost"
                        size="icon"
                        className="h-12 w-12 rounded-xl border border-stone-200 bg-white shadow-sm disabled:opacity-30 disabled:shadow-none"
                        onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                        disabled={currentPage === totalPages}
                    >
                        <ChevronRight className="h-5 w-5" />
                    </Button>
                </div>
            )}
        </div>
    );
}
