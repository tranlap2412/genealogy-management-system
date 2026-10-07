"use client";

import { useCallback, useState } from "react";

import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { useGenealogyPermissions } from "@/lib/hooks/use-genealogy-permissions";
import { useMasterStatus } from "@/lib/hooks/use-common";
import {
    useCreateInvitationMutation
} from "@/lib/hooks/use-genealogy";
import { getGenealogyRoleLabel } from "@/lib/mappers/role";
import { type GenealogyRole } from "@/lib/types/master";
import { cn } from "@/lib/utils";
import { Check, Copy, Info, Loader2, UserPlus, X } from "lucide-react";
import { toast } from "sonner";

interface MemberInvitationModalProps {
    open: boolean;
    onClose: () => void;
    memberId: number;
    memberName: string;
    treeId: number;
    userRole?: string;
}

export function MemberInvitationModal({
    open,
    onClose,
    memberId,
    memberName,
    treeId,
    userRole,
}: MemberInvitationModalProps) {
    const [role, setRole] = useState<GenealogyRole>("EDITOR");
    const [invitationResult, setInvitationResult] = useState<{ code: string; url?: string } | null>(null);
    const [copied, setCopied] = useState(false);

    const createInviteMutation = useCreateInvitationMutation();
    const { data: masterData, isLoading: masterLoading } = useMasterStatus();
    const { canInviteUser, canGrantRole, getDeniedReason } = useGenealogyPermissions(userRole);

    const roleOptions = (masterData?.genealogy_role?.options || [])
        .filter((opt) => {
            const targetRole = opt.value as GenealogyRole;
            if (targetRole === "OWNER" || targetRole === "CONTRIBUTOR") return false;
            return canGrantRole(targetRole);
        })
        .map((opt) => ({
            ...opt,
            label: getGenealogyRoleLabel(opt.value),
        }));

    const handleAction = useCallback(() => {
        if (!canInviteUser) {
            toast.error(getDeniedReason("can_invite_user"));
            return;
        }
        createInviteMutation.mutate({
            tree_id: treeId,
            member_id: memberId,
            role,
            max_uses: 1,
            expired_at: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
        }, {
            onSuccess: (data) => {
                setInvitationResult({ code: data.code, url: data.invite_url });
            }
        });
    }, [
        treeId,
        memberId,
        role,
        createInviteMutation,
        canInviteUser,
        getDeniedReason
    ]);

    const copyToClipboard = useCallback(() => {
        const text = invitationResult?.url || invitationResult?.code || "";
        navigator.clipboard.writeText(text);
        setCopied(true);
        toast.success("Đã sao chép liên kết mời!");
        setTimeout(() => setCopied(false), 2000);
    }, [invitationResult]);


    if (!open) return null;

    return (
        <div className="fixed inset-0 z-150 flex items-center justify-center p-4 bg-stone-800/40 backdrop-blur-sm animate-in fade-in duration-200" onClick={onClose}>
            <div
                className="w-full max-w-md bg-white rounded-3xl sm:rounded-[2.5rem] shadow-2xl border border-stone-200 overflow-hidden animate-in zoom-in-95 duration-200 relative"
                onClick={(e) => e.stopPropagation()}
            >
                <header className="px-5 py-4 sm:px-8 sm:py-6 border-b border-stone-100 flex items-center justify-between bg-stone-50/50">
                    <div className="flex items-center gap-3">
                        <div className="h-10 w-10 flex items-center justify-center bg-accent/10 rounded-2xl text-accent">
                            <UserPlus className="h-5 w-5" />
                        </div>
                        <div>
                            <h2 className="text-xl font-bold text-stone-900 font-heading">
                                Gắn kết định danh
                            </h2>
                            <p className="text-[12px] text-stone-500 mt-0.5 uppercase font-black tracking-widest italic">Hồ sơ: {memberName}</p>
                        </div>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        className="rounded-full bg-stone-100 p-2.5 text-stone-500 transition-all hover:bg-stone-200 hover:text-stone-900 shadow-sm"
                    >
                        <X className="h-4 w-4" />
                    </button>
                </header>

                <div className="p-5 sm:p-8">
                    {!invitationResult ? (
                        <div className="space-y-6">
                            <div className="p-4 rounded-2xl bg-amber-50 border border-amber-100 flex gap-3">
                                <Info className="h-5 w-5 text-amber-500 shrink-0 mt-0.5" />
                                <p className="text-[12px] text-amber-700 leading-relaxed font-medium">
                                    {`Tạo mã mời để người thân của bạn tự liên kết với hồ sơ "${memberName}".`}
                                </p>
                            </div>

                            <div className="space-y-4">
                                <div className="space-y-2">
                                    <Label className="text-[12px] font-black uppercase tracking-widest text-stone-500 ml-1">Vai trò cấp quyền</Label>
                                    {masterLoading ? (
                                        <Skeleton className="h-12 w-full rounded-2xl" />
                                    ) : (
                                        <Select
                                            value={role}
                                            onValueChange={(val) => setRole(val as GenealogyRole)}
                                        >
                                            <SelectTrigger className="h-12 rounded-2xl bg-stone-50/50 border-stone-200 focus:bg-white transition-all font-bold shadow-none">
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent className="rounded-2xl border-stone-100 shadow-2xl">
                                                {roleOptions.map((opt) => (
                                                    <SelectItem key={opt.value} value={opt.value} className="rounded-xl py-3 font-bold">
                                                        {opt.label}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    )}
                                </div>
                            </div>

                            <Button
                                className="h-14 w-full rounded-full font-black uppercase tracking-[0.18em] transition-all hover:scale-[1.02] active:scale-[0.98] bg-accent text-white"
                                onClick={handleAction}
                                disabled={
                                    createInviteMutation.isPending || !canInviteUser
                                }
                                title={
                                    !canInviteUser ? getDeniedReason("can_invite_user") : undefined
                                }
                            >
                                {createInviteMutation.isPending
                                    ? <Loader2 className="h-5 w-5 animate-spin" />
                                    : "Tạo mã mời"}
                            </Button>
                        </div>
                    ) : (
                        <div className="space-y-6 text-center animate-in zoom-in-95 duration-300">
                            <div className="mx-auto h-20 w-20 bg-emerald-100 rounded-4xl flex items-center justify-center text-emerald-600 mb-2">
                                <Check className="h-10 w-10" />
                            </div>
                            <div>
                                <h3 className="text-lg font-black text-stone-900">Mã mời phát hành thành công!</h3>
                                <p className="text-sm text-stone-500 mt-1">Gửi liên kết này cho người thân của bạn.</p>
                            </div>

                            <div className="p-5 rounded-3xl bg-stone-50 text-stone-900 relative overflow-hidden text-left border border-stone-100 shadow-inner">
                                <div className="relative z-10 space-y-3">
                                    <div>
                                        <p className="text-[11px] font-black uppercase tracking-widest text-stone-500 mb-1">Mã mời</p>
                                        <p className="font-mono text-xl font-black tracking-widest text-accent">{invitationResult.code}</p>
                                    </div>
                                    <div className="pt-2 border-t border-stone-200/50">
                                        <div
                                            className="bg-white p-3 rounded-xl border border-stone-200 flex items-center justify-between cursor-pointer hover:bg-stone-100 transition-colors group"
                                            onClick={copyToClipboard}
                                        >
                                            <p className="text-[13px] font-mono text-stone-500 truncate mr-4">
                                                {invitationResult.url || `${window.location.origin}/invite/${invitationResult.code}`}
                                            </p>
                                            <Copy className={cn("h-4 w-4 shrink-0 transition-colors", copied ? "text-emerald-400" : "text-stone-500 group-hover:text-accent")} />
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <Button variant="outline" className="h-14 w-full rounded-full font-black uppercase tracking-widest border-stone-200 text-stone-500" onClick={onClose}>
                                Hoàn tất
                            </Button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
