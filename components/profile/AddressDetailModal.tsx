"use client";

import { Button } from "@/components/ui/button";
import { type ApiUserAddress } from "@/lib/types/auth";
import { Compass, Globe, MapPin, Navigation, X } from "lucide-react";

interface AddressDetailModalProps {
    open: boolean;
    address: ApiUserAddress | null | undefined;
    title: string;
    onClose: () => void;
}

export function AddressDetailModal({ open, address, title, onClose }: AddressDetailModalProps) {
    if (!open || !address) return null;

    const hasCoords = address.latitude && address.longitude;
    const googleMapsUrl = hasCoords
        ? `https://www.google.com/maps/search/?api=1&query=${address.latitude},${address.longitude}`
        : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
            `${address.street || ""}, ${address.communes?.name || ""}, ${address.province?.name || ""}`
        )}`;

    return (
        <div className="fixed inset-0 z-[120] flex items-center justify-center p-4 bg-stone-900/40 backdrop-blur-sm animate-in fade-in duration-200" onClick={onClose}>
            <div
                className="w-full max-w-md bg-white rounded-3xl sm:rounded-[2.5rem] shadow-2xl border border-stone-200 overflow-hidden animate-in zoom-in-95 duration-200 relative"
                onClick={(e) => e.stopPropagation()}
            >
                <header className="px-5 py-4 sm:px-8 sm:py-6 border-b border-stone-100 flex items-center justify-between bg-stone-50/50">
                    <div className="flex items-center gap-3">
                        <div className="h-10 w-10 flex items-center justify-center bg-accent/10 rounded-2xl text-accent">
                            <MapPin className="h-5 w-5" />
                        </div>
                        <div>
                            <h2 className="text-xl font-bold text-stone-900 font-heading">
                                {title}
                            </h2>
                            <p className="text-[13px] text-stone-500 mt-1 uppercase font-bold tracking-widest">Chi tiết địa lý</p>
                        </div>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        className="rounded-full bg-stone-100 p-2.5 text-stone-500 transition-all hover:bg-stone-200 hover:text-stone-900 shadow-sm ring-1 ring-stone-900/5 active:scale-95"
                    >
                        <X className="h-5 w-5" />
                    </button>
                </header>

                <div className="p-5 sm:p-8 space-y-8">
                    <div className="space-y-4">
                        <div className="space-y-1.5">
                            <span className="text-[12px] font-black text-stone-500 uppercase tracking-widest flex items-center gap-2">
                                <Navigation className="h-3 w-3" /> Địa chỉ đầy đủ
                            </span>
                            <p className="text-lg font-bold text-stone-900 leading-relaxed">
                                {address.street || "Sô nhà / Tên đường trống"}
                            </p>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="p-4 rounded-2xl bg-stone-50 border border-stone-100">
                                <span className="text-[11px] font-black text-stone-500 uppercase tracking-widest">Phường / Xã</span>
                                <p className="text-sm font-bold text-stone-800 mt-1">{address.communes?.name || "Chưa cập nhật"}</p>
                            </div>
                            <div className="p-4 rounded-2xl bg-stone-50 border border-stone-100">
                                <span className="text-[11px] font-black text-stone-500 uppercase tracking-widest">Tỉnh / Thành</span>
                                <p className="text-sm font-bold text-stone-800 mt-1">{address.province?.name || "Chưa cập nhật"}</p>
                            </div>
                        </div>
                    </div>

                    <div className="p-5 sm:p-6 rounded-2xl sm:rounded-[2rem] bg-stone-900 text-white relative overflow-hidden">
                        <div className="absolute top-0 right-0 h-32 w-32 bg-accent/20 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />

                        <div className="relative z-10 space-y-4">
                            <div className="flex items-center justify-between">
                                <span className="flex items-center gap-2 text-[12px] font-black uppercase tracking-widest text-stone-500">
                                    <Compass className="h-3 w-3" /> Tọa độ GIS
                                </span>
                                {hasCoords ? (
                                    <span className="h-2 w-2 rounded-full bg-green-500 animate-pulse" />
                                ) : (
                                    <span className="text-[11px] font-bold text-stone-500 italic">Chưa có dữ liệu</span>
                                )}
                            </div>

                            <div className="grid grid-cols-2 gap-8">
                                <div className="space-y-1">
                                    <p className="text-[11px] font-bold text-stone-500 uppercase tracking-tighter">Vĩ độ (Lat)</p>
                                    <p className="text-lg font-mono font-bold tracking-tight text-stone-100">{address.latitude || "0.000000"}</p>
                                </div>
                                <div className="space-y-1">
                                    <p className="text-[11px] font-bold text-stone-500 uppercase tracking-tighter">Kinh độ (Long)</p>
                                    <p className="text-lg font-mono font-bold tracking-tight text-stone-100">{address.longitude || "0.000000"}</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="pt-2">
                        <Button
                            className="w-full h-12 rounded-full font-bold flex items-center justify-center gap-2"
                            onClick={() => window.open(googleMapsUrl, '_blank')}
                        >
                            <Globe className="h-4 w-4" /> Xem trên bản đồ vệ tinh
                        </Button>
                        <p className="text-center text-[12px] text-stone-500 mt-4 italic">
                            * Tọa độ GIS hỗ trợ xác định chính xác vị trí trong các hệ thống phả đồ 3D.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}
