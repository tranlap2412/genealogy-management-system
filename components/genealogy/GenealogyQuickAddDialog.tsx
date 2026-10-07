"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue
} from "@/components/ui/select";
import { GenealogyTreeDetail } from "@/lib/types/genealogy";
import { RelationshipType } from "@/lib/types/master";
import { cn } from "@/lib/utils";
import { Heart, Plus, Search, User, UserPlus, X } from "lucide-react";
import { useState } from "react";

interface GenealogyQuickAddDialogProps {
    open: boolean;
    onClose: () => void;
    treeData: GenealogyTreeDetail | null;
    setMemberModal: (val: MemberModalState) => void;
}

type MemberModalState = {
    open: boolean;
    editee: null;
    relationContext?: {
        type: RelationshipType;
        sourceId: number;
        sourceName: string;
    };
};

export function GenealogyQuickAddDialog({
    open,
    onClose,
    treeData,
    setMemberModal
}: GenealogyQuickAddDialogProps) {
    const [searchTerm, setSearchTerm] = useState("");
    const [quickAddModal, setQuickAddModal] = useState<{
        referenceMemberId: number | null;
        referenceMemberName: string;
        relType: RelationshipType;
    }>({
        referenceMemberId: null,
        referenceMemberName: "",
        relType: "CHILD_OF"
    });

    if (!open) return null;

    return (
        <div className="fixed inset-0 z-200 flex items-center justify-center p-4 bg-stone-900/60 backdrop-blur-md animate-in fade-in duration-300">
            <div className="bg-white rounded-[2.5rem] w-full max-w-xl overflow-hidden shadow-2xl border border-stone-200 animate-in zoom-in-95 duration-500">
                <div className="p-8 border-b border-stone-100 flex items-center justify-between">
                    <div>
                        <h2 className="text-2xl font-bold text-stone-900 font-heading">Thêm thành viên mới</h2>
                        <p className="text-[13px] text-stone-500 font-semibold uppercase tracking-widest mt-1">Kết nối quan hệ vào cây phả hệ</p>
                    </div>
                    <button className="rounded-full p-2 hover:bg-stone-50 border border-transparent hover:border-stone-100 transition-all" onClick={onClose}>
                        <X className="h-5 w-5 text-stone-500" />
                    </button>
                </div>

                <div className="p-8 space-y-8">
                    <div className="space-y-3">
                        <label className="text-[12px] font-semibold text-stone-500 uppercase tracking-[0.18em] ml-1">1. Gắn quan hệ cho ai?</label>

                        <div className="relative group">
                            <Select
                                onValueChange={(val) => {
                                    const match = treeData?.nodes.find((n) => n.id === Number(val));
                                    if (match) {
                                        setQuickAddModal(p => ({ ...p, referenceMemberId: match.id, referenceMemberName: match.fullname }));
                                    }
                                }}
                            >
                                <SelectTrigger className="h-14 rounded-2xl border-stone-100 bg-stone-50 hover:bg-white transition-all font-semibold text-stone-700">
                                    <div className="flex items-center gap-3">
                                        <Search className="h-4 w-4 text-stone-500" />
                                        <SelectValue placeholder="Bắt đầu gõ tên để tìm..." />
                                    </div>
                                </SelectTrigger>
                                <SelectContent className="max-h-[350px] border-stone-200 rounded-2xl p-2 shadow-2xl">
                                    <div className="p-2 border-b border-stone-100 mb-2 sticky top-0 bg-white z-10">
                                        <Input
                                            placeholder="Tìm nhanh..."
                                            className="h-9 border-none bg-stone-50 rounded-lg text-[13px]"
                                            value={searchTerm}
                                            onChange={(e) => setSearchTerm(e.target.value)}
                                        />
                                    </div>
                                    <div className="space-y-1">
                                        {treeData?.nodes
                                            .filter((n) => !searchTerm || n.fullname.toLowerCase().includes(searchTerm.toLowerCase()))
                                            .slice(0, 50)
                                            .map((node) => (
                                                <SelectItem
                                                    key={node.id}
                                                    value={String(node.id)}
                                                    className="rounded-xl py-3 focus:bg-accent/5 focus:text-accent cursor-pointer"
                                                >
                                                    <div className="flex flex-col text-left">
                                                        <span className="font-semibold text-stone-900">{node.fullname}</span>
                                                        <span className="text-[11px] uppercase tracking-widest opacity-40 italic">Thế hệ {node.level} · {node.gender === 'male' ? 'Nam' : 'Nữ'}</span>
                                                    </div>
                                                </SelectItem>
                                            ))}
                                    </div>
                                </SelectContent>
                            </Select>
                        </div>

                        {quickAddModal.referenceMemberId && (
                            <div className="flex items-center gap-4 p-4 bg-accent/5 rounded-4xl border border-accent/10 animate-in slide-in-from-top-2">
                                <div className="h-12 w-12 rounded-2xl bg-accent text-white flex items-center justify-center">
                                    <User className="h-6 w-6" />
                                </div>
                                <div>
                                    <p className="text-[12px] text-accent font-semibold uppercase tracking-widest opacity-60">Điểm mốc đã chọn</p>
                                    <p className="text-base font-semibold text-stone-900">{quickAddModal.referenceMemberName}</p>
                                </div>
                            </div>
                        )}
                    </div>

                    <div className="space-y-3">
                        <label className="text-[12px] font-semibold text-stone-500 uppercase tracking-[0.18em] ml-1">2. Thiết lập mối quan hệ</label>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                            {[
                                { id: 'CHILD_OF', label: 'Con cái', icon: <Plus className="h-4 w-4" /> },
                                { id: 'SPOUSE_OF', label: 'Hôn phối', icon: <Heart className="h-4 w-4 text-red-500" /> },
                                { id: 'FATHER_OF', label: 'Cha của', icon: <UserPlus className="h-4 w-4" /> },
                                { id: 'MOTHER_OF', label: 'Mẹ của', icon: <UserPlus className="h-4 w-4" /> },
                            ].map((type) => (
                                <button
                                    key={type.id}
                                    onClick={() => setQuickAddModal(p => ({ ...p, relType: type.id as RelationshipType }))}
                                    className={cn(
                                        "flex flex-col items-center justify-center gap-2 p-4 rounded-3xl border-2 transition-all group",
                                        quickAddModal.relType === type.id
                                            ? "border-accent bg-accent/5 shadow-inner"
                                            : "border-stone-50 bg-stone-50/30 hover:border-stone-200"
                                    )}
                                >
                                    <div className={cn(
                                        "h-10 w-10 rounded-2xl flex items-center justify-center transition-all",
                                        quickAddModal.relType === type.id ? "bg-accent text-white" : "bg-white text-stone-500 group-hover:text-stone-500"
                                    )}>
                                        {type.icon}
                                    </div>
                                    <span className={cn("text-[12px] font-semibold uppercase tracking-widest", quickAddModal.relType === type.id ? "text-accent" : "text-stone-500")}>
                                        {type.label}
                                    </span>
                                </button>
                            ))}
                        </div>
                    </div>
                </div>

                <div className="p-8 pt-0 flex flex-col gap-4">
                    <div className="flex gap-4">
                        <Button variant="ghost" className="flex-1 h-14 rounded-2xl font-bold uppercase tracking-widest text-[12px]" onClick={onClose}>Hủy</Button>
                        <Button
                            className="flex-2 h-14 rounded-2xl bg-accent hover:bg-accent-dark text-white font-bold uppercase tracking-widest text-[12px]"
                            disabled={!quickAddModal.referenceMemberId}
                            onClick={() => {
                                setMemberModal({
                                    open: true,
                                    editee: null,
                                    relationContext: {
                                        type: quickAddModal.relType,
                                        sourceId: quickAddModal.referenceMemberId!,
                                        sourceName: quickAddModal.referenceMemberName
                                    }
                                });
                                onClose();
                            }}
                        >
                            Tiếp tục nhập thông tin
                        </Button>
                    </div>

                    <button
                        onClick={() => {
                            setMemberModal({ open: true, editee: null });
                            onClose();
                        }}
                        className="text-[11px] font-bold text-stone-400 hover:text-accent transition-colors uppercase tracking-[0.2em] text-center py-2"
                    >
                        Hoặc thêm mới trực tiếp không qua quan hệ
                    </button>
                </div>
            </div>
        </div>
    );
}
