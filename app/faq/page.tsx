"use client";

import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { cn } from "@/lib/utils";
import { ArrowLeft, HelpCircle, Minus, Plus, Search } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

const FAQS = [
    {
        q: "Làm thế nào để bắt đầu tạo gia phả?",
        a: "Bạn chỉ cần đăng ký một tài khoản duy nhất (Digital ID), sau đó chọn 'Tạo Gia Phả Mới' và bắt đầu nhập thông tin các thành viên từ đời cao nhất hiện có. Hệ thống sẽ tự động liên kết và gợi ý các nhánh phả đồ."
    },
    {
        q: "Pione Trace giúp ích gì cho việc lưu trữ gia phả?",
        a: "Pione Trace cung cấp hạ tầng chuỗi khối giúp các bản ghi phả học của bạn trở thành bất biến. Một khi đã được xác thực, dữ liệu sẽ được neo vĩnh viễn trên blockchain, không thể bị xóa bỏ hay sửa đổi trái phép bởi bất kỳ tổ chức hay cá nhân nào."
    },
    {
        q: "Tôi có mất phí khi sử dụng dịch vụ không?",
        a: "Việc tạo lập và quản lý gia phả cơ bản là hoàn toàn MIỄN PHÍ. Chúng tôi cũng hỗ trợ miễn phí phí gas cho các giao dịch xác thực di sản trên mạng lưới dành cho các gia đình mới."
    },
    {
        q: "Dữ liệu gia phả của tôi có được bảo mật không?",
        a: "Hoàn toàn bảo mật. Bạn có quyền thiết lập chế độ hiển thị (Public/Private) cho từng nhánh trong phả đồ. Chỉ những người được bạn cấp quyền truy cập bằng Digital ID mới có thể xem thông tin chi tiết."
    },
    {
        q: "Tôi có thể xuất dữ liệu phả ra định dạng khác không?",
        a: "Có, hệ thống hỗ trợ xuất dữ liệu ra file PDF (theo mẫu gia phả truyền thống) hoặc định dạng GEDCOM để bạn có thể lưu trữ cá nhân hoặc đưa vào các phần mềm phả hệ khác."
    }
];

export default function FAQPage() {
    const [activeIndex, setActiveIndex] = useState<number | null>(0);

    return (
        <div className="min-h-screen flex flex-col bg-[#fafaf9]">
            <Navbar />
            <main className="grow pt-32 pb-20 px-6">
                <div className="max-w-4xl mx-auto space-y-12">
                    {/* Header */}
                    <div className="text-center space-y-4 animate-fade-in">
                        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-3xl bg-blue-600/10 text-blue-600">
                            <HelpCircle className="h-8 w-8" />
                        </div>
                        <h1 className="text-4xl md:text-5xl font-heading font-black text-stone-900">Hỏi đáp (FAQ)</h1>
                        <p className="text-stone-500 max-w-xl mx-auto text-[0.95rem] font-medium italic">
                            Giải đáp mọi thắc mắc về cách thức vận hành của mạng lưới di sản dòng tộc số.
                        </p>
                    </div>

                    {/* Search Bar - Visual only */}
                    <div className="relative max-w-2xl mx-auto group">
                        <Search className="absolute left-6 top-1/2 -translate-y-1/2 h-5 w-5 text-stone-300 group-focus-within:text-accent transition-colors" />
                        <input
                            type="text"
                            placeholder="Tìm kiếm câu hỏi..."
                            className="w-full h-16 pl-16 pr-8 rounded-full border border-stone-200 bg-white shadow-xl shadow-stone-200/20 focus:outline-none focus:ring-4 focus:ring-accent/10 focus:border-accent transition-all text-lg font-medium"
                        />
                    </div>

                    <div className="space-y-4">
                        {FAQS.map((faq, i) => (
                            <div
                                key={i}
                                className={cn(
                                    "bg-white rounded-[2rem] border transition-all duration-500 overflow-hidden",
                                    activeIndex === i ? "border-accent shadow-xl shadow-accent/5 ring-1 ring-accent/10" : "border-stone-100 hover:border-stone-300"
                                )}
                            >
                                <button
                                    onClick={() => setActiveIndex(activeIndex === i ? null : i)}
                                    className="w-full px-8 py-6 flex items-center justify-between text-left group"
                                >
                                    <span className={cn(
                                        "text-lg font-bold transition-colors",
                                        activeIndex === i ? "text-stone-900" : "text-stone-600 group-hover:text-stone-900"
                                    )}>
                                        {faq.q}
                                    </span>
                                    <div className={cn(
                                        "h-8 w-8 rounded-full flex items-center justify-center transition-all",
                                        activeIndex === i ? "bg-accent text-white rotate-90" : "bg-stone-50 text-stone-400 group-hover:bg-stone-200"
                                    )}>
                                        {activeIndex === i ? <Minus className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
                                    </div>
                                </button>

                                <div className={cn(
                                    "px-8 transition-all duration-500 ease-in-out",
                                    activeIndex === i ? "max-h-96 pb-8 opacity-100" : "max-h-0 pb-0 opacity-0"
                                )}>
                                    <div className="h-px w-full bg-stone-100 mb-6" />
                                    <p className="text-stone-500 leading-relaxed text-[15px] md:text-base font-medium italic pl-4 border-l-2 border-accent">
                                        {faq.a}
                                    </p>
                                </div>
                            </div>
                        ))}
                    </div>

                    <div className="text-center pt-8">
                        <Link href="/" className="inline-flex items-center gap-2 text-sm font-bold text-stone-400 hover:text-accent transition-colors">
                            <ArrowLeft className="h-4 w-4" /> Quay lại Trang Chủ
                        </Link>
                    </div>
                </div>
            </main>
            <Footer />
        </div>
    );
}
