"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { type GenealogyTreeDetail } from "@/lib/types/genealogy";
import { type GenealogyRole } from "@/lib/types/master";
import { cn } from "@/lib/utils";
import { Info, Mail, ShieldCheck, UserPlus, Zap } from "lucide-react";
import { useState } from "react";

interface CollaborationInvitationFormProps {
    inviteForm: InviteFormState;
    setInviteForm: React.Dispatch<React.SetStateAction<InviteFormState>>;
    treeData: GenealogyTreeDetail | undefined;
    roleOptions: { label: string; value: string }[];
    masterLoading: boolean;
    createInvitePending: boolean;
    createMembershipPending?: boolean;
    onCreateInvitation: (mode: 'CODE' | 'DIRECT') => void;
    canInviteUser: boolean;
    canManageMembership: boolean;
    inviteDeniedReason: string;
    membershipDeniedReason: string;
}

type InviteFormState = {
    role: GenealogyRole;
    member_id: string;
    max_uses: number;
};

export function CollaborationInvitationForm({
    inviteForm,
    setInviteForm,
    treeData,
    roleOptions,
    masterLoading,
    createInvitePending,
    createMembershipPending,
    onCreateInvitation,
    canInviteUser,
    canManageMembership,
    inviteDeniedReason,
    membershipDeniedReason,
}: CollaborationInvitationFormProps) {
    const [mode, setMode] = useState<'CODE' | 'DIRECT'>('CODE');

    const filteredNodes = treeData?.nodes.filter(node =>
        mode === 'CODE' ? !node.linked_user_id : !!node.linked_user_id
    ) || [];

    return (
        <section className="sticky top-8 rounded-3xl border border-stone-100 bg-white p-6 sm:p-8 shadow-2xl shadow-accent/5 overflow-hidden">
            <div className="absolute -right-6 -top-6 h-24 w-24 bg-accent/5 rounded-full blur-2xl px-8" />

            <div className="mb-6">
                <h3 className="font-heading text-xl font-black text-stone-900 flex items-center gap-3">
                    {mode === 'CODE' ? <UserPlus className="h-6 w-6 text-accent" /> : <ShieldCheck className="h-6 w-6 text-emerald-500" />}
                    {mode === 'CODE' ? "Tạo lời mời" : "Cấp quyền quản trị"}
                </h3>
                <p className="text-[12px] text-stone-500 font-bold uppercase tracking-widest mt-1">
                    {mode === 'CODE' ? "Mời người thân vào gia phả" : "Phân quyền cho thành viên đã liên kết"}
                </p>
            </div>

            <div className="mb-6 p-1 bg-stone-50 rounded-2xl border border-stone-100 grid grid-cols-2 gap-1">
                <button
                    disabled={!canInviteUser}
                    onClick={() => { setMode('CODE'); setInviteForm((p) => ({ ...p, member_id: "", role: "MEMBER" })); }}
                    className={cn(
                        "flex items-center justify-center gap-2 py-2.5 rounded-xl text-[12px] font-black uppercase tracking-wider transition-all",
                        !canInviteUser && "opacity-50 cursor-not-allowed",
                        mode === 'CODE' ? "bg-white text-accent shadow-sm ring-1 ring-stone-200/50" : "text-stone-500 hover:text-stone-700"
                    )}
                >
                    <Mail className="h-3.5 w-3.5" /> Lời mời
                </button>
                <button
                    disabled={!canManageMembership}
                    onClick={() => { setMode('DIRECT'); setInviteForm((p) => ({ ...p, member_id: "" })); }}
                    className={cn(
                        "flex items-center justify-center gap-2 py-2.5 rounded-xl text-[12px] font-black uppercase tracking-wider transition-all",
                        !canManageMembership && "opacity-50 cursor-not-allowed",
                        mode === 'DIRECT' ? "bg-white text-emerald-600 shadow-sm ring-1 ring-stone-200/50" : "text-stone-500 hover:text-stone-700"
                    )}
                >
                    <Zap className="h-3.5 w-3.5" /> Cấp quyền
                </button>
            </div>

            <div className="space-y-6 relative">
                {mode === 'CODE' && (
                    <div className="space-y-2">
                        <Label className="text-[12px] font-black uppercase tracking-widest text-stone-500">Đối tượng quản trị</Label>
                        <div className="grid grid-cols-2 gap-2 p-1 bg-stone-50 rounded-xl border border-stone-100">
                            <button
                                onClick={() => setInviteForm((p) => ({ ...p, member_id: "" }))}
                                className={cn(
                                    "py-2 text-[11px] font-black uppercase tracking-widest rounded-lg transition-all",
                                    !inviteForm.member_id ? "bg-white text-stone-900 shadow-sm" : "text-stone-500 hover:text-stone-700"
                                )}
                            >
                                Toàn bộ gia phả
                            </button>
                            <button
                                onClick={() => {
                                    if (!inviteForm.member_id) {
                                        const firstMember = filteredNodes[0]?.id;
                                        setInviteForm((p) => ({ ...p, member_id: firstMember ? String(firstMember) : "" }));
                                    }
                                }}
                                className={cn(
                                    "py-2 text-[11px] font-black uppercase tracking-widest rounded-lg transition-all",
                                    inviteForm.member_id ? "bg-white text-stone-900 shadow-sm" : "text-stone-500 hover:text-stone-700"
                                )}
                            >
                                Theo thành viên
                            </button>
                        </div>
                    </div>
                )}

                {(mode === 'DIRECT' || inviteForm.member_id !== "") && (
                    <div className="space-y-2 animate-in slide-in-from-top-2 duration-300">
                        <Label className="text-[12px] font-black uppercase tracking-widest text-stone-500">
                            {mode === 'CODE' ? "Chọn thành viên mục tiêu" : "Chọn thành viên đã liên kết"}
                        </Label>
                        <Select
                            value={inviteForm.member_id}
                            onValueChange={(val) => setInviteForm((p) => ({ ...p, member_id: val }))}
                        >
                            <SelectTrigger className="h-12 rounded-xl bg-stone-50/50 border-stone-100 shadow-none">
                                <SelectValue placeholder="Chọn thành viên" />
                            </SelectTrigger>
                            <SelectContent className="max-h-[300px] rounded-xl border-stone-100 shadow-xl">
                                {filteredNodes.map(node => (
                                    <SelectItem key={node.id} value={String(node.id)} className="rounded-lg py-3">
                                        <div className="flex items-center gap-2">
                                            <div className={cn("h-2 w-2 rounded-full", node.gender === 'male' ? "bg-blue-400" : "bg-pink-400")} />
                                            <span className="font-bold">{node.fullname}</span>
                                            <span className="text-[11px] text-stone-500 font-bold ml-auto">Đời {node.level}</span>
                                        </div>
                                    </SelectItem>
                                ))}
                                {filteredNodes.length === 0 && (
                                    <div className="p-4 text-center text-[12px] text-stone-500 font-bold italic">
                                        {mode === 'CODE' ? "Không còn thành viên nào chưa liên kết." : "Chưa có thành viên nào được liên kết tài khoản."}
                                    </div>
                                )}
                            </SelectContent>
                        </Select>
                        <p className="text-[11px] text-stone-500 italic font-bold">
                            {mode === 'CODE'
                                ? "Chỉ hiển thị những thành viên chưa được liên kết với tài khoản nào."
                                : "Chỉ hiển thị những thành viên đã liên kết tài khoản để cấp quyền trực tiếp."}
                        </p>
                    </div>
                )}

                {mode === 'CODE' && (
                    <div className="space-y-2">
                        <Label className="text-[12px] font-black uppercase tracking-widest text-stone-500">Lượt dùng</Label>
                        <Input
                            type="number"
                            min="1"
                            max="100"
                            value={inviteForm.max_uses}
                            onChange={(e) => setInviteForm((p) => ({ ...p, max_uses: Number(e.target.value) }))}
                            className="h-12 rounded-xl bg-stone-50/50 border-stone-100 shadow-none font-mono"
                        />
                    </div>
                )}

                <div className="space-y-2">
                    <Label className="text-[12px] font-black uppercase tracking-widest text-stone-500">Vai trò</Label>
                    {masterLoading ? (
                        <Skeleton className="h-12 w-full rounded-xl" />
                    ) : (
                        <Select
                            value={inviteForm.role}
                            onValueChange={(val) => setInviteForm((p) => ({ ...p, role: val as GenealogyRole }))}
                        >
                            <SelectTrigger className="h-12 rounded-xl bg-stone-50/50 border-stone-100 shadow-none uppercase text-[12px] font-black tracking-widest">
                                <SelectValue placeholder="Vai trò" />
                            </SelectTrigger>
                            <SelectContent className="rounded-2xl border-stone-100 shadow-2xl max-h-[200px] z-160">
                                {roleOptions.map((opt) => (
                                    <SelectItem key={opt.value} value={opt.value} className="rounded-lg font-bold">
                                        {opt.label}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    )}
                </div>

                <Button
                    sliding
                    variant={mode === 'CODE' ? "accent" : "secondary"}
                    className={cn(
                        "w-full font-black uppercase tracking-[0.18em] h-12 rounded-2xl",
                        mode === 'CODE' ? "" : "bg-emerald-600 hover:bg-emerald-700 text-white"
                    )}
                    disabled={(mode === "CODE" && !canInviteUser) || (mode === "DIRECT" && !canManageMembership)}
                    title={
                        mode === "CODE" && !canInviteUser
                            ? inviteDeniedReason
                            : mode === "DIRECT" && !canManageMembership
                                ? membershipDeniedReason
                                : undefined
                    }
                    onClick={() => onCreateInvitation(mode)}
                    loading={createInvitePending || createMembershipPending}
                >
                    {mode === 'CODE' ? "Tạo lời mời ngay" : "Cấp quyền truy cập"}
                </Button>

                <div className="p-4 rounded-2xl bg-stone-50 border border-stone-100 flex gap-3">
                    <Info className="h-4 w-4 text-stone-500 shrink-0 mt-0.5" />
                    <p className="text-[12px] text-stone-500 leading-relaxed font-medium">
                        {mode === 'CODE'
                            ? "Mã lời mời sẽ có giá trị trong vòng 7 ngày. Bạn có thể thu hồi mã bất cứ lúc nào."
                            : "Việc cấp quyền sẽ có hiệu lực ngay lập tức. Quản trị viên mới sẽ nhận được thông báo qua hệ thống."}
                    </p>
                </div>
            </div>
        </section>
    );
}
