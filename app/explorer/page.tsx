"use client";

import { VietnamExplorerMap } from "@/components/explorer/VietnamExplorerMap";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { cn } from "@/lib/utils";
import {
    ArrowUpRight,
    Award,
    ChevronRight,
    Compass,
    Fingerprint,
    Library,
    Map as MapIcon,
    Network,
    ScrollText,
    ShieldCheck,
    Star,
    Users
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

type TabId = "pedigree" | "mapping" | "verify";

export default function ExplorerPage() {
    const [activeTab, setActiveTab] = useState<TabId>("pedigree");
    const [selectedClan, setSelectedClan] = useState("nguyen");

    const clanStats: Record<string, { label: string, nodes: string, color: string }> = {
        "nguyen": { label: "Họ Nguyễn Việt Nam", nodes: "1,240 Điểm nút", color: "#623f27" },
        "le": { label: "Họ Lê Toàn quốc", nodes: "842 Điểm nút", color: "#b48530" },
        "tran": { label: "Họ Trần Đại Việt", nodes: "756 Điểm nút", color: "#1e40af" },
        "pham": { label: "Họ Phạm Việt Nam", nodes: "612 Điểm nút", color: "#15803d" }
    };

    const tabs = [
        { id: "pedigree" as TabId, label: "Thế phả Dòng họ", icon: <ScrollText className="h-4 w-4" /> },
        { id: "mapping" as TabId, label: "Địa đồ Văn hiến", icon: <MapIcon className="h-4 w-4" /> },
        { id: "verify" as TabId, label: "Bảo chứng Số", icon: <Fingerprint className="h-4 w-4" /> },
    ];

    return (
        <div className="min-h-screen flex flex-col bg-stone-50 text-stone-900 selection:bg-gold/20">
            <Navbar />

            <main className="grow pt-32 pb-20">
                <div className="container mx-auto space-y-12 sm:space-y-20 px-4 sm:px-10 lg:px-16 py-10">

                    {/* Header: Title & Quick Stats */}
                    <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-10">
                        <div className="space-y-6">
                            <h1 className="text-4xl md:text-6xl font-heading font-extrabold tracking-tight text-stone-900 leading-tight">
                                Mạng lưới <span className="text-gold italic">Gia phả</span> <br />
                                Kỹ thuật số
                            </h1>
                            <p className="text-lg text-stone-500 max-w-2xl font-medium leading-relaxed">
                                Nơi kết nối hàng nghìn dòng họ trên toàn quốc trong tiến trình số hóa di sản phả hệ vĩnh cửu.
                            </p>
                        </div>

                        <div className="flex flex-wrap gap-4">
                            <Link href="/register" className="h-12 sm:h-16 px-6 sm:px-10 flex items-center justify-center bg-accent text-white rounded-[1rem] sm:rounded-[1.5rem] font-black text-[11px] sm:text-[13px] uppercase tracking-widest shadow-xl shadow-stone-200/50 hover:bg-stone-800 transition-all active:scale-95">
                                Khởi tạo Phả đồ <ArrowUpRight className="ml-2 h-4 w-4" />
                            </Link>
                        </div>
                    </div>

                    {/* Dashboard Grid */}
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:items-stretch">

                        {/* Stats Panel (Left) */}
                        <div className="lg:col-span-4 flex flex-col gap-4 order-2 lg:order-1">
                            <StatCard
                                icon={Users}
                                label="Thành viên số hóa"
                                value="12.5k+"
                                trend="+245 hôm nay"
                                color="text-accent"
                            />
                            <StatCard
                                icon={Network}
                                label="Gia tộc Số hóa"
                                value="1,240+"
                                trend="Mạng lưới đang mở rộng"
                                color="text-gold"
                            />
                            <StatCard
                                icon={ShieldCheck}
                                label="Bảo chứng PioneTrace"
                                value="98.4%"
                                trend="Bảo vệ bởi Pione"
                                color="text-emerald-600"
                            />

                            {/* New Info Card to fill space */}
                            <div className="mt-4 p-10 rounded-[3rem] bg-white border border-stone-100 shadow-xl shadow-stone-200/10 flex flex-col justify-center flex-1 transition-all hover:border-gold/20">
                                <Library className="h-10 w-10 text-accent mb-6" />
                                <h4 className="text-2xl font-heading font-black text-stone-900 mb-2 italic">Thư viện Gia phả Số</h4>
                                <p className="text-sm text-stone-500 leading-relaxed mb-8">Nghiên cứu và đối chiếu các bản sắc phong, văn khế cổ đã được số hóa với độ chính xác cao nhất.</p>
                                <button className="w-full py-4 rounded-2xl border border-stone-200 text-[10px] font-black uppercase tracking-[0.3em] hover:bg-stone-50 transition-colors">
                                    Khám phá kho lưu trữ
                                </button>
                            </div>
                        </div>

                        <div className="lg:col-span-8 h-[600px] lg:h-[calc(100vh-250px)] lg:min-h-[650px] lg:max-h-[calc(100vh-120px)] bg-white border border-stone-200/60 rounded-[3rem] lg:rounded-[4rem] relative order-1 lg:order-2 group shadow-2xl shadow-stone-100/50">
                            <div className="absolute inset-x-0 top-8 flex flex-col items-center pointer-events-none z-20 gap-6">
                                <div className="max-w-full overflow-x-auto no-scrollbar pointer-events-auto">
                                    <div className="flex gap-1.5 p-1.5 bg-white/60 backdrop-blur-xl border border-stone-200/40 rounded-full  w-fit mx-auto whitespace-nowrap px-2.5">
                                        {[
                                            { id: "nguyen", label: "Họ Nguyễn" },
                                            { id: "le", label: "Họ Lê" },
                                            { id: "tran", label: "Họ Trần" },
                                            { id: "pham", label: "Họ Phạm" },
                                        ].map((clan) => (
                                            <button
                                                key={clan.id}
                                                onClick={() => setSelectedClan(clan.id)}
                                                className={cn(
                                                    "px-3 py-1.5 sm:px-5 sm:py-2.5 rounded-full text-[8px] sm:text-[11px] font-black uppercase tracking-wider transition-all",
                                                    selectedClan === clan.id
                                                        ? "bg-accent text-white shadow-lg scale-105"
                                                        : "text-stone-500 hover:bg-white/80 hover:text-stone-900"
                                                )}
                                            >
                                                {clan.label}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            </div>

                            <div className="absolute inset-0 rounded-[inherit] overflow-hidden">
                                <VietnamExplorerMap activeClanId={selectedClan} />

                                <div className="absolute bottom-6 right-6 sm:bottom-12 sm:right-12 flex flex-col gap-2 sm:gap-3 pointer-events-none">
                                    <div className="px-4 py-3 sm:px-6 sm:py-4 bg-accent rounded-xl sm:rounded-2xl shadow-2xl flex flex-col border border-white/5">
                                        <span className="text-[7px] sm:text-[9px] font-black text-white/40 uppercase tracking-widest mb-1">Gia tộc đại diện</span>
                                        <span className="text-sm sm:text-lg font-heading font-bold text-white leading-none">{clanStats[selectedClan].label}</span>
                                    </div>
                                    <div className="px-4 py-3 sm:px-6 sm:py-4 bg-white border border-stone-100 rounded-xl sm:rounded-2xl shadow-2xl flex flex-col">
                                        <span className="text-[7px] sm:text-[9px] font-black text-stone-400 uppercase tracking-widest mb-1">Hệ thống Điểm nút</span>
                                        <span className="text-sm sm:text-lg font-heading font-bold text-stone-900 leading-none">{clanStats[selectedClan].nodes}</span>
                                    </div>
                                </div>

                                <div className="absolute bottom-10 left-10 flex items-center gap-8 p-6 bg-white/70 backdrop-blur-xl border border-stone-200 rounded-3xl opacity-0 translate-y-4 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-700 pointer-events-none">
                                    <div className="flex gap-6">
                                        <div className="flex items-center gap-2">
                                            <div
                                                className="h-3 w-3 rounded-full transition-colors duration-500"
                                                style={{ backgroundColor: clanStats[selectedClan].color }}
                                            />
                                            <span className="text-[10px] font-bold text-stone-500 uppercase tracking-widest">Đại Gia tộc</span>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <div className="h-3 w-3 rounded-full bg-[#b3a194]" />
                                            <span className="text-[10px] font-bold text-stone-500 uppercase tracking-widest">Chi phái</span>
                                        </div>
                                    </div>
                                    <div className="h-4 w-px bg-stone-200" />
                                    <div className="flex items-center gap-2">
                                        <Compass className="h-4 w-4 text-stone-400" />
                                        <span className="text-[10px] font-black text-stone-400 uppercase tracking-widest leading-none">Công nghệ Bản đồ PioneTrace v2.5</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Lower Section: Tabs & Rankings */}
                <div className="space-y-12 container mx-auto px-4 pt-16 border-t border-stone-200">
                    {/* Tab Switcher */}
                    <div className="flex flex-col items-end sm:items-center gap-8">
                        <div className="inline-flex p-2 bg-stone-100 rounded-4xl gap-1 shadow-inner border border-stone-200/50">
                            {tabs.map((tab) => (
                                <button
                                    key={tab.id}
                                    onClick={() => setActiveTab(tab.id)}
                                    className={cn(
                                        "flex items-center gap-2 sm:gap-3 px-4 sm:px-8 py-3 sm:py-4 rounded-full text-[9px] sm:text-[11px] font-black uppercase tracking-widest sm:tracking-[0.15em] transition-all relative overflow-hidden cursor-pointer",
                                        activeTab === tab.id
                                            ? "bg-accent text-white shadow-xl shadow-stone-300"
                                            : "text-stone-500 hover:text-stone-900 hover:bg-white"
                                    )}
                                >
                                    {tab.icon}
                                    {tab.label}
                                    {activeTab === tab.id && (
                                        <span className="absolute inset-0 bg-linear-to-tr from-white/10 to-transparent pointer-none" />
                                    )}
                                </button>
                            ))}
                        </div>

                        <p className="text-stone-400 text-sm font-medium animate-fade-in text-center max-w-xl">
                            {activeTab === "pedigree" && "Hệ thống xếp hạng quy mô dòng họ dựa trên mật độ thành viên và độ bao phủ của thế phả số."}
                            {activeTab === "mapping" && "Thống kê mức độ phủ xanh dữ liệu phả hệ theo địa giới hành chính toàn quốc."}
                            {activeTab === "verify" && "Dữ liệu được lưu và mã hóa trên Pione Trace. Bạn có tùy chọn sử dụng hệ thống của Pione hoặc tích hợp Cloud cá nhân để tự quản lý; Pione sẽ hỗ trợ kỹ thuật và tích hợp phần này."}
                        </p>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
                        <div className="lg:col-span-4 space-y-8">
                            <div className="space-y-4">
                                <h3 className="text-[12px] font-black text-accent uppercase tracking-[0.4em] flex items-center gap-3 leading-none">
                                    <span className="w-8 h-px bg-accent/30"></span>
                                    Bảng phong thần
                                </h3>
                                <h4 className="text-4xl font-heading font-extrabold text-stone-900 leading-tight">
                                    Dẫn đầu <br />
                                    <span className="text-gold italic">Kỷ nguyên số</span>
                                </h4>
                                <p className="text-stone-500 font-medium">Bản danh sách đại diện cho những nỗ lực gìn giữ cốt cách truyền thống trong thế giới phẳng.</p>
                            </div>

                            <div className="p-10 rounded-[3.5rem] bg-accent text-white shadow-2xl relative overflow-hidden group">
                                <div className="relative z-10">
                                    <p className="text-[11px] font-black text-gold uppercase tracking-[0.3em] mb-4 leading-none">Vị thế gia đình bạn?</p>
                                    <p className="text-2xl font-heading font-bold mb-10 leading-snug">Đưa gia họ của bạn lên bản đồ văn hiến quốc gia ngay.</p>
                                    <Link href="/register" className="inline-flex items-center gap-2 bg-white text-accent px-6 py-3.5 sm:px-8 sm:py-4 rounded-xl sm:rounded-2xl text-[10px] sm:text-[11px] font-black uppercase tracking-[0.2em] hover:scale-105 transition-transform shadow-xl active:scale-95">
                                        Bắt đầu định danh <ChevronRight className="h-3.5 w-3.5" />
                                    </Link>
                                </div>
                                <Star className="absolute -right-6 -bottom-6 h-40 w-40 text-white/5 rotate-12" />
                            </div>
                        </div>

                        <div className="lg:col-span-8 grid grid-cols-1 md:grid-cols-2 gap-8">
                            <RankingSection
                                title="Dòng họ nổi bật"
                                icon={Star}
                                items={[
                                    { name: "Họ Nguyễn Việt Nam", val: "1.2M+ Thành viên", rank: 1, power: 100 },
                                    { name: "Họ Lê Toàn quốc", val: "840K+ Thành viên", rank: 2, power: 88 },
                                    { name: "Họ Trần Đại Việt", val: "720K+ Thành viên", rank: 3, power: 82 }
                                ]}
                            />
                            <RankingSection
                                title="Gia tộc Tiên phong"
                                icon={Award}
                                items={[
                                    { name: "Gia tộc Nguyễn Hữu (Huế)", val: "Điểm nút Di sản #001", rank: 1, power: 95 },
                                    { name: "Gia tộc Lê Cảnh (Thanh Hóa)", val: "Điểm nút Di sản #002", rank: 2, power: 92 },
                                    { name: "Gia tộc Trần Trọng (Nam Định)", val: "Điểm nút Di sản #003", rank: 3, power: 89 }
                                ]}
                            />
                        </div>
                    </div>

                    {/* New Section for Famous Clans with 3 Tabs */}
                    <div className="pt-24 space-y-12">
                        <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 border-b border-stone-100 pb-8">
                            <div className="space-y-4">
                                <h3 className="text-[12px] font-black text-gold uppercase tracking-[0.4em] flex items-center gap-3">
                                    <span className="w-8 h-px bg-gold/30"></span>
                                    Danh gia vọng tộc
                                </h3>
                                <h4 className="text-4xl font-heading font-extrabold text-stone-900">
                                    Kiến tạo <span className="text-gold italic">Di sản</span>
                                </h4>
                            </div>

                            <div className="flex p-1.5 bg-stone-100 rounded-2xl gap-1">
                                {["Đại gia tộc", "Lịch sử lâu đời", "Độ phủ xanh"].map((label, idx) => (
                                    <button
                                        key={label}
                                        className={cn(
                                            "px-6 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all",
                                            idx === 0 ? "bg-white text-stone-900 shadow-sm" : "text-stone-400 hover:text-stone-600"
                                        )}
                                    >
                                        {label}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                            {[
                                {
                                    name: "Họ Nguyễn (Cố đô Huế)",
                                    desc: "Dòng họ có lịch sử lâu đời với hệ thống phả đồ được lưu trữ từ thời nhà Nguyễn.",
                                    members: "4,200+",
                                    generations: "18",
                                    badge: "Di sản Quốc gia"
                                },
                                {
                                    name: "Họ Lê (Lam Sơn)",
                                    desc: "Gia tộc gắn liền với lịch sử khởi nghĩa Lam Sơn, có độ phủ rộng khắp khu vực Bắc Trung Bộ.",
                                    members: "3,800+",
                                    generations: "22",
                                    badge: "Lịch sử Hào hùng"
                                },
                                {
                                    name: "Họ Trần (Phủ Thiên Trường)",
                                    desc: "Dòng họ mang âm hưởng hào khí Đông A, sở hữu những bản phả hệ cổ nhất Việt Nam.",
                                    members: "3,500+",
                                    generations: "20",
                                    badge: "Bản sắc Đông A"
                                }
                            ].map((clan, idx) => (
                                <div key={idx} className="group p-8 rounded-[3rem] bg-white border border-stone-100 hover:border-gold/20 hover:shadow-2xl transition-all relative overflow-hidden flex flex-col h-full">
                                    <div className="absolute top-0 right-0 p-6 opacity-0 group-hover:opacity-100 transition-opacity">
                                        <ArrowUpRight className="h-6 w-6 text-gold" />
                                    </div>
                                    <div className="mb-6 flex items-center gap-3">
                                        <span className="px-3 py-1 rounded-full bg-gold/10 text-gold text-[9px] font-black uppercase tracking-widest whitespace-nowrap">{clan.badge}</span>
                                    </div>
                                    <h5 className="text-2xl font-heading font-black text-stone-900 mb-4 group-hover:text-gold transition-colors">{clan.name}</h5>
                                    <p className="text-sm text-stone-500 leading-relaxed mb-8 grow">{clan.desc}</p>
                                    <div className="grid grid-cols-2 gap-4 pt-6 border-t border-stone-50">
                                        <div>
                                            <p className="text-[9px] font-black text-stone-400 uppercase tracking-widest mb-1">Thành viên</p>
                                            <p className="text-lg font-heading font-bold text-stone-900">{clan.members}</p>
                                        </div>
                                        <div>
                                            <p className="text-[9px] font-black text-stone-400 uppercase tracking-widest mb-1">Thế hệ</p>
                                            <p className="text-lg font-heading font-bold text-stone-900">{clan.generations}</p>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </main>

            <Footer />
        </div>
    );
}

function StatCard({ icon: Icon, label, value, trend, color }: { icon: LucideIcon, label: string, value: string, trend: string, color: string }) {
    return (
        <div className="p-8 rounded-[2.5rem] bg-white border border-stone-200/60 shadow-xl shadow-stone-200/20 hover:shadow-2xl hover:border-accent/20 transition-all hover:translate-y-[-4px] group">
            <div className="flex items-center gap-4 mb-4">
                <div className={cn("flex h-10 w-10 items-center justify-center rounded-xl bg-stone-50", color)}>
                    <Icon className="h-5 w-5" />
                </div>
                <p className="text-[10px] font-black text-stone-400 uppercase tracking-[0.25em]">{label}</p>
            </div>
            <div className="flex items-end justify-between gap-2">
                <p className="text-4xl font-heading font-black tracking-tight text-stone-900">{value}</p>
                <div className={cn("mb-1 flex items-center gap-1 text-[10px] font-black uppercase tracking-widest", color)}>
                    {trend}
                </div>
            </div>
        </div>
    );
}

function RankingSection({ title, items, icon: Icon }: { title: string, items: { name: string, val: string, rank: number, power: number }[], icon: LucideIcon }) {
    return (
        <div className="space-y-6 animate-fade-in">
            <div className="flex items-center justify-between pb-2 border-b border-stone-100">
                <h4 className="text-[11px] font-black text-stone-400 uppercase tracking-[0.2em] flex items-center gap-2">
                    <Icon className="h-4 w-4" />
                    {title}
                </h4>
            </div>
            <div className="space-y-3">
                {items.map((item, i) => (
                    <div key={i} className="flex flex-col gap-2 p-5 rounded-[1.8rem] bg-white border border-stone-100 hover:border-gold/20 hover:shadow-xl transition-all group overflow-hidden relative cursor-pointer">
                        <div className="flex items-center justify-between relative z-10">
                            <div className="flex items-center gap-4">
                                <span className={cn(
                                    "flex h-8 w-8 items-center justify-center rounded-full text-[12px] font-black",
                                    i === 0 ? "bg-gold text-white shadow-lg shadow-gold/20" : "bg-stone-50 text-stone-400"
                                )}>{item.rank}</span>
                                <div>
                                    <p className="text-[13px] font-black text-stone-900 group-hover:text-gold transition-colors italic leading-none mb-1">{item.name}</p>
                                    <p className="text-[10px] text-stone-400 font-bold uppercase tracking-wider">{item.val}</p>
                                </div>
                            </div>
                            <Award className={cn("h-5 w-5", i === 0 ? "text-gold opacity-100" : "text-stone-100 opacity-50")} />
                        </div>
                        <div className="w-full h-1 bg-stone-50 rounded-full mt-2 overflow-hidden">
                            <div
                                className={cn("h-full rounded-full transition-all duration-1000", i === 0 ? "bg-accent shadow-[0_0_8px_rgba(180,133,48,0.5)]" : "bg-[#b3a194]")}
                                style={{ width: `${item.power}%` }}
                            />
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
