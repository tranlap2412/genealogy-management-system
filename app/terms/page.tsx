"use client";

import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { ArrowLeft, Database, Scale, ScrollText, ShieldCheck } from "lucide-react";
import Link from "next/link";

const SECTIONS = [
    {
        icon: Scale,
        title: "1. Chấp thuận điều khoản",
        content: "Khi truy cập và sử dụng dịch vụ tại dongtoc.com, bạn đồng ý tuân thủ các điều khoản và điều kiện được nêu tại đây. Nếu bạn không đồng ý với bất kỳ phần nào của các điều khoản này, vui lòng không sử dụng dịch vụ của chúng tôi."
    },
    {
        icon: ScrollText,
        title: "2. Quyền sở hữu trí tuệ",
        content: "Tất cả nội dung, hình ảnh, mã nguồn và dữ liệu trên hệ thống dongtoc.com đều thuộc sở hữu của chúng tôi hoặc các đối tác được cấp phép. Việc sao chép, phân phối hoặc sử dụng trái phép các tài nguyên này là vi phạm pháp luật."
    },
    {
        icon: ShieldCheck,
        title: "3. Trách nhiệm người dùng",
        content: "Bạn chịu trách nhiệm về tính xác thực của thông tin phả hệ mà bạn cung cấp. Tuyệt đối không đăng tải các nội dung vi phạm thuần phong mỹ tục, xuyên tạc lịch sử hoặc xâm phạm quyền riêng tư của cá nhân khác."
    },
    {
        icon: Database,
        title: "4. Bảo chứng Pione Trace",
        content: "Dữ liệu sau khi được xác thực và neo trên hạ tầng số Pione Trace sẽ trở thành bản ghi bất biến. Chúng tôi cam kết duy trì tính toàn vẹn của dữ liệu này vĩnh viễn và không thể đảo ngược."
    }
];

export default function TermsPage() {
    return (
        <div className="min-h-screen flex flex-col bg-[#fafaf9]">
            <Navbar />
            <main className="grow pt-32 pb-20 px-6">
                <div className="max-w-4xl mx-auto space-y-12">
                    {/* Header */}
                    <div className="text-center space-y-4 animate-fade-in">
                        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-3xl bg-accent/10 text-accent">
                            <Scale className="h-8 w-8" />
                        </div>
                        <h1 className="text-4xl md:text-5xl font-heading font-black text-stone-900">Điều khoản Dịch vụ</h1>
                        <p className="text-stone-500 max-w-xl mx-auto text-[0.95rem] font-medium italic">
                            Vui lòng đọc kỹ các quy định về việc sử dụng nền tảng lưu giữ di sản số Dòng Tộc Việt Nam.
                        </p>
                    </div>

                    <div className="relative">
                        {/* Decorative Background for the long list */}
                        <div className="absolute inset-x-0 -top-20 -bottom-20 bg-accent/5 rounded-[4rem] -z-10 blur-3xl opacity-30"></div>

                        <div className="space-y-6">
                            {SECTIONS.map((section, idx) => (
                                <div
                                    key={idx}
                                    className="bg-white rounded-[2.5rem] p-8 md:p-12 border border-stone-200 shadow-xl shadow-stone-200/20 hover:border-accent/30 transition-all group group"
                                    style={{ animationDelay: `${idx * 0.1}s` }}
                                >
                                    <div className="flex flex-col md:flex-row gap-6">
                                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-stone-50 text-stone-400 group-hover:bg-accent group-hover:text-white transition-all">
                                            <section.icon className="h-6 w-6" />
                                        </div>
                                        <div className="space-y-4">
                                            <h2 className="text-xl font-bold text-stone-900 uppercase tracking-widest">{section.title}</h2>
                                            <p className="text-stone-600 leading-relaxed text-base md:text-lg">
                                                {section.content}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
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
