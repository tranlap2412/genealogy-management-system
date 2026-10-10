"use client";

import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { ArrowLeft, Eye, Fingerprint, Globe, Lock } from "lucide-react";
import Link from "next/link";

const POLICIES = [
    {
        icon: Fingerprint,
        title: "1. Thu thập thông tin",
        content: "Chúng tôi thu thập các thông tin liên quan đến phả hệ như: Họ tên, ngày sinh, giới tính, quan hệ gia đình và các tài liệu lịch sử đi kèm. Các thông tin này giúp xây dựng một cây phả hệ hoàn chỉnh và chính xác cho gia tộc bạn."
    },
    {
        icon: Eye,
        title: "2. Quyền riêng tư số",
        content: "Bạn có toàn quyền quyết định mức độ hiển thị của dữ liệu. Hệ thống hỗ trợ 3 mức độ: Công khai (mọi người đều thấy), Nội bộ (chỉ thành viên trong cây thấy), và Riêng tư (chỉ quản trị viên thấy)."
    },
    {
        icon: Lock,
        title: "3. Bảo mật hạ tầng",
        content: "Mọi dữ liệu nhạy cảm đều được mã hóa bằng thuật toán tiên tiến. Hạ tầng Pione Trace đảm bảo các bản ghi này không thể bị can thiệp bởi bất kỳ cuộc tấn công mạng nào từ bên ngoài."
    },
    {
        icon: Globe,
        title: "4. Lưu trữ di sản",
        content: "Dữ liệu gia phả được lưu trữ trên các Node di sản phân tán khắp Việt Nam, đảm bảo khả năng truy cập nhanh chóng và tính vĩnh cửu của hồ sơ cho hàng ngàn đời sau."
    }
];

export default function PrivacyPage() {
    return (
        <div className="min-h-screen flex flex-col bg-[#fafaf9]">
            <Navbar />
            <main className="grow pt-32 pb-20 px-6">
                <div className="max-w-4xl mx-auto space-y-12">
                    {/* Header */}
                    <div className="text-center space-y-4 animate-fade-in">
                        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-3xl bg-emerald-700/10 text-emerald-700">
                            <Lock className="h-8 w-8" />
                        </div>
                        <h1 className="text-4xl md:text-5xl font-heading font-black text-stone-900">Chính sách Bảo mật</h1>
                        <p className="text-stone-500 max-w-xl mx-auto text-[0.95rem] font-medium italic">
                            Cam kết bảo vệ dữ liệu linh thiêng và quyền riêng tư tuyệt đối cho mọi dòng tộc Việt.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {POLICIES.map((policy, idx) => (
                            <div
                                key={idx}
                                className="bg-white rounded-[2.5rem] p-8 border border-stone-200 shadow-xl shadow-stone-200/10 hover:border-emerald-500/20 transition-all hover:-translate-y-1"
                            >
                                <div className="flex flex-col gap-6">
                                    <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
                                        <policy.icon className="h-7 w-7" />
                                    </div>
                                    <div className="space-y-3">
                                        <h2 className="text-lg font-bold text-stone-900 uppercase tracking-widest">{policy.title}</h2>
                                        <p className="text-stone-600 leading-relaxed text-sm md:text-base italic">
                                            {policy.content}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>

                    <div className="bg-stone-900 rounded-[3rem] p-10 md:p-16 text-white relative overflow-hidden">
                        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/wood-pattern.png')] opacity-10"></div>
                        <div className="relative z-10 flex flex-col md:flex-row items-center gap-10">
                            <div className="flex-1 space-y-4">
                                <h3 className="text-2xl font-bold font-heading">Bảo chứng bởi Pione Trace</h3>
                                <p className="text-stone-400 text-sm md:text-base leading-relaxed">
                                    Công nghệ chuỗi khối Pione Trace cho phép chúng tôi tạo ra các "hộp đen di sản" không thể phá vỡ. Thông tin của bạn được bảo mật hơn bao giờ hết trong lịch sử phả học Việt Nam.
                                </p>
                            </div>
                            <div className="shrink-0 flex h-24 w-24 items-center justify-center rounded-full bg-accent/20 border border-accent/30">
                                <ShieldCheck className="h-12 w-12 text-accent" />
                            </div>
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

import { ShieldCheck } from "lucide-react";
