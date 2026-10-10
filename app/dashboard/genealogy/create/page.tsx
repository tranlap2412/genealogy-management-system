"use client";

import { PionePattern } from "@/components/common/PionePattern";

import AppLayout from "@/components/layout/AppLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useCreateTreeMutation } from "@/lib/hooks/use-genealogy";
import { zodResolver } from "@hookform/resolvers/zod";
import { ChevronLeft, Info, Loader2, Sparkles, TreeDeciduous } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import * as z from "zod";

const createTreeSchema = z.object({
  name: z.string().min(2, "Tên gia tộc phải có ít nhất 2 ký tự").max(100, "Tên quá dài"),
  description: z.string().max(500, "Mô tả không quá 500 ký tự").optional(),
  agreed: z.boolean().refine((value) => value, {
    message: "Bạn phải đồng ý với điều khoản để tiếp tục",
  }),
});

type CreateTreeForm = z.infer<typeof createTreeSchema>;

export default function CreateGenealogyPage() {
  const router = useRouter();
  const createMutation = useCreateTreeMutation();
  const [isTermsModalOpen, setIsTermsModalOpen] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<CreateTreeForm>({
    resolver: zodResolver(createTreeSchema),
    defaultValues: {
      name: "",
      description: "",
      agreed: false,
    },
  });

  const onSubmit = async (data: CreateTreeForm) => {
    createMutation.mutate({
      name: data.name,
      description: data.description || "",
    }, {
      onSuccess: (newTree) => {
        toast.success("Khởi tạo gia phả thành công!");
        router.push(`/dashboard/genealogy/${newTree.id}`);
      },
      onError: (error) => {
        toast.error(error instanceof Error ? error.message : "Tạo gia phả thất bại.");
      }
    });
  };

  return (
    <AppLayout>
      <div className="mx-auto max-w-xl space-y-8 pb-20">
        <div className="flex items-center gap-4">
          <Button asChild variant="ghost" size="icon" className="h-10 w-10 rounded-full border border-stone-200 bg-white shadow-sm">
            <Link href="/dashboard/genealogy">
              <ChevronLeft className="h-5 w-5" />
            </Link>
          </Button>
          <span className="text-sm font-bold uppercase tracking-widest text-stone-500">Trở lại danh sách</span>
        </div>

        <section className="relative overflow-hidden rounded-[2.5rem] border border-stone-200 bg-stone-50/40 p-8 md:p-12 shadow-2xl shadow-stone-200/40">
          {/* Decorative Pattern Background */}
          <PionePattern opacity={0.03} size="30%" />

          <div className="absolute -right-20 -top-20 opacity-[0.03]">
            <TreeDeciduous className="h-80 w-80 text-accent rotate-12" />
          </div>

          <header className="relative space-y-4 text-center">
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl bg-accent/5 text-accent shadow-inner">
              <Sparkles className="h-10 w-10" />
            </div>
            <div className="space-y-2">
              <h1 className="font-heading text-3xl font-black text-stone-900 md:text-4xl">Khởi tạo Gia phả</h1>
              <p className="mx-auto max-w-lg text-stone-500">
                Hãy bắt đầu hành trình tìm kiếm và lưu trữ lịch sử của gia tộc bạn. Mọi thông tin sẽ được bảo mật và gìn giữ qua các thế hệ.
              </p>
            </div>
          </header>

          <form onSubmit={handleSubmit(onSubmit)} className="relative mt-12 space-y-8">
            <div className="space-y-3">
              <Label htmlFor="name" className="text-sm font-bold uppercase tracking-wider text-stone-500">
                Tên Gia phả / Dòng tộc <span className="text-red-500">*</span>
              </Label>
              <Input
                id="name"
                {...register("name")}
                placeholder="Ví dụ: Gia tộc họ Nguyễn (Chi nhánh Long An)"
                className="h-14 rounded-2xl border-stone-200 bg-stone-50/50 px-6 text-lg font-medium shadow-none transition-all focus:bg-white focus:ring-accent/20"
              />
              {errors.name && <p className="text-[13px] font-semibold text-red-500">{errors.name.message}</p>}
            </div>

            <div className="space-y-3">
              <Label htmlFor="description" className="text-sm font-bold uppercase tracking-wider text-stone-500">
                Mô tả sơ lược
              </Label>
              <Textarea
                id="description"
                {...register("description")}
                placeholder="Hãy ghi chú ngắn gọn về nguồn gốc hoặc đặc trưng của dòng họ này..."
                className="min-h-[140px] rounded-2xl border-stone-200 bg-stone-50/50 px-6 py-4 text-base shadow-none transition-all focus:bg-white focus:ring-accent/20"
              />
              {errors.description && <p className="text-[13px] font-semibold text-red-500">{errors.description.message}</p>}
            </div>

            <div className="rounded-2xl border border-accent/10 bg-accent/5 p-4 text-sm text-accent">
              <div className="flex gap-3">
                <Info className="mt-0.5 h-5 w-5 shrink-0 opacity-70" />
                <p>
                  <strong>Mẹo:</strong> Sau khi tạo, bạn có thể thêm các thành viên, thiết lập quan hệ và đính kèm các cột mốc tiểu sử lịch sử.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 px-2">
              <div className="flex items-center h-6">
                <input
                  id="agreed"
                  type="checkbox"
                  {...register("agreed")}
                  className="h-5 w-5 rounded border-stone-300 text-accent focus:ring-accent accent-accent cursor-pointer"
                />
              </div>
              <div className="text-sm">
                <label htmlFor="agreed" className="font-medium text-stone-600 cursor-pointer">
                  Tôi đồng ý với <button type="button" onClick={() => setIsTermsModalOpen(true)} className="text-accent font-bold underline underline-offset-2 hover:text-accent-dark transition-colors">Điều khoản & Điều kiện</button> và cho phép hệ thống thu thập dữ liệu di sản phục vụ việc lưu trữ phả hệ.
                </label>
                {errors.agreed && <p className="mt-1 text-[12px] font-bold text-red-500">{errors.agreed.message}</p>}
              </div>
            </div>

            <Button
              sliding
              type="submit"
              disabled={createMutation.isPending}
              className="h-14 w-full bg-accent rounded-2xl text-white text-lg font-bold"
            >
              {createMutation.isPending ? (
                <>
                  <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                  Đang tạo...
                </>
              ) : (
                "Bắt đầu ngay"
              )}
            </Button>
          </form>
        </section>
      </div>

      {/* Terms Modal */}
      {isTermsModalOpen && (
        <div className="fixed inset-0 z-110 flex items-center justify-center p-4 backdrop-blur-xl bg-stone-900/60 animate-in fade-in duration-300" onClick={() => setIsTermsModalOpen(false)}>
          <div className="relative w-full max-w-2xl max-h-[85vh] overflow-hidden rounded-[3rem] border border-stone-200 bg-white shadow-2xl flex flex-col animate-in zoom-in-95 duration-500" onClick={(e) => e.stopPropagation()}>
            <div className="p-8 md:p-12 overflow-y-auto custom-scrollbar">
              <h2 className="text-3xl font-heading font-black text-stone-900 mb-6">Chính sách Di sản số</h2>
              <div className="prose prose-stone space-y-6 text-stone-600 text-[15px] leading-relaxed">
                <section className="space-y-2">
                  <h3 className="font-black text-stone-900 uppercase tracking-widest text-sm">1. Thu thập dữ liệu</h3>
                  <p>Hệ thống sẽ thu thập thông tin phả hệ bao gồm Họ tên, Năm sinh, Mối quan hệ gia đình và các tài liệu liên quan để phục vụ mục đích duy nhất là dựng lại cây phả hệ dòng tộc.</p>
                </section>
                <section className="space-y-2">
                  <h3 className="font-black text-stone-900 uppercase tracking-widest text-sm">2. Bảo mật di sản</h3>
                  <p>Mọi thông tin nhạy cảm được mã hóa và chỉ có những người được cấp quyền Digital ID mới có thể truy cập. Hạ tầng chuỗi khối của Pione Trace đảm bảo các bản ghi này là bất biến.</p>
                </section>
                <section className="space-y-2">
                  <h3 className="font-black text-stone-900 uppercase tracking-widest text-sm">3. Quyền của dòng tộc</h3>
                  <p>Dòng tộc có toàn quyền sở hữu dữ liệu của mình. Bạn có thể yêu cầu xuất dữ liệu hoặc thiết lập các quyền riêng tư nghiêm ngặt cho từng chi nhánh phả hệ.</p>
                </section>
                <div className="bg-accent/5 p-6 rounded-3xl border border-accent/10 italic text-stone-500 text-sm">
                  Việc bạn nhấn chọn &quot;Bắt đầu ngay&quot; đồng nghĩa với việc bạn xác nhận mình là người đại diện hợp pháp để khởi tạo bản ghi cho dòng họ này trên mạng lưới di sản.
                </div>
              </div>
            </div>
            <div className="p-8 border-t border-stone-100 bg-stone-50/50 flex justify-end gap-4">
              <Button onClick={() => setIsTermsModalOpen(false)} className="rounded-full px-8 bg-accent font-bold">Tôi đã hiểu</Button>
            </div>
          </div>
        </div>
      )}
    </AppLayout>
  );
}
