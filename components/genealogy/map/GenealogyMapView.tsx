"use client";

import {
    Drawer,
    DrawerContent,
    DrawerHeader,
    DrawerTitle
} from "@/components/ui/drawer";
import { API_TO_MAP_ID, MAP_TO_API_ID, NEW_34_PROVINCES, PROVINCE_63_TO_34_MAP } from "@/lib/constants/map-mapping";
import { useIsMobile } from "@/lib/hooks/use-mobile";
import { GenealogyMember, GenealogyTreeDetail } from "@/lib/types/genealogy";
import { cn, getAvatarSrc } from "@/lib/utils";
import { ChevronRight, Globe2, MapPin, Users, X } from "lucide-react";
import Image from "next/image";
import { useMemo, useState } from "react";
import { ProvinceData, VietnamMap34 as VietnamMap } from "@/components/shared/vietnam-map-34";



interface GenealogyMapViewProps {
    data?: GenealogyTreeDetail;
    isLoading?: boolean;
    onSelectMember?: (id: number) => void;
}

export function GenealogyMapView({ data, isLoading, onSelectMember }: GenealogyMapViewProps) {
    const [addressType, setAddressType] = useState<'hometown' | 'current' | 'grave'>('hometown');
    const [focusedProvinceId, setFocusedProvinceId] = useState<string | null>(null);

    // Smart re-mapping helper
    const getTargetApiId = (inputPid: string | number | null | undefined) => {
        if (!inputPid) return null;
        const pidStr = String(inputPid);
        const pidNum = parseInt(pidStr);

        // If it's already within the dense 1-34 range, assume it's the new standard ID
        // (Decision 19/2025/QĐ-TTg already applied in backend)
        if (pidNum >= 1 && pidNum <= 34) return pidStr;

        // Otherwise, look up in the 63 -> 34 mapping table
        return PROVINCE_63_TO_34_MAP[pidStr] || pidStr;
    }

    // Distribution keyed by API ID
    const apiDistribution = useMemo(() => {
        if (!data?.nodes) return {};
        const counts: Record<string, number> = {};

        data.nodes.forEach((node) => {
            const pid = (addressType === 'hometown') ? node.hometown_address?.province_id :
                (addressType === 'current') ? node.current_address?.province_id :
                    node.grave_address?.province_id;

            const targetId = getTargetApiId(pid);
            if (targetId) {
                counts[targetId] = (counts[targetId] || 0) + 1;
            }
        });
        return counts;
    }, [data, addressType]);

    // Active provinces for side list (API order/names)
    const activeProvinces = useMemo(() => {
        return NEW_34_PROVINCES
            .map(p => ({
                id: String(p.code),
                name: p.name,
                count: apiDistribution[String(p.code)] || 0
            }))
            .filter(p => p.count > 0)
            .sort((a, b) => b.count - a.count);
    }, [apiDistribution]);

    // Format for VietnamMap (IDs mapped to JSON Map IDs)
    const mapDistribution: ProvinceData[] = useMemo(() => {
        return Object.entries(apiDistribution).map(([apiId, count]) => ({
            id: API_TO_MAP_ID[apiId] || apiId,
            name: NEW_34_PROVINCES.find(p => String(p.code) === apiId)?.name || apiId,
            count
        }));
    }, [apiDistribution]);

    const totalWithLocation = Object.values(apiDistribution).reduce((acc, curr) => acc + curr, 0);

    const focusedProvince = useMemo(() => {
        if (!focusedProvinceId) return null;
        const p = NEW_34_PROVINCES.find(p => String(p.code) === focusedProvinceId);
        return p ? { id: String(p.code), name: p.name, count: apiDistribution[String(p.code)] || 0 } : null;
    }, [focusedProvinceId, apiDistribution]);

    const membersInProvince = useMemo<GenealogyMember[]>(() => {
        if (!focusedProvinceId || !data?.nodes) return [];
        return data.nodes.filter((node) => {
            const addr = addressType === 'hometown' ? node.hometown_address :
                addressType === 'current' ? node.current_address :
                    node.grave_address;
            const targetId = getTargetApiId(addr?.province_id);
            return targetId === focusedProvinceId;
        });
    }, [focusedProvinceId, data, addressType]);

    const isMobile = useIsMobile();

    if (isLoading) {
        return (
            <div className="flex h-[calc(100vh-140px)] w-full items-center justify-center">
                <div className="flex flex-col items-center gap-4">
                    <div className="h-10 w-10 animate-spin rounded-full border-4 border-accent/20 border-t-accent" />
                    <span className="text-xs font-black uppercase tracking-[0.2em] text-gold">Đang tải...</span>
                </div>
            </div>
        );
    }

    const provinceDetailsContent = (
        <div className="flex-1 overflow-y-auto px-2 py-2 flex flex-col">
            <div className="space-y-1">
                {!focusedProvince ? (
                    activeProvinces.length > 0 ? (
                        activeProvinces.map((reg, idx) => (
                            <button
                                key={reg.id}
                                onClick={() => setFocusedProvinceId(reg.id)}
                                className="group w-full rounded-[1.25rem] border border-transparent p-2 transition-all hover:bg-stone-50 flex items-center justify-between"
                            >
                                <div className="flex items-center gap-3">
                                    <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-stone-100 text-stone-400 font-black text-[10px] transition-all group-hover:bg-accent group-hover:text-white">
                                        {String(idx + 1).padStart(2, '0')}
                                    </div>
                                    <div className="text-left">
                                        <p className="font-bold text-sm text-stone-800 group-hover:text-gold">{reg.name}</p>
                                        <p className="text-[10px] font-black uppercase tracking-widest text-stone-400">{reg.count} hồ sơ</p>
                                    </div>
                                </div>
                                <ChevronRight className="h-4 w-4 text-stone-300 opacity-0 group-hover:opacity-100 transition-all group-hover:translate-x-1 group-hover:text-gold" />
                            </button>
                        ))
                    ) : (
                        <div className="p-8 text-center bg-stone-50/50 rounded-2xl mx-2 my-2 border border-stone-100 border-dashed">
                            <p className="text-xs font-bold text-stone-400">Không có bản ghi nào</p>
                        </div>
                    )
                ) : (
                    <div className="space-y-2">
                        {membersInProvince.length > 0 ? (
                            membersInProvince.map((m) => {
                                const addrNode = addressType === 'hometown' ? m.hometown_address :
                                    addressType === 'current' ? m.current_address :
                                        m.grave_address;
                                return (
                                    <div
                                        key={m.id}
                                        onClick={() => onSelectMember?.(m.id)}
                                        className="group flex items-center gap-3 p-2 rounded-[1.25rem] hover:bg-stone-50 transition-all cursor-pointer"
                                    >
                                        <div className="h-10 w-10 overflow-hidden rounded-xl border border-stone-100 shadow-sm relative">
                                            <Image src={getAvatarSrc(m.avatar, m.gender)} alt={m.fullname} fill className="object-cover transition-transform duration-500 group-hover:scale-110" />
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <p className="font-bold text-sm text-stone-900 group-hover:text-gold truncate">{m.fullname}</p>
                                            <div className="flex items-center gap-1 mt-0.5">
                                                <MapPin className="h-3 w-3 text-stone-400 shrink-0" />
                                                <p className="text-[10px] font-medium text-stone-500 truncate">
                                                    {[addrNode?.street, addrNode?.communes?.name].filter(Boolean).join(', ') || 'Đang cập nhật'}
                                                </p>
                                            </div>
                                        </div>
                                        <div className="h-7 px-3 flex items-center justify-center rounded-xl bg-stone-100 text-gold text-[9px] font-black uppercase tracking-widest opacity-0 group-hover:opacity-100 transition-all border border-stone-200">
                                            Xem
                                        </div>
                                    </div>
                                );
                            })
                        ) : (
                            <div className="p-8 text-center bg-stone-50/50 rounded-2xl mx-2 my-2 border border-stone-100 border-dashed">
                                <p className="text-xs font-bold text-stone-400">Không có thành viên nào</p>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );

    return (
        <div className="relative h-[calc(100vh-220px)] sm:h-[calc(100vh-280px)] w-full overflow-hidden rounded-3xl sm:rounded-4xl border border-stone-200/60 bg-[#fafaf9] shadow-inner group/map">
            {/* Minimal Map Background */}
            <div className="absolute inset-0 bg-[#fafaf9]" />

            {/* Premium Map Core */}
            <div className="absolute inset-0">
                <VietnamMap
                    data={mapDistribution}
                    activeProvinceId={focusedProvinceId ? API_TO_MAP_ID[focusedProvinceId] : null}
                    onProvinceClick={(mapId) => {
                        if (!mapId) setFocusedProvinceId(null);
                        else {
                            const apiId = MAP_TO_API_ID[mapId];
                            setFocusedProvinceId(apiId || null);
                        }
                    }}
                    className="relative z-10 w-full h-full bg-transparent"
                />
            </div>

            {/* 1A. Top Left: Compact Stats Info */}
            <div className="absolute top-4 left-4 lg:left-6 lg:top-6 z-20 hidden lg:flex pointer-events-auto items-center gap-3 rounded-full bg-white/90 backdrop-blur-xl px-2 py-1.5 shadow-lg border border-stone-200">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-accent text-white shadow-sm">
                    <Users className="h-4 w-4" />
                </div>
                <div>
                    <div className="flex items-baseline gap-1.5">
                        <p className="text-xl font-black tabular-nums tracking-tighter text-stone-900 leading-none">{totalWithLocation}</p>
                        <p className="text-[9px] font-black uppercase tracking-widest text-stone-500">Định vị</p>
                    </div>
                </div>
                <div className="h-6 w-px bg-stone-200 mx-1" />
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gold text-white shadow-sm">
                    <Globe2 className="h-4 w-4" />
                </div>
                <div>
                    <div className="flex items-baseline gap-1.5 pr-2">
                        <p className="text-xl font-black tabular-nums tracking-tighter text-stone-900 leading-none">{activeProvinces.length}</p>
                        <p className="text-[9px] font-black uppercase tracking-widest text-stone-500">Vùng</p>
                    </div>
                </div>
            </div>

            {/* 1B. Top Center: Filter Tabs */}
            <div className="absolute top-4 left-4 right-4 lg:left-1/2 lg:right-auto lg:top-6 lg:-translate-x-1/2 z-20 pointer-events-auto flex justify-center">
                <div className="flex flex-wrap justify-center gap-1.5 rounded-full bg-white/90 p-1.5 shadow-lg backdrop-blur-xl border border-stone-200 px-2.5">
                    {(['hometown', 'current', 'grave'] as const).map((type) => (
                        <button
                            key={type}
                            onClick={() => {
                                setAddressType(type);
                                setFocusedProvinceId(null);
                            }}
                            className={cn(
                                "rounded-full px-4 lg:px-6 py-1.5 lg:py-2 text-[10px] lg:text-[11px] font-black uppercase tracking-widest transition-all duration-300",
                                addressType === type
                                    ? "bg-accent text-white shadow-md scale-105"
                                    : "text-stone-500 hover:text-gold hover:bg-stone-100"
                            )}
                        >
                            {type === 'hometown' ? 'Quê quán' : type === 'current' ? 'Nơi ở' : 'Mộ phần'}
                        </button>
                    ))}
                </div>
            </div>

            {/* Desktop Side List */}
            <div className="hidden lg:flex absolute right-6 top-6 max-h-[calc(100%-110px)] w-[280px] z-20 pointer-events-none flex-col">
                <div className="pointer-events-auto flex flex-col overflow-hidden max-h-full rounded-3xl bg-white/95 backdrop-blur-3xl shadow-2xl border border-stone-200/60">
                    {/* Header Action */}
                    {focusedProvince ? (
                        <div className="p-4 border-b border-stone-200/50 bg-stone-50 flex items-center justify-between">
                            <div>
                                <p className="text-[10px] font-black text-gold uppercase tracking-widest leading-none">Chỉ Tỉnh</p>
                                <p className="text-base font-black text-accent">{focusedProvince.name}</p>
                            </div>
                            <button
                                onClick={() => setFocusedProvinceId(null)}
                                className="group/close flex h-8 w-8 items-center justify-center rounded-full bg-white border border-stone-200 text-stone-400 transition-all hover:border-accent hover:text-accent hover:bg-stone-50 shadow-sm active:scale-90"
                                title="Đóng"
                            >
                                <X className="h-4 w-4 transition-transform group-hover/close:rotate-90" />
                            </button>
                        </div>
                    ) : (
                        <div className="p-4 border-b border-stone-200/50 bg-linear-to-b from-stone-50 to-white text-center">
                            <div className="w-10 h-10 bg-white rounded-full border border-stone-100 flex items-center justify-center mx-auto mb-2 shadow-[0_4px_10px_rgba(0,0,0,0.03)]">
                                <Globe2 className="w-5 h-5 text-gold" />
                            </div>
                            <p className="text-[10px] font-black text-accent uppercase tracking-[0.15em] mb-0.5">Cơ Sở Dữ Liệu</p>
                            <p className="text-[11px] font-semibold text-stone-500 leading-tight">
                                {activeProvinces.length > 0
                                    ? "Chọn Tỉnh/Thành để tra cứu."
                                    : "Chưa có dữ liệu."}
                            </p>
                        </div>
                    )}
                    {provinceDetailsContent}
                </div>
            </div>

            {/* Mobile/iPad Drawer */}
            <Drawer open={isMobile && !!focusedProvinceId} onOpenChange={(open) => !open && setFocusedProvinceId(null)}>
                <DrawerContent className="bg-white border-none rounded-t-[2.5rem] focus:outline-none">
                    <DrawerHeader className="border-b border-stone-100">
                        <DrawerTitle className="text-center font-black text-accent uppercase tracking-widest flex items-center justify-center gap-2">
                            <MapPin className="w-4 h-4 text-gold" />
                            {focusedProvince?.name || "Chi tiết tỉnh"}
                        </DrawerTitle>
                    </DrawerHeader>
                    <div className="max-h-[60vh] overflow-hidden flex flex-col pb-8">
                        {provinceDetailsContent}
                    </div>
                </DrawerContent>
            </Drawer>
        </div>
    );
}
