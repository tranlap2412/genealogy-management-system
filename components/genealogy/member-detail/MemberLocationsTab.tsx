"use client";

import type { MemberDetail } from "@/lib/types/genealogy";
import { cn } from "@/lib/utils";
import { ExternalLink, MapPin, Navigation } from "lucide-react";

interface MemberLocationsTabProps {
    member: MemberDetail;
    onEdit?: (tab?: "info" | "address") => void;
    canManageMember?: boolean;
}

export function MemberLocationsTab({
    member,
    onEdit,
    canManageMember = true,
}: MemberLocationsTabProps) {
    const renderLocationItem = (
        title: string,
        addressObj: NonNullable<MemberDetail['member']>['hometown_address'] | null | undefined,
        theme: "accent" | "blue" | "stone",
        isVisible: boolean
    ) => {
        if (!isVisible) return null;

        const addressParts = [
            addressObj?.street,
            addressObj?.communes?.name,
            addressObj?.province?.name,
        ].filter(Boolean);
        const displayAddress = addressParts.join(", ") || "Chưa cập nhật";
        const latitude = addressObj?.latitude?.trim();
        const longitude = addressObj?.longitude?.trim();
        const hasCoordinates = Boolean(latitude && longitude);
        const mapTarget = hasCoordinates ? `${latitude},${longitude}` : addressParts.join(", ");
        const mapLabel = hasCoordinates ? "Chỉ đến tọa độ GPS" : "Chỉ đến khu vực";
        const hasMapLink = !!mapTarget;
        const hasActions = canManageMember || hasMapLink;

        const themeMap = {
            accent: {
                wrapper: cn("group flex flex-col gap-3 p-3.5 sm:p-5 rounded-2xl sm:rounded-[2rem] border border-stone-100 bg-white transition-colors ring-1 ring-stone-900/[0.02]", canManageMember && "cursor-pointer"),
                iconBg: "bg-accent text-white",
                titleColor: "text-stone-500",
                editBtn: "bg-accent/5 text-accent border-accent/10"
            },
            blue: {
                wrapper: cn("group flex flex-col gap-3 p-3.5 sm:p-5 rounded-2xl sm:rounded-[2rem] border border-blue-100/30 bg-white transition-colors ring-1 ring-blue-900/[0.02]", canManageMember && "cursor-pointer"),
                iconBg: "bg-blue-500 text-white shadow-lg shadow-blue-500/20",
                titleColor: "text-blue-400",
                editBtn: "bg-blue-50 text-blue-500 border-blue-100"
            },
            stone: {
                wrapper: cn("group flex flex-col gap-3 p-3.5 sm:p-5 rounded-2xl sm:rounded-[2rem] border border-stone-200 bg-white transition-colors ring-1 ring-stone-900/[0.02]", canManageMember && "cursor-pointer"),
                iconBg: "bg-stone-800 text-white shadow-lg shadow-stone-800/20",
                titleColor: "text-stone-500",
                editBtn: "bg-stone-100 text-stone-500 border-stone-200"
            }
        };

        const config = themeMap[theme];

        return (
            <div
                className={config.wrapper}
                onClick={canManageMember ? () => onEdit?.("address") : undefined}
            >
                <div className="flex gap-3 sm:gap-4 min-w-0">
                    <div className={`flex h-10 w-10 sm:h-12 sm:w-12 shrink-0 items-center justify-center rounded-xl sm:rounded-2xl ${config.iconBg}`}>
                        <MapPin className="h-5 w-5 sm:h-6 sm:w-6" />
                    </div>
                    <div className="flex-1 min-w-0">
                        <p className={`text-[11px] sm:text-[12px] font-black uppercase tracking-[0.15em] sm:tracking-[0.18em] leading-none mb-1 sm:mb-2 ${config.titleColor}`}>
                            {title}
                        </p>
                        <p className="text-[13px] sm:text-sm font-black text-stone-800 leading-relaxed">
                            {displayAddress}
                        </p>
                    </div>
                </div>
                {hasActions && (
                    <div className={cn("grid gap-2", canManageMember && hasMapLink ? "grid-cols-2" : "grid-cols-1")}>
                        {canManageMember && (
                            <div className={`h-9 px-3 sm:px-4 rounded-lg sm:rounded-xl text-[10px] sm:text-[11px] font-black uppercase tracking-[0.15em] flex items-center justify-center gap-1.5 border transition-colors ${config.editBtn}`}>
                                Sửa <ExternalLink className="h-3 w-3" />
                            </div>
                        )}
                        {hasMapLink && (
                            <a
                                href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(mapTarget)}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                onClick={(e) => e.stopPropagation()}
                                title={mapLabel}
                                className="h-9 px-3 sm:px-4 rounded-lg sm:rounded-xl bg-emerald-50 text-[10px] sm:text-[11px] font-black uppercase tracking-[0.15em] text-emerald-600 flex items-center justify-center gap-1.5 border border-emerald-100 transition-colors hover:bg-emerald-600 hover:text-white"
                            >
                                <Navigation className="h-3 w-3" /> Chỉ đường
                            </a>
                        )}
                    </div>
                )}
            </div>
        );
    };

    return (
        <div className="space-y-5 sm:space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
            <div className="flex items-center justify-between">
                <h3 className="font-heading text-base sm:text-lg font-black text-stone-900 uppercase tracking-tight">
                    Địa chỉ & Tọa độ
                </h3>
                <MapPin className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-stone-500" />
            </div>

            <div className="grid gap-3 sm:gap-6">
                {renderLocationItem("Quê quán", member?.member?.hometown_address, "accent", true)}
                {renderLocationItem("Thường trú", member?.member?.current_address, "blue", true)}
                {renderLocationItem("Mộ phần", member?.member?.grave_address, "stone", member?.member?.life_status === "DECEASED")}
            </div>
        </div>
    );
}
