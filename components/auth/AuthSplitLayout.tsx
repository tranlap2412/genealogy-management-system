import { ArrowLeft } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import React from "react";

interface AuthSplitLayoutProps {
    children: React.ReactNode;
    subtitle?: string;
    showBackButton?: boolean;
}

export function AuthSplitLayout({ children, subtitle, showBackButton = true }: AuthSplitLayoutProps) {
    return (
        <main className="min-h-screen flex w-full bg-stone-50">
            <div className="hidden lg:flex relative w-1/2 overflow-hidden border-r border-stone-200">
                <Image src="/auth-bg.png" alt="Antique Library" fill priority className="object-cover scale-105" />
                <div className="absolute inset-0 bg-stone-900/30"></div>
                <div className="absolute inset-x-0 bottom-0 p-12 bg-linear-to-t from-stone-950/90 via-stone-900/40 to-transparent">
                    {showBackButton && (
                        <Link
                            href="/"
                            className="inline-flex items-center gap-3 mb-6 bg-white/10 backdrop-blur-md px-4 py-2 rounded-full border border-white/20 hover:bg-white/20 transition-all"
                        >
                            <ArrowLeft className="w-4 h-4 text-white" />
                            <span className="text-[13px] font-bold text-white uppercase tracking-widest">Trở về</span>
                        </Link>
                    )}
                    <div className="mb-4 flex flex-col items-start">
                        <Image src="/logo-row.png" alt="Dòng Tộc Việt Nam" width={140} height={140} className="object-contain" />
                    </div>
                    <p className="text-stone-300 text-lg leading-relaxed max-w-md">
                        {subtitle || "Di sản của tổ tiên, lưu truyền mãi mãi. Bảo tồn câu chuyện thực của dòng họ qua công nghệ hiện đại."}
                    </p>
                </div>
            </div>

            <div className="w-full lg:w-1/2 flex items-center justify-center p-6 sm:p-12">
                <div className="w-full max-w-md animate-fade-in relative">
                    {showBackButton && (
                        <div className="lg:hidden absolute -top-16 left-0">
                            <Link href="/" className="flex items-center gap-2 p-2 text-stone-500 hover:text-stone-900 transition-colors">
                                <ArrowLeft className="w-4 h-4" />
                                <span className="text-sm font-bold">Trang chủ</span>
                            </Link>
                        </div>
                    )}
                    {children}
                    <div className="mt-12 text-center opacity-70">
                        <div className="flex items-center justify-center gap-2 text-[12px] uppercase font-bold tracking-widest text-stone-500">
                            <Image src="/logo-icon.png" alt="" width={16} height={16} className="object-contain grayscale" /> Tôn vinh Di sản
                        </div>
                    </div>
                </div>
            </div>
        </main>
    );
}
