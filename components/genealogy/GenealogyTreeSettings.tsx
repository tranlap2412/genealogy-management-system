"use client";

import { useCallback, useState } from "react";

import { ConfirmModal } from "@/components/common/ConfirmModal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useDeleteTreeMutation, useUpdateTreeMutation } from "@/lib/hooks/use-genealogy";
import { useGenealogyPermissions } from "@/lib/hooks/use-genealogy-permissions";
import { type GenealogyTreeDetail } from "@/lib/types/genealogy";
import {
    AlertCircle,
    Info,
    Loader2,
    Save,
    Settings,
    Trash2
} from "lucide-react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

interface GenealogyTreeSettingsProps {
    treeId: string;
    treeData: GenealogyTreeDetail | null;
}

export function GenealogyTreeSettings({ treeId, treeData }: GenealogyTreeSettingsProps) {
    const { canUpdateTree, canDeleteTree } = useGenealogyPermissions(treeData?.tree?.user_role ?? null);
    const router = useRouter();
    const [formData, setFormData] = useState({
        name: treeData?.tree?.name || "",
        description: treeData?.tree?.description || "",
    });

    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

    /** Đồng bộ form khi `treeData` từ server đổi — cập nhật trong render, tránh setState trong effect (cascade render). */
    const [prevTreeData, setPrevTreeData] = useState(treeData);
    if (treeData !== prevTreeData) {
        setPrevTreeData(treeData);
        if (treeData?.tree) {
            setFormData({
                name: treeData.tree.name,
                description: treeData.tree.description || "",
            });
        }
    }

    const updateTreeMutation = useUpdateTreeMutation();
    const deleteMutation = useDeleteTreeMutation();

    const handleUpdate = useCallback(() => {
        updateTreeMutation.mutate({
            id: treeId,
            payload: formData
        });
    }, [updateTreeMutation, treeId, formData]);

    const handleDelete = useCallback(() => {
        deleteMutation.mutate(treeId, {
            onSuccess: () => {
                toast.success("Đã xóa gia phả thành công.");
                router.push("/dashboard/genealogy");
            }
        });
    }, [deleteMutation, treeId, router]);


    return (
        <div className="space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-20 max-w-4xl mx-auto">
            <section className="bg-white rounded-3xl border border-stone-200 shadow-xl shadow-stone-200/40 overflow-hidden">
                <div className="p-8 sm:p-10 border-b border-stone-100 bg-stone-50/50">
                    <div className="flex items-center gap-4">
                        <div className="h-12 w-12 rounded-2xl bg-accent text-white flex items-center justify-center">
                            <Settings className="h-6 w-6" />
                        </div>
                        <div>
                            <h3 className="text-xl font-black text-stone-900 font-heading">Thông tin gia phả</h3>
                            <p className="text-[12px] text-stone-500 uppercase font-black tracking-widest mt-1">
                                {canUpdateTree ? "Cập nhật các thông tin định danh cơ bản" : "Chỉ xem — bạn không có quyền chỉnh sửa cấu hình gia phả"}
                            </p>
                        </div>
                    </div>
                </div>

                <div className="p-8 sm:p-10 space-y-8">
                    <div className="grid gap-8">
                        <div className="space-y-3">
                            <Label className="text-[12px] font-black uppercase tracking-[0.15em] text-stone-500 ml-1">Tên gọi chính thức</Label>
                            {canUpdateTree ? (
                                <Input
                                    value={formData.name}
                                    onChange={e => setFormData(p => ({ ...p, name: e.target.value }))}
                                    className="h-14 rounded-xl bg-white border-stone-200 px-6 text-base font-bold text-stone-800 focus:ring-accent/10 focus:border-accent"
                                    placeholder="VD: Nguyễn Tộc Hà Nội"
                                />
                            ) : (
                                <p className="min-h-14 rounded-xl border border-stone-100 bg-stone-50/80 px-6 py-4 text-base font-bold text-stone-800">
                                    {formData.name || "—"}
                                </p>
                            )}
                            <p className="text-[12px] text-stone-500 italic ml-1 flex items-center gap-1.5">
                                <Info className="h-3 w-3" /> Tên này sẽ hiển thị trên trang chủ và tất cả các phả đồ.
                            </p>
                        </div>

                        <div className="space-y-3">
                            <Label className="text-[12px] font-black uppercase tracking-[0.15em] text-stone-500 ml-1">Mô tả & Lịch sử</Label>
                            {canUpdateTree ? (
                                <Textarea
                                    value={formData.description}
                                    onChange={e => setFormData(p => ({ ...p, description: e.target.value }))}
                                    className="min-h-[180px] rounded-2xl bg-white border-stone-200 px-6 py-4 text-sm font-medium text-stone-500 leading-relaxed focus:ring-accent/10 focus:border-accent"
                                    placeholder="Ghi chú về nguồn gốc, truyền thống gia đình..."
                                />
                            ) : (
                                <div className="min-h-[180px] rounded-2xl border border-stone-100 bg-stone-50/80 px-6 py-4 text-sm font-medium text-stone-600 leading-relaxed whitespace-pre-wrap">
                                    {formData.description?.trim() ? formData.description : "Chưa có mô tả."}
                                </div>
                            )}
                        </div>
                    </div>

                    {canUpdateTree && (
                        <div className="pt-6 border-t border-stone-100 flex items-center justify-end">
                            <Button
                                className="h-13 px-8 rounded-2xl"
                                onClick={handleUpdate}
                                disabled={updateTreeMutation.isPending}
                            >
                                {updateTreeMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin mr-3" /> : <Save className="h-4 w-4 mr-3" />}
                                Lưu thay đổi
                            </Button>
                        </div>
                    )}
                </div>
            </section>

            {canDeleteTree && (
                <div className="rounded-[2rem] border border-red-100 bg-red-50/30 p-6 flex flex-col sm:flex-row items-center justify-between gap-6 shadow-sm shadow-red-100/50">
                    <div className="flex gap-4">
                        <div className="h-10 w-10 shrink-0 rounded-xl bg-red-100 flex items-center justify-center text-red-600">
                            <AlertCircle className="h-5 w-5" />
                        </div>
                        <div className="space-y-1">
                            <p className="text-sm font-black text-red-900">Xóa vĩnh viễn gia phả</p>
                            <p className="text-[12px] text-red-600/70 font-medium leading-relaxed">
                                Mọi dữ liệu về thành viên, phả đồ và bản ghi neo trên Pione Trace sẽ bị hủy bỏ vĩnh viễn.
                            </p>
                        </div>
                    </div>
                    <Button
                        variant="outline"
                        type="button"
                        onClick={() => setIsDeleteModalOpen(true)}
                        className="h-10 px-6 rounded-xl border-red-200 text-red-600 font-bold uppercase text-[11px] tracking-widest hover:bg-red-600 hover:text-white transition-all bg-white shrink-0"
                    >
                        <Trash2 className="h-3.5 w-3.5 mr-2" /> Xóa dữ liệu
                    </Button>
                </div>
            )}

            <ConfirmModal
                open={isDeleteModalOpen}
                onClose={() => setIsDeleteModalOpen(false)}
                onConfirm={handleDelete}
                loading={deleteMutation.isPending}
                title="Xóa gia phả"
                message={`Bạn có chắc chắn muốn xóa gia phả "${treeData?.tree.name}"? Mọi dữ liệu liên quan sẽ bị loại bỏ vĩnh viễn và không thể khôi phục.`}
                confirmText="Xác nhận xóa"
                variant="danger"
            />
        </div>
    );
}
