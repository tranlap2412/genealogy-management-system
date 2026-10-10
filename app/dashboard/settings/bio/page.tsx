"use client";

import { ConfirmModal } from "@/components/common/ConfirmModal";
import { Loader } from "@/components/common/Loader";
import { BioFormModal } from "@/components/genealogy/BioFormModal";
import { BioTimeline } from "@/components/genealogy/BioTimeline";
import AppLayout from "@/components/layout/AppLayout";
import { Button } from "@/components/ui/button";
import { BioService } from "@/lib/services/bio";
import { getApiErrorMessage } from "@/lib/services/error-handler";
import { type BioItem, type CreateBioPayload } from "@/lib/types/bio";
import { History, Plus } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";

export default function BioSettingsPage() {
  const [items, setItems] = useState<BioItem[]>([]);
  const [fetching, setFetching] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<BioItem | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteModal, setDeleteModal] = useState<{ open: boolean; bioId: number | null }>({
    open: false,
    bioId: null
  });

  const fetchBios = useCallback(async () => {
    setFetching(true);
    try {
      const res = await BioService.list();
      setItems(res.rows);
    } catch (err) {
      toast.error(getApiErrorMessage(err, "Không thể tải danh sách tiểu sử."));
    } finally {
      setFetching(false);
    }
  }, []);

  useEffect(() => {
    fetchBios();
  }, [fetchBios]);

  const handleOpenCreate = () => {
    setEditingItem(null);
    setModalOpen(true);
  };

  const handleOpenEdit = (item: BioItem) => {
    setEditingItem(item);
    setModalOpen(true);
  };

  const handleSubmit = async (values: CreateBioPayload) => {
    setSubmitting(true);
    try {
      if (editingItem) {
        const res = await BioService.update(editingItem.id, values);
        toast.success(res.message);
      } else {
        const res = await BioService.create(values);
        toast.success(res.message);
      }
      setModalOpen(false);
      fetchBios();
    } catch (err) {
      toast.error(getApiErrorMessage(err, "Lưu tiểu sử thất bại."));
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteModal.bioId) return;
    setDeleting(true);
    try {
      const res = await BioService.delete(deleteModal.bioId);
      toast.success(res.message);
      setDeleteModal({ open: false, bioId: null });
      fetchBios();
    } catch (err) {
      toast.error(getApiErrorMessage(err, "Xóa tiểu sử thất bại."));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <AppLayout>
      <div className="mx-auto max-w-4xl space-y-6">
        <Link
          href="/dashboard/settings"
          className="inline-flex items-center text-sm font-semibold text-stone-500 transition-colors hover:text-stone-900"
        >
          ← Quay lại cài đặt
        </Link>

        <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 text-center sm:text-left items-center sm:items-start">
          <div className="space-y-1">
            <p className="mb-2 flex items-center justify-center sm:justify-start gap-2 text-[13px] font-semibold tracking-wide text-accent">
              <span className="h-px w-6 bg-accent/30 hidden sm:block" />
              Cá nhân hóa
            </p>
            <h1 className="font-heading text-3xl font-extrabold text-stone-900 md:text-4xl">Tiểu sử cá nhân</h1>
            <p className="mt-2 text-sm text-stone-500 max-w-[280px] sm:max-w-none mx-auto sm:mx-0">Kể lại câu chuyện của bạn qua những mốc thời gian đáng nhớ.</p>
          </div>
          <Button onClick={handleOpenCreate} className="rounded-full shadow-lg hover:shadow-xl transition-all w-full sm:w-auto px-8">
            <Plus className="h-4 w-4" /> Thêm dấu mốc mới
          </Button>
        </header>

        <div className="mt-8 md:mt-12 overflow-hidden rounded-[2rem] md:rounded-[3rem] border border-stone-200 bg-stone-50/30 p-5 md:p-12 shadow-inner min-h-[400px]">
          {fetching ? (
            <div className="py-20 flex items-center justify-center">
              <Loader message="Đang tải mốc lịch sử..." />
            </div>
          ) : (
            <>
              <div className="flex items-center justify-center sm:justify-start gap-2 mb-8 md:mb-12 text-stone-500">
                <History className="w-5 h-5" />
                <span className="text-[12px] font-bold uppercase tracking-[0.3em]">Hành trình cuộc đời</span>
              </div>

              <BioTimeline
                items={items}
                onEdit={handleOpenEdit}
                onDelete={(id) => setDeleteModal({ open: true, bioId: id })}
              />
            </>
          )}
        </div>

        {/* Form Modal */}
        <BioFormModal
          open={modalOpen}
          initialData={editingItem}
          loading={submitting}
          onClose={() => setModalOpen(false)}
          onSubmit={handleSubmit}
        />

        {/* Delete Confirmation */}
        <ConfirmModal
          open={deleteModal.open}
          onClose={() => setDeleteModal({ open: false, bioId: null })}
          onConfirm={handleDelete}
          loading={deleting}
          title="Xóa dấu mốc tiểu sử"
          message="Bạn có chắc chắn muốn xóa dấu mốc tiểu sử này không? Hành động này sẽ loại bỏ thông tin vĩnh viễn khỏi dòng thời gian của bạn."
          confirmText="Xóa vĩnh viễn"
        />
      </div>
    </AppLayout>
  );
}
