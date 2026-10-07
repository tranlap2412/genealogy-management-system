"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { getGenealogyRoleLabel } from "@/lib/mappers/role";
import { GenealogyService } from "@/lib/services/genealogy";
import { type GenealogyInvitation } from "@/lib/types/genealogy";
import { formatDate } from "@/lib/utils/index";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
    ArrowRight,
    ChevronLeft,
    KeyRound,
    Link2,
    TreeDeciduous, User,
    X
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

interface JoinTreeDialogProps {
    open: boolean;
    onClose: () => void;
}

type Step = "INPUT" | "PREVIEW";

export function JoinTreeDialog({ open, onClose }: JoinTreeDialogProps) {
    const [step, setStep] = useState<Step>("INPUT");
    const [code, setCode] = useState("");
    const [invitation, setInvitation] = useState<GenealogyInvitation | null>(null);
    const queryClient = useQueryClient();

    const previewMutation = useMutation({
        mutationFn: (code: string) => GenealogyService.getInvitationDetail(code),
        onSuccess: (data) => {
            setInvitation(data);
            setStep("PREVIEW");
        },
        onError: (err: unknown) => {
            toast.error(err instanceof Error ? err.message : "Không tìm thấy mã mời hoặc mã đã hết hạn.");
        }
    });

    const joinMutation = useMutation({
        mutationFn: (code: string) => GenealogyService.acceptInvitation(code),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["genealogy"] });
            toast.success("Tham gia gia phả thành công!");
            handleClose();
        },
        onError: (err: unknown) => {
            toast.error(err instanceof Error ? err.message : "Không thể tham gia gia phả. Vui lòng thử lại.");
        }
    });

    const handleClose = () => {
        onClose();
        setTimeout(() => {
            setStep("INPUT");
            setCode("");
            setInvitation(null);
        }, 300);
    };

    const handleNext = (e: React.FormEvent) => {
        e.preventDefault();
        if (!code.trim()) {
            toast.error("Vui lòng nhập mã mời.");
            return;
        }
        previewMutation.mutate(code.trim());
    };

    const handleJoin = () => {
        if (!code.trim()) return;
        joinMutation.mutate(code.trim());
    };

    if (!open) return null;

    return (
        <div
            className="fixed inset-0 z-200 flex items-center justify-center p-4 backdrop-blur-md bg-stone-900/40 animate-in fade-in duration-200"
            onClick={handleClose}
        >
            <div
                className="relative w-full max-w-md overflow-hidden rounded-[2.5rem] border border-stone-200 bg-white shadow-2xl animate-in zoom-in-95 duration-300"
                onClick={(e) => e.stopPropagation()}
            >
                <header className="px-8 py-6 border-b border-stone-100 flex items-center justify-between bg-stone-50/50">
                    <div className="flex items-center gap-3">
                        <div className="h-10 w-10 flex items-center justify-center bg-accent/10 rounded-2xl text-accent shadow-sm">
                            {step === "INPUT" ? <KeyRound className="h-5 w-5" /> : <TreeDeciduous className="h-5 w-5" />}
                        </div>
                        <div>
                            <h2 className="text-xl font-black text-stone-900 font-heading">
                                {step === "INPUT" ? "Tham gia Gia phả" : "Xác nhận Tham gia"}
                            </h2>
                            <p className="text-[11px] text-stone-500 mt-0.5 uppercase font-black tracking-widest italic leading-none">
                                {step === "INPUT" ? "Gắn kết cội nguồn bằng mã mời" : "Xem trước thông tin lời mời"}
                            </p>
                        </div>
                    </div>
                    <button
                        onClick={handleClose}
                        className="rounded-full bg-stone-100 p-2 text-stone-500 hover:bg-stone-200 hover:text-stone-900 transition-all active:scale-95"
                    >
                        <X className="h-4 w-4" />
                    </button>
                </header>

                <div className="p-8 space-y-6">
                    {step === "INPUT" ? (
                        <>
                            <div className="p-5 rounded-2xl bg-amber-50 border border-amber-100 flex gap-4">
                                <div className="h-10 w-10 shrink-0 bg-white rounded-xl border border-amber-200 flex items-center justify-center text-amber-500 shadow-sm">
                                    <Link2 className="h-5 w-5" />
                                </div>
                                <p className="text-[12px] text-amber-900 leading-relaxed font-semibold">
                                    Nhập mã mời bạn nhận được từ &quot;Chủ sở hữu&quot; hoặc &quot;Quản trị viên&quot; để tham gia quản lý hoặc xem gia phả.
                                </p>
                            </div>

                            <form onSubmit={handleNext} className="space-y-6">
                                <div className="space-y-3">
                                    <label className="text-[12px] font-black uppercase tracking-[0.18em] text-stone-500 ml-1">
                                        Mã mời (Invitation Code)
                                    </label>
                                    <div className="relative group">
                                        <KeyRound className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-stone-500 group-focus-within:text-accent transition-colors" />
                                        <Input
                                            placeholder="Ví dụ: GEN-XXXX-XXXX"
                                            value={code}
                                            onChange={(e) => setCode(e.target.value.toUpperCase())}
                                            className="h-12 rounded-2xl bg-stone-50/50 pl-12 border-stone-200 focus:bg-white transition-all font-mono font-black text-lg tracking-widest text-accent placeholder:text-stone-500 placeholder:font-sans placeholder:tracking-normal placeholder:text-sm shadow-none"
                                            autoFocus
                                        />
                                    </div>
                                </div>

                                <Button
                                    type="submit"
                                    loading={previewMutation.isPending}
                                    variant="default"
                                    className="w-full rounded-2xl uppercase tracking-widest font-black"
                                >
                                    Tiếp tục
                                    <ArrowRight className="h-4 w-4 ml-2" />
                                </Button>
                            </form>
                        </>
                    ) : (
                        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-300">
                            <div className="p-6 rounded-4xl bg-stone-50 border border-stone-100 space-y-5">
                                <div className="flex items-start gap-4">
                                    <div className="h-12 w-12 rounded-2xl bg-white shadow-sm border border-stone-100 flex items-center justify-center text-accent">
                                        <TreeDeciduous className="h-6 w-6" />
                                    </div>
                                    <div>
                                        <p className="text-[12px] font-black uppercase tracking-widest text-stone-500">Gia phả</p>
                                        <h3 className="text-lg font-black text-stone-900">{invitation?.tree?.name || "Gia phả ẩn danh"}</h3>
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div className="p-4 rounded-xl bg-white border border-stone-100">
                                        <p className="text-[12px] font-black uppercase tracking-widest text-stone-500 mb-1">Vai trò</p>
                                        <p className="text-[13px] font-black text-accent">{getGenealogyRoleLabel(invitation?.role)}</p>
                                    </div>
                                    <div className="p-4 rounded-xl bg-white border border-stone-100">
                                        <p className="text-[12px] font-black uppercase tracking-widest text-stone-500 mb-1">Hạn dùng</p>
                                        <p className="text-[13px] font-bold text-stone-500">{invitation?.expired_at ? formatDate(invitation.expired_at) : "N/A"}</p>
                                    </div>
                                </div>

                                {invitation?.member && (
                                    <div className="flex items-center gap-3 p-4 rounded-xl bg-amber-50 border border-amber-100">
                                        <User className="h-4 w-4 text-amber-500" />
                                        <div className="flex-1">
                                            <p className="text-[11px] font-black uppercase tracking-tight text-amber-600/60">Gắn với node</p>
                                            <p className="text-[13px] font-bold text-amber-900">{invitation.member.fullname}</p>
                                        </div>
                                    </div>
                                )}
                            </div>

                            <div className="flex flex-col gap-3">
                                <Button
                                    onClick={handleJoin}
                                    loading={joinMutation.isPending}
                                    variant="default"
                                    size="lg"
                                    className="w-full rounded-2xl uppercase tracking-widest font-black"
                                >
                                    Xác nhận & Tham gia ngay
                                </Button>
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => setStep("INPUT")}
                                    className="text-stone-500 hover:text-stone-900"
                                >
                                    <ChevronLeft className="h-4 w-4 mr-1" /> Quay lại nhập mã
                                </Button>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
