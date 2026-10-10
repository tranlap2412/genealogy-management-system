'use client';
import { Button } from '@/components/ui/button';
import { Home, LayoutDashboard, TreeDeciduous } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';

export default function NotFound() {
    return (
        <div className="min-h-screen w-full flex items-center justify-center bg-stone-50 relative overflow-hidden">
            <div className="absolute inset-0 opacity-[0.03] pointer-events-none">
                <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-accent blur-[120px]" />
                <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-stone-900 blur-[120px]" />
            </div>

            <div className="relative z-10 w-full max-w-2xl px-6 text-center">
                <div className="relative inline-block mb-8">
                    <div className="absolute inset-0 bg-accent/10 blur-3xl rounded-full scale-150 animate-pulse" />
                    <div className="relative h-32 w-32 mx-auto flex items-center justify-center bg-white rounded-3xl border border-stone-200 shadow-2xl rotate-3 transition-transform hover:rotate-0 duration-500">
                        <TreeDeciduous className="w-16 h-16 text-stone-300 absolute -bottom-2 -right-2 rotate-12 opacity-20" />
                        <span className="text-6xl font-heading font-black text-stone-900">404</span>
                    </div>
                </div>

                <h1 className="text-4xl md:text-5xl font-heading font-black text-stone-900 mb-4 tracking-tight">
                    Lạc lối giữa cội nguồn?
                </h1>

                <p className="text-lg text-stone-500 mb-10 max-w-md mx-auto leading-relaxed">
                    Trang bạn đang tìm kiếm dường như đã bị thất lạc trong dòng chảy thời gian hoặc không còn tồn tại trên gia phả này.
                </p>

                <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                    <Button
                        asChild
                        variant="default"
                        sliding
                        className="w-full sm:w-auto rounded-full px-8 h-14 text-[13px] font-black uppercase tracking-widest shadow-xl shadow-stone-900/10"
                    >
                        <Link href="/" className="flex items-center gap-2">
                            <Home className="w-4 h-4" />
                            Về Trang chủ
                        </Link>
                    </Button>

                    <Button
                        asChild
                        variant="outline"
                        className="w-full sm:w-auto rounded-full px-8 h-14 text-[13px] font-black uppercase tracking-widest border-stone-200 hover:bg-stone-50 active:scale-95"
                    >
                        <Link href="/dashboard" className="flex items-center gap-2">
                            <LayoutDashboard className="w-4 h-4" />
                            Vào Dashboard
                        </Link>
                    </Button>
                </div>

                <div className="mt-20 pt-8 border-t border-stone-200/60 flex flex-col items-center gap-4">
                    <div className="flex items-center gap-2 opacity-40">
                        <Image src="/logo-icon.png" alt="" width={24} height={24} />
                        <span className="text-[10px] font-black uppercase tracking-[0.2em] text-stone-900">Dongtoc.com</span>
                    </div>
                </div>
            </div>

            <div className="absolute inset-6 border border-stone-200/40 pointer-events-none rounded-4xl hidden md:block" />
        </div>
    );
}
