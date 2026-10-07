"use client";

import { RELATIONSHIP_LABELS } from "@/lib/constants/relationship-labels";
import {
    useCreateRelationshipMutation,
    useDeleteRelationshipMutation,
    useUpdateRelationshipMutation
} from "@/lib/hooks/use-genealogy";
import { RelationshipType } from "@/lib/types/master";
import { cn, getAvatarSrc } from "@/lib/utils";
import { Baby, Check, ChevronRight, Edit2, Heart, Link2, Plus, Search, Trash2, User, X } from "lucide-react";
import Image from "next/image";
import { useMemo, useState } from "react";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../ui/select";

interface MemberRelationshipModalProps {
    open: boolean;
    treeId: number;
    sourceMemberId: number;
    sourceMemberName: string;
    members: any[];
    existingRelationships: any[];
    onClose: () => void;
    onSuccess?: () => void;
}

export function MemberRelationshipModal({
    open,
    treeId,
    sourceMemberId,
    sourceMemberName,
    members,
    existingRelationships: initialRelationships,
    onClose,
    onSuccess,
}: MemberRelationshipModalProps) {
    const [activeTab, setActiveTab] = useState<"add" | "manage">("add");
    const [searchTerm, setSearchTerm] = useState("");
    const [relType, setRelType] = useState<RelationshipType>("SPOUSE_OF");
    const [selectedTargetId, setSelectedTargetId] = useState<number | null>(null);
    const [editingRelId, setEditingRelId] = useState<number | null>(null);
    const [editRelType, setEditRelType] = useState<RelationshipType>("SPOUSE_OF");

    const relationships = useMemo(() => {
        return initialRelationships.filter((r: any) =>
            String(r.source_member_id) === String(sourceMemberId) ||
            String(r.target_member_id) === String(sourceMemberId)
        );
    }, [initialRelationships, sourceMemberId]);

    const createRelation = useCreateRelationshipMutation();
    const updateRelation = useUpdateRelationshipMutation();
    const deleteRelation = useDeleteRelationshipMutation();

    const filteredMembers = useMemo(() => {
        return (members || []).filter(m =>
            m.id !== sourceMemberId &&
            m.fullname.toLowerCase().includes(searchTerm.toLowerCase())
        );
    }, [members, sourceMemberId, searchTerm]);

    const handleSubmit = () => {
        if (!selectedTargetId) return;
        createRelation.mutate({
            tree_id: treeId,
            source_member_id: sourceMemberId,
            target_member_id: selectedTargetId,
            type: relType,
        }, {
            onSuccess: () => {
                setSelectedTargetId(null);
                setSearchTerm("");
                setActiveTab("manage");
                onSuccess?.();
            }
        });
    };

    const handleUpdateRel = (id: number) => {
        updateRelation.mutate({
            id,
            payload: { type: editRelType }
        }, {
            onSuccess: () => {
                setEditingRelId(null);
                onSuccess?.();
            }
        });
    };

    const handleDelete = (id: number) => {
        if (confirm("Bạn có chắc chắn muốn xóa liên kết này?")) {
            deleteRelation.mutate(id, {
                onSuccess: () => onSuccess?.()
            });
        }
    };

    if (!open) return null;

    return (
        <div className="fixed inset-0 z-[150] flex items-center justify-center p-4 bg-stone-800/40 backdrop-blur-sm" onClick={onClose}>
            <div
                className="flex h-full max-h-[90vh] sm:max-h-[85vh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl md:rounded-[2.5rem] border border-stone-200 bg-white shadow-2xl animate-in zoom-in-95 duration-300"
                onClick={(e) => e.stopPropagation()}
            >
                <header className="px-5 py-4 sm:px-8 sm:py-5 border-b border-stone-100 flex items-center justify-between bg-stone-50/50 shrink-0">
                    <div>
                        <h2 className="text-lg sm:text-xl font-bold text-stone-900 font-heading leading-tight">Quản lý liên kết gia phả</h2>
                        <p className="text-[12px] text-stone-500 mt-1 italic font-bold uppercase tracking-wider truncate max-w-[200px] sm:max-w-none">
                            Hồ sơ: {sourceMemberName}
                        </p>
                    </div>
                    <Button
                        variant="ghost"
                        size="icon"
                        onClick={onClose}
                        className="rounded-full bg-stone-100 hover:bg-stone-200 text-stone-500"
                    >
                        <X className="h-4 w-4" />
                    </Button>
                </header>

                <div className="px-6 pt-4 sm:px-8 space-y-4 shrink-0">
                    <div className="flex p-1 bg-stone-100 rounded-xl">
                        <button
                            onClick={() => setActiveTab("add")}
                            className={cn(
                                "flex-1 flex items-center justify-center gap-2 py-2 text-[12px] sm:text-[12px] font-black uppercase tracking-widest rounded-lg transition-all",
                                activeTab === "add" ? "bg-white text-stone-900 shadow-sm" : "text-stone-500 hover:text-stone-700"
                            )}
                        >
                            <Plus className="h-3 w-3" /> Thêm mới
                        </button>
                        <button
                            onClick={() => setActiveTab("manage")}
                            className={cn(
                                "flex-1 flex items-center justify-center gap-2 py-2 text-[12px] sm:text-[12px] font-black uppercase tracking-widest rounded-lg transition-all",
                                activeTab === "manage" ? "bg-white text-stone-900 shadow-sm" : "text-stone-500 hover:text-stone-700"
                            )}
                        >
                            <Link2 className="h-3 w-3" /> Liên kết ({relationships.length})
                        </button>
                    </div>

                    {activeTab === "add" && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div className="space-y-1.5">
                                <label className="text-[10px] font-bold text-stone-500 uppercase tracking-widest ml-1 block">Mối quan hệ</label>
                                <Select value={relType} onValueChange={(v) => setRelType(v as RelationshipType)}>
                                    <SelectTrigger className="h-10 bg-stone-50/50 rounded-xl border-stone-100 font-bold text-sm shadow-none">
                                        <SelectValue placeholder="Chọn vai trò..." />
                                    </SelectTrigger>
                                    <SelectContent className="max-h-[220px] rounded-xl border-stone-100 shadow-2xl z-[170]">
                                        {Object.entries(RELATIONSHIP_LABELS).map(([value, label]) => (
                                            <SelectItem key={value} value={value} className="rounded-lg py-2.5 font-bold">{label}</SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="space-y-1.5">
                                <label className="text-[10px] font-bold text-stone-500 uppercase tracking-widest ml-1 block">Tìm thành viên</label>
                                <div className="relative group">
                                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-stone-500 transition-colors group-focus-within:text-accent" />
                                    <Input
                                        placeholder="Tên/SĐT..."
                                        className="h-10 pl-9 rounded-xl border-stone-200 bg-stone-50/50 focus:bg-white text-[13px] transition-all shadow-none"
                                        value={searchTerm}
                                        onChange={(e) => setSearchTerm(e.target.value)}
                                    />
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                <div className="flex-1 overflow-y-auto px-6 py-4 sm:px-8 sm:py-6 custom-scrollbar min-h-0">
                    <div className="space-y-3">
                        {activeTab === "add" ? (
                            <>
                                {filteredMembers.map(m => (
                                    <div
                                        key={m.id}
                                        onClick={() => setSelectedTargetId(m.id)}
                                        className={cn(
                                            "flex items-center gap-4 p-3 rounded-2xl border transition-all cursor-pointer group hover:scale-[1.01] active:scale-[0.99]",
                                            selectedTargetId === m.id
                                                ? "bg-accent/5 border-accent shadow-md ring-1 ring-accent"
                                                : "bg-white border-stone-100 hover:border-stone-200"
                                        )}
                                    >
                                        <div className="h-10 w-10 sm:h-12 sm:w-12 rounded-xl overflow-hidden border border-stone-100 shadow-sm shrink-0">
                                            <Image src={getAvatarSrc(m.avatar, m.gender)} width={48} height={48} className="h-full w-full object-cover" alt="Avatar" />
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <p className="text-sm font-black text-stone-900 truncate leading-none mb-1">{m.fullname}</p>
                                            <p className="text-[11px] sm:text-[12px] text-stone-500 font-bold uppercase tracking-widest">
                                                Đời {m.level} · {m.gender === 'male' ? 'Nam' : 'Nữ'}
                                            </p>
                                        </div>
                                        {selectedTargetId === m.id ? (
                                            <div className="h-6 w-6 rounded-full bg-accent text-white flex items-center justify-center animate-in zoom-in-50 duration-200">
                                                <Check className="h-3.5 w-3.5" />
                                            </div>
                                        ) : (
                                            <ChevronRight className="h-4 w-4 text-stone-500 group-hover:text-accent transition-colors" />
                                        )}
                                    </div>
                                ))}
                                {filteredMembers.length === 0 && (
                                    <div className="h-32 flex flex-col items-center justify-center text-stone-500 bg-stone-50/50 rounded-3xl border border-dashed border-stone-200">
                                        <User className="h-8 w-8 mb-2 opacity-20" />
                                        <p className="text-[11px] font-bold uppercase tracking-widest">Không có dữ liệu</p>
                                    </div>
                                )}
                            </>
                        ) : (
                            <>
                                {relationships.length > 0 ? (
                                    relationships.map((rel: any) => {
                                        const isTarget = String(rel.source_member_id) === String(sourceMemberId);
                                        const icon = rel.type === "SPOUSE_OF" ? <Heart className="h-4 w-4 text-pink-500" /> : <Baby className="h-4 w-4 text-blue-500" />;
                                        const isEditing = editingRelId === rel.id;

                                        return (
                                            <div key={rel.id} className={cn(
                                                "flex flex-col gap-4 p-4 rounded-2xl border transition-all group",
                                                isEditing ? "border-accent bg-accent/5 ring-1 ring-accent" : "border-stone-100 bg-white hover:border-stone-200 shadow-sm"
                                            )}>
                                                <div className="flex items-center gap-4">
                                                    <div className="h-10 w-10 flex items-center justify-center rounded-xl bg-stone-50 text-stone-500 shrink-0 border border-stone-100">
                                                        {icon}
                                                    </div>
                                                    <div className="flex-1 min-w-0">
                                                        <p className="text-sm font-black text-stone-900">
                                                            {isTarget ? rel.target_member?.fullname : rel.source_member?.fullname}
                                                        </p>
                                                        <p className="text-[11px] sm:text-[12px] font-bold text-stone-500 uppercase tracking-widest">
                                                            {RELATIONSHIP_LABELS[rel.type] ?? rel.type}
                                                        </p>
                                                    </div>
                                                    {!isEditing ? (
                                                        <div className="flex items-center gap-1 transition-opacity">
                                                            <Button
                                                                variant="ghost"
                                                                size="icon"
                                                                onClick={(e) => {
                                                                    e.stopPropagation();
                                                                    setEditingRelId(rel.id);
                                                                    setEditRelType(rel.type);
                                                                }}
                                                                className="h-10 w-10 rounded-xl"
                                                            >
                                                                <Edit2 className="h-4 w-4 text-stone-500" />
                                                            </Button>
                                                            <Button
                                                                variant="ghost"
                                                                size="icon"
                                                                onClick={(e) => {
                                                                    e.stopPropagation();
                                                                    handleDelete(rel.id);
                                                                }}
                                                                className="h-10 w-10 rounded-xl hover:bg-red-50"
                                                            >
                                                                <Trash2 className="h-4 w-4 text-stone-500 hover:text-red-500" />
                                                            </Button>
                                                        </div>
                                                    ) : (
                                                        <Button
                                                            variant="nav"
                                                            size="sm"
                                                            onClick={() => setEditingRelId(null)}
                                                            className="h-10 px-3 rounded-xl text-[11px] font-black uppercase tracking-widest"
                                                        >
                                                            Hủy sửa
                                                        </Button>
                                                    )}
                                                </div>

                                                {isEditing && (
                                                    <div className="flex flex-col gap-3 p-3 animate-in slide-in-from-top-2 duration-200">
                                                        <Select value={editRelType} onValueChange={(v) => setEditRelType(v as RelationshipType)}>
                                                            <SelectTrigger className="h-10 bg-stone-50/50 rounded-xl font-bold">
                                                                <SelectValue />
                                                            </SelectTrigger>
                                                            <SelectContent className="rounded-xl border-stone-100 shadow-xl max-h-[200px] z-[180]">
                                                                {Object.entries(RELATIONSHIP_LABELS).map(([value, label]) => (
                                                                    <SelectItem key={value} value={value} className="rounded-lg font-bold">{label}</SelectItem>
                                                                ))}
                                                            </SelectContent>
                                                        </Select>
                                                        <Button
                                                            size="sm"
                                                            onClick={() => handleUpdateRel(rel.id)}
                                                            loading={updateRelation.isPending}
                                                            className="w-full text-[11px] font-black uppercase tracking-widest rounded-xl"
                                                        >
                                                            Cập nhật thay đổi
                                                        </Button>
                                                    </div>
                                                )}
                                            </div>
                                        );
                                    })
                                ) : (
                                    <div className="h-64 flex flex-col items-center justify-center text-stone-500 bg-stone-50/50 rounded-[2rem] border border-dashed border-stone-100">
                                        <Link2 className="h-10 w-10 mb-3 opacity-20" />
                                        <p className="text-[12px] font-black uppercase tracking-widest leading-loose">Không có liên kết quan hệ</p>
                                    </div>
                                )}
                            </>
                        )}
                    </div>
                </div>

                <footer className="px-5 py-3.5 sm:px-8 sm:py-5 border-t border-stone-100 bg-stone-50/50 shrink-0">
                    <div className="flex flex-row items-center gap-3 w-full">
                        <Button
                            variant="outline"
                            className="flex-1 h-10 sm:h-12 rounded-full font-bold text-[13px] sm:text-base border-stone-200"
                            onClick={onClose}
                        >
                            Đóng
                        </Button>

                        {activeTab === "add" && (
                            <Button
                                className="flex-1 h-10 sm:h-12 rounded-full font-bold text-[13px] sm:text-base"
                                loading={createRelation.isPending}
                                disabled={!selectedTargetId}
                                onClick={handleSubmit}
                            >
                                Xác nhận
                            </Button>
                        )}
                    </div>
                </footer>
            </div>
        </div>
    );
}
