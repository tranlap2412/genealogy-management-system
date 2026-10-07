"use client";

import { useCallback, useMemo, useState } from "react";

import { type GenealogyTreeDetail } from "@/lib/types/genealogy";
import { cn, formatDate } from "@/lib/utils";
import {
    Activity,
    CheckCircle2,
    Globe2,
    History,
    MapPin,
    ShieldCheck,
    Users, Users2
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { useGenealogyPermissions } from "@/lib/hooks/use-genealogy-permissions";
import { useSyncBlockchainMutation } from "@/lib/hooks/use-genealogy";
import { Loader2, RefreshCw } from "lucide-react";

interface GenealogyOverviewProps {
    data: GenealogyTreeDetail | null;
    isLoading: boolean;
    onSync?: () => void;
}

export function GenealogyOverview({ data, isLoading, onSync }: GenealogyOverviewProps) {
    const syncMutation = useSyncBlockchainMutation();
    const [isDescriptionExpanded, setIsDescriptionExpanded] = useState(false);
    const { canPublishSnapshot, getDeniedReason } = useGenealogyPermissions(data?.tree?.user_role);

    const handleSync = useCallback(() => {
        syncMutation.mutate(Number(data?.tree.id), {
            onSuccess: () => {
                onSync?.();
            }
        });
    }, [syncMutation, data?.tree.id, onSync]);


    const stats = useMemo(() => {
        if (!data) return null;
        const toNumber = (value: unknown): number | null => {
            if (typeof value === "number" && Number.isFinite(value)) return value;
            if (typeof value === "string") {
                const parsed = Number(value);
                if (Number.isFinite(parsed)) return parsed;
            }
            return null;
        };

        // 1. Try to use pre-calculated backend statistics
        const beStats = data.statistical || data.tree?.statistical;
        if (beStats && typeof beStats === 'object') {
            const total = toNumber((beStats as Record<string, unknown>).total) ?? toNumber((beStats as Record<string, unknown>).total_count) ?? data.nodes.length;
            const male = toNumber((beStats as Record<string, unknown>).male) ?? toNumber((beStats as Record<string, unknown>).male_count) ?? data.nodes.filter(n => n.gender === 'male').length;
            const female = toNumber((beStats as Record<string, unknown>).female) ?? toNumber((beStats as Record<string, unknown>).female_count) ?? data.nodes.filter(n => n.gender === 'female').length;
            const alive = toNumber((beStats as Record<string, unknown>).alive) ?? toNumber((beStats as Record<string, unknown>).alive_count) ?? data.nodes.filter(n => !n.date_of_death).length;
            const deceased = toNumber((beStats as Record<string, unknown>).deceased) ?? toNumber((beStats as Record<string, unknown>).deceased_count) ?? data.nodes.filter(n => !!n.date_of_death).length;
            const maxLevel = toNumber((beStats as Record<string, unknown>).maxLevel) ?? toNumber((beStats as Record<string, unknown>).max_level) ?? Math.max(...data.nodes.map(n => n.level || 1), 1);
            return {
                total,
                male,
                female,
                alive,
                deceased,
                maxLevel
            };
        }

        // 2. Fallback to manual calculation
        const nodes = data.nodes;
        const male = nodes.filter(n => n.gender === 'male').length;
        const female = nodes.filter(n => n.gender === 'female').length;
        const alive = nodes.filter(n => !n.date_of_death).length;
        const maxLevel = nodes.length > 0 ? Math.max(...nodes.map(n => n.level || 1), 1) : 1;

        return {
            total: nodes.length,
            male,
            female,
            alive,
            deceased: nodes.length - alive,
            maxLevel
        };
    }, [data]);

    if (isLoading) return (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 animate-pulse">
            {[1, 2, 3, 4].map(i => <div key={i} className="h-24 sm:h-32 bg-stone-100 rounded-2xl sm:rounded-3xl" />)}
        </div>
    );
    if (!data) return null;

    const statCards = [
        { label: "Tổng số thành viên", value: stats?.total, unit: "người", icon: Users, color: "from-amber-500 to-orange-600" },
        { label: "Số đời (Thế hệ)", value: stats?.maxLevel, unit: "đời", icon: Activity, color: "from-emerald-500 to-teal-600" },
        { label: "Thành viên tại thế", value: stats?.alive, unit: "người", icon: Users2, color: "from-blue-500 to-indigo-600" },
        { label: "Đã tạ thế", value: stats?.deceased, unit: "người", icon: History, color: "from-stone-400 to-stone-600" },
    ];

    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
                {statCards.map((card, i) => (
                    <div key={i} className="group relative bg-white p-4 sm:p-6 rounded-2xl sm:rounded-3xl border border-stone-200 shadow-xl shadow-stone-200/40 hover:shadow-2xl hover:shadow-stone-200 transition-all duration-300 overflow-hidden">
                        <div className={cn("absolute top-0 right-0 h-20 w-20 sm:h-24 sm:w-24 opacity-[0.03] group-hover:opacity-[0.08] transition-opacity translate-x-4 -translate-y-4 rounded-full bg-stone-900")} />
                        <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-5">
                            <div className={cn("h-10 w-10 sm:h-16 sm:w-16 rounded-xl sm:rounded-2xl flex items-center justify-center shrink-0 shadow-lg text-white bg-linear-to-br", card.color)}>
                                <card.icon className="h-5 w-5 sm:h-7 sm:w-7" />
                            </div>
                            <div>
                                <p className="text-[10px] sm:text-[12px] font-black uppercase tracking-[0.1em] sm:tracking-[0.15em] text-stone-400 sm:text-stone-500 mb-0.5 sm:mb-1">{card.label}</p>
                                <div className="flex items-baseline gap-1">
                                    <p className="text-xl sm:text-3xl font-black text-stone-900 font-heading tracking-tight">{card.value}</p>
                                    <span className="text-[10px] sm:text-[12px] font-bold text-stone-400 sm:text-stone-500">{card.unit}</span>
                                </div>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 space-y-8">
                    <section className="bg-white p-6 sm:p-12 rounded-3xl sm:rounded-[3rem] border border-stone-200 shadow-2xl shadow-stone-200/40 relative overflow-hidden">
                        <div className="absolute top-0 right-0 p-4 sm:p-8">
                            <div className="flex items-center gap-2 px-3 sm:px-4 py-1.5 sm:py-2 bg-emerald-50 rounded-full border border-emerald-100">
                                <ShieldCheck className="h-4 w-4 text-emerald-600" />
                                <span className="text-[10px] sm:text-[12px] font-black uppercase text-emerald-700 tracking-widest">Đã xác minh</span>
                            </div>
                        </div>

                        <div className="flex items-center gap-4 mb-8 sm:mb-10 mt-6 lg:mt-0">
                            <div className="h-12 w-12 sm:h-14 sm:w-14 rounded-xl sm:rounded-2xl bg-amber-50 flex items-center justify-center text-amber-600 shadow-inner">
                                <Globe2 className="h-6 w-6 sm:h-7 sm:w-7" />
                            </div>
                            <div>
                                <h3 className="font-heading text-xl sm:text-2xl font-black text-stone-900 leading-none">Cơ sở dữ liệu Gia tộc</h3>
                                <p className="text-[12px] sm:text-[13px] text-stone-500 mt-1 sm:mt-2 font-medium italic">Thông tin định danh và nguồn gốc dòng họ</p>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 sm:gap-10">
                            <div className="space-y-6 sm:space-y-8">
                                <div>
                                    <label className="text-[10px] sm:text-[11px] font-black uppercase tracking-[0.15em] text-stone-500 mb-1 sm:mb-2 block">Tên gia tộc</label>
                                    <p className="text-lg sm:text-xl font-bold text-stone-800 font-heading">{data.tree.name}</p>
                                </div>
                                <div>
                                    <label className="text-[10px] sm:text-[11px] font-black uppercase tracking-[0.15em] text-stone-500 mb-1 sm:mb-2 block">Dư luận / Mô tả</label>
                                    <div className="relative">
                                        <p className={cn(
                                            "text-[13px] sm:text-sm text-stone-500 leading-relaxed font-medium transition-all duration-300",
                                            !isDescriptionExpanded && "line-clamp-3"
                                        )}>
                                            {data.tree.description || "Gia tộc này hiện chưa có mô tả chính thức về lịch sử và nguồn gốc."}
                                        </p>
                                        {data.tree.description && data.tree.description.length > 200 && (
                                            <button
                                                onClick={() => setIsDescriptionExpanded(!isDescriptionExpanded)}
                                                className="mt-2 text-[12px] font-black uppercase tracking-wider text-accent hover:text-accent-dark transition-colors flex items-center gap-1"
                                            >
                                                {isDescriptionExpanded ? "Thu gọn" : "Xem thêm"}
                                            </button>
                                        )}
                                    </div>
                                </div>
                            </div>

                            <div className="bg-stone-50/50 p-8 rounded-3xl border border-stone-100 flex flex-col justify-between">
                                <div className="space-y-6">
                                    <div className="flex items-center justify-between border-b border-stone-200/50 pb-4">
                                        <span className="text-[12px] font-black uppercase tracking-widest text-stone-500">Mã định danh</span>
                                        <span className="text-sm font-mono font-black text-accent">{data.tree.code}</span>
                                    </div>
                                    <div className="flex items-center justify-between border-b border-stone-200/50 pb-4">
                                        <span className="text-[12px] font-black uppercase tracking-widest text-stone-500">Ngày khởi tạo</span>
                                        <span className="text-sm font-bold text-stone-700">{formatDate(data.tree.created_at)}</span>
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <span className="text-[12px] font-black uppercase tracking-widest text-stone-500">Trạng thái</span>
                                        <span className="flex items-center gap-1.5 text-emerald-600 text-[12px] font-black uppercase">
                                            <CheckCircle2 className="h-3.5 w-3.5" /> Hoạt động
                                        </span>
                                    </div>
                                </div>
                                <div className="mt-8">
                                    <div className="flex items-center gap-4 text-stone-500">
                                        <div className="h-10 w-10 rounded-full border border-stone-200 flex items-center justify-center">
                                            <MapPin className="h-4 w-4" />
                                        </div>
                                        <p className="text-[12px] font-bold italic truncate">Bản đồ di cư đang được cập nhật...</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </section>
                </div>

                <div className="space-y-8">
                    <section className="bg-stone-900 p-6 sm:p-10 rounded-3xl sm:rounded-[3rem] text-white shadow-3xl relative overflow-hidden group min-h-[400px] flex flex-col justify-between">
                        <div className="absolute top-0 right-0 h-64 w-64 bg-accent/20 rounded-full blur-[100px] -translate-y-1/2 translate-x-1/2 group-hover:bg-accent/30 transition-all duration-1000" />

                        <div className="relative z-10">
                            <div className="h-12 w-12 rounded-2xl bg-white/10 flex items-center justify-center mb-8">
                                <ShieldCheck className="h-6 w-6 text-accent" />
                            </div>
                            <h4 className="font-heading text-2xl font-black mb-4 leading-tight">PioneTrace Secured Protection</h4>
                            <p className="text-sm text-stone-500 leading-relaxed font-medium">
                                Dữ liệu dòng họ được băm (hashing) và neo giữ trên hạ tầng PioneTrace Blockchain, đảm bảo tính toàn vẹn và di sản không thể bị sai lệch.
                            </p>
                        </div>

                        <div className="relative z-10 space-y-4 pt-10">
                            <div className="p-5 rounded-[1.25rem] bg-white/5 border border-white/10 backdrop-blur-sm group/item hover:bg-white/10 transition-all">
                                <p className="text-[11px] font-black uppercase tracking-[0.15em] text-stone-500 mb-3">Lần cuối đồng bộ</p>
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-3">
                                        <div className={cn("h-2 w-2 rounded-full animate-pulse shadow-[0_0_8px_rgba(16,185,129,0.8)]", syncMutation.isPending ? "bg-amber-500" : "bg-emerald-500")} />
                                        <span className="text-[13px] font-bold font-mono tracking-wider">{formatDate(data.tree.updated_at)}</span>
                                    </div>
                                    <span className="text-[12px] font-black text-stone-500">v1.0.4</span>
                                </div>
                            </div>
                            <Button
                                onClick={handleSync}
                                disabled={syncMutation.isPending || !canPublishSnapshot}
                                title={!canPublishSnapshot ? getDeniedReason("can_publish_snapshot") : "Đồng bộ PioneTrace"}
                                className="w-full h-12 rounded-xl bg-accent text-white font-black uppercase tracking-widest text-[12px] hover:scale-[1.02] active:scale-95 transition-all"
                            >
                                {syncMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <RefreshCw className="h-4 w-4 mr-2" />}
                                Đồng bộ PioneTrace (Sync)
                            </Button>
                            <p className="text-[12px] text-stone-500 italic text-center px-4 font-medium">
                                PioneTrace Contract: 0x623f...27df
                            </p>
                        </div>
                    </section>
                </div>
            </div>
        </div>
    );
}
