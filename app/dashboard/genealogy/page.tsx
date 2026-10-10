"use client";

import { PionePattern } from "@/components/common/PionePattern";

import { ConfirmModal } from "@/components/common/ConfirmModal";
import { Loader } from "@/components/common/Loader";
import { JoinTreeDialog } from "@/components/genealogy/JoinTreeDialog";
import AppLayout from "@/components/layout/AppLayout";
import { Button } from "@/components/ui/button";
import {
  useDeleteTreeMutation, useGenealogyList
} from "@/lib/hooks/use-genealogy";
import { getGenealogyRolePillCompact } from "@/lib/mappers/role";
import type { GenealogyTree, GenealogyTreeListItem } from "@/lib/types/genealogy";
import { cn, formatDate } from "@/lib/utils/index";
import { ExternalLink, KeyRound, Plus, Trash2, TreeDeciduous } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

export default function GenealogyListPage() {
  const { data, isLoading } = useGenealogyList({ page: 1, limit: 12 });
  const trees = data?.rows ?? [];

  const deleteMutation = useDeleteTreeMutation();

  const [deleteModal, setDeleteModal] = useState<{ open: boolean; tree: GenealogyTree | null }>({
    open: false,
    tree: null
  });

  const [joinModalOpen, setJoinModalOpen] = useState(false);

  const handleDelete = async () => {
    if (!deleteModal.tree) return;
    deleteMutation.mutate(deleteModal.tree.id, {
      onSuccess: () => {
        setDeleteModal({ open: false, tree: null });
      }
    });
  };

  return (
    <AppLayout>
      <div className="mx-auto max-w-7xl space-y-6 sm:space-y-12">
        <section className="relative overflow-hidden rounded-4xl sm:rounded-3xl bg-stone-50 p-6 md:p-10 text-stone-900 shadow-lg border border-stone-200/50">
          <PionePattern opacity={0.03} size="25%" position="right center" />
          <div className="absolute top-0 right-0 w-64 h-64 bg-accent/5 rounded-full blur-[100px] pointer-events-none" />

          <div className="relative z-10 flex flex-col items-center md:items-start md:flex-row justify-between gap-2 md:gap-6">
            <div className="text-center md:text-left flex-1">
              <div className="inline-flex items-center gap-2 bg-accent/5 px-3 py-1 rounded-full border border-accent/10 mb-6">
                <span className="w-1.5 h-1.5 rounded-full bg-accent animate-pulse" />
                <span className="text-[10px] md:text-[11px] font-black uppercase tracking-widest text-accent">Hệ thống quản lý</span>
              </div>

              <h1 className="font-heading text-2xl md:text-3xl lg:text-4xl font-black mb-4 tracking-tight text-stone-900 leading-tight">
                Hệ thống Gia phả
              </h1>

              <p className="text-stone-500 text-sm md:text-base italic max-w-xl leading-relaxed font-semibold">
                &quot;Khám phá và gìn giữ cội nguồn của dòng tộc. Quản lý hồ sơ phả hệ của chính bạn một cách an toàn và chuyên nghiệp.&quot;
              </p>

              <div className="mt-8 flex items-center justify-center md:justify-start gap-4 sm:gap-6">
                <div className="flex flex-col items-center sm:items-start">
                  <span className="text-[10px] font-black uppercase tracking-[0.18em] text-stone-400 mb-0.5">Sở hữu</span>
                  <span className="text-lg font-heading font-black text-accent">{isLoading ? "..." : (data?.count ?? 0)} Gia phả</span>
                </div>
                <div className="w-px h-8 bg-stone-200" />
                <div className="flex flex-col items-center sm:items-start">
                  <span className="text-[10px] font-black uppercase tracking-[0.18em] text-stone-400 mb-0.5">Trạng thái</span>
                  <div className="flex items-center gap-1.5 px-2.5 py-1 bg-emerald-50 rounded-full border border-emerald-100">
                    <div className="h-1.5 w-1.5 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)] animate-pulse" />
                    <span className="text-[10px] font-black uppercase tracking-widest text-emerald-600">Trực tuyến</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex flex-row items-center gap-2 sm:gap-3 w-full md:w-auto mt-6 md:mt-0">
              <Button
                variant="outline"
                size="lg"
                onClick={() => setJoinModalOpen(true)}
                className="flex-1 md:w-auto h-12 sm:h-16 px-3 sm:px-8 rounded-2xl active:scale-95 group border-stone-200 bg-white/50 backdrop-blur-sm"
              >
                <KeyRound className="h-4 w-4 text-stone-500 group-hover:text-accent transition-colors mr-1 sm:mr-3" />
                <span className="text-[11px] sm:text-sm font-black uppercase tracking-widest text-stone-500 whitespace-nowrap">Tham gia</span>
              </Button>

              <Button sliding variant="default" size="lg" className="flex-1 md:w-auto h-12 sm:h-16 px-3 sm:px-8 rounded-2xl">
                <Link href="/dashboard/genealogy/create" className="flex items-center justify-center gap-1 sm:gap-3">
                  <Plus className="h-4 w-4 sm:h-5 sm:w-5" />
                  <span className="text-[11px] sm:text-sm font-black uppercase tracking-widest whitespace-nowrap">Tạo mới</span>
                </Link>
              </Button>
            </div>
          </div>
        </section>

        <section className="relative pt-4">
          {isLoading ? (
            <div className="py-20 flex items-center justify-center">
              <Loader message="Đang tải danh sách..." />
            </div>
          ) : trees.length > 0 ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {trees.map((item: GenealogyTreeListItem) => {
                const row = item as GenealogyTree & { tree?: GenealogyTree; role?: string };
                const tree = row.tree ?? row;
                const userRole = row.role ?? row.user_role;

                return (
                  <Link
                    key={tree.id}
                    href={`/dashboard/genealogy/${tree.id}`}
                    className="group relative overflow-hidden rounded-3xl border border-stone-200 bg-stone-50/40 p-5 transition-all duration-300 hover:shadow-xl hover:shadow-stone-200/50 hover:bg-white hover:-translate-y-1"
                  >
                    <div className="absolute top-0 left-0 w-1.5 h-0 bg-accent transition-all duration-300 group-hover:h-full z-10" />

                    <PionePattern opacity={0.05} size="45%" />

                    <div className="flex items-start justify-between relative z-10">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent text-white shadow-sm transition-transform group-hover:scale-110">
                        <TreeDeciduous className="h-5 w-5" />
                      </div>
                      {userRole && (
                        <span className={cn(
                          "rounded-full px-2 py-0.5 text-[10px] font-black uppercase tracking-wider",
                          getGenealogyRolePillCompact(userRole).className
                        )}>
                          {getGenealogyRolePillCompact(userRole).label}
                        </span>
                      )}
                    </div>

                    <div className="mt-3 relative z-10">
                      <h3 className="font-heading text-xl font-black text-stone-900 group-hover:text-accent transition-colors line-clamp-1 mb-2">{tree.name}</h3>
                      <p className="mt-1 text-[0.95rem] font-semibold text-stone-500 line-clamp-2 leading-snug mb-2">
                        {tree.description || "Gia phả của dòng họ " + tree.name}
                      </p>
                    </div>

                    <div className="flex items-center justify-between border-t border-stone-200 pt-3 mt-3 relative z-10">
                      <div className="flex flex-col">
                        <span className="flex items-center gap-1 text-[11px] font-bold uppercase tracking-widest text-stone-500">
                          {formatDate(tree.created_at)}
                        </span>
                      </div>
                      <div className="flex gap-1.5 items-center">
                        {userRole === "OWNER" && (
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 rounded-full text-stone-500 hover:text-red-600 hover:bg-red-50 transition-colors"
                            onClick={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
                              setDeleteModal({ open: true, tree });
                            }}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        )}
                        <span className="text-accent font-bold text-[12px] flex items-center gap-1 group-hover:translate-x-1 transition-transform">
                          Chi tiết <ExternalLink className="h-3 w-3" />
                        </span>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center rounded-[2.5rem] border-2 border-dashed border-stone-200 bg-stone-50/50 py-20 text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white text-stone-500 shadow-sm">
                <TreeDeciduous className="h-8 w-8" />
              </div>
              <h2 className="mt-5 font-heading text-xl font-bold text-stone-900">Chưa có gia phả nào</h2>
              <p className="mt-2 max-w-sm text-sm text-stone-500">
                Hãy bắt đầu gìn giữ lịch sử của dòng tộc bằng cách tạo một cây gia phả đầu tiên.
              </p>
              <Button asChild className="mt-6 rounded-full px-8 shadow-lg">
                <Link href="/dashboard/genealogy/create">Tạo ngay</Link>
              </Button>
            </div>
          )}
        </section>
      </div>

      <JoinTreeDialog
        open={joinModalOpen}
        onClose={() => setJoinModalOpen(false)}
      />

      <ConfirmModal
        open={deleteModal.open}
        onClose={() => setDeleteModal({ open: false, tree: null })}
        onConfirm={handleDelete}
        loading={deleteMutation.isPending}
        title="Xóa gia phả"
        message={`Bạn có chắc chắn muốn xóa gia phả "${deleteModal.tree?.name}"? Mọi dữ liệu liên quan sẽ bị loại bỏ vĩnh viễn và không thể khôi phục.`}
        confirmText="Xóa vĩnh viễn"
      />
    </AppLayout>
  );
}
