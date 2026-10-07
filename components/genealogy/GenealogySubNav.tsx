"use client";

import { useGenealogyPermissions } from "@/lib/hooks/use-genealogy-permissions";
import { cn } from "@/lib/utils";
import { LayoutDashboard, Link2, MapPin, Network, Settings, Table as TableIcon, Users } from "lucide-react";
import type { LucideIcon } from "lucide-react";

export type GenealogyView = "overview" | "tree" | "table" | "map" | "collaboration" | "settings" | "profile-sync";

interface GenealogySubNavProps {
    activeView: GenealogyView;
    onViewChange: (view: GenealogyView) => void;
    orientation?: "horizontal" | "vertical";
    /** Role từ `tree.user_role` để khóa tab không có quyền (ví dụ Cấu hình). */
    userRole?: string | null;
    showProfileSyncTab?: boolean;
}

export function GenealogySubNav({ activeView, onViewChange, orientation = "horizontal", userRole, showProfileSyncTab = false }: GenealogySubNavProps) {
    const { canAccessSettings, canAccessCollaboration, permissionsLoading } = useGenealogyPermissions(userRole ?? null);
    const tabs = [
        { id: "overview", label: "Tổng quan", icon: LayoutDashboard },
        { id: "tree", label: "Phả đồ", icon: Network },
        { id: "table", label: "Thành viên", icon: TableIcon },
        { id: "map", label: "Bản đồ phân bổ", icon: MapPin },
        { id: "collaboration", label: "Mời & Cấp quyền", icon: Users },
        { id: "settings", label: "Cấu hình", icon: Settings },
        { id: "profile-sync", label: "Đồng bộ hồ sơ", icon: Link2, show: showProfileSyncTab },
    ] satisfies Array<{ id: GenealogyView; label: string; icon: LucideIcon; show?: boolean }>;
    /** Chỉ ẩn tab khi đã có role và master tải xong — tránh ẩn nhầm lúc tree/role chưa sẵn sàng. */
    const permissionGateReady = Boolean(userRole) && !permissionsLoading;
    const visibleTabs = tabs
        .filter((tab) => tab.id !== "profile-sync" || tab.show)
        .filter((tab) => {
            if (!permissionGateReady) return true;
            if (tab.id === "settings" && !canAccessSettings) return false;
            if (tab.id === "collaboration" && !canAccessCollaboration) return false;
            return true;
        });

    return (
        <div className={cn(
            "flex p-1 sm:p-1.5 gap-1 sm:gap-1.5 w-full rounded-xl sm:rounded-2xl bg-stone-100/80 border border-stone-200/50 shadow-inner",
            orientation === "vertical"
                ? "flex-col"
                : "flex-row items-center overflow-x-auto scrollbar-none scroll-smooth px-1 sm:px-1.5"
        )}>
            {visibleTabs.map((tab) => {
                const Icon = tab.icon;
                const isActive = activeView === tab.id;
                return (
                    <button
                        key={tab.id}
                        type="button"
                        onClick={() => onViewChange(tab.id)}
                        className={cn(
                            "flex items-center gap-2 sm:gap-2.5 px-3 sm:px-4 py-2.5 rounded-lg sm:rounded-xl text-[11px] sm:text-[12px] font-black uppercase tracking-widest transition-all duration-200 shrink-0 cursor-pointer",
                            orientation === "vertical" ? "w-full text-left" : "justify-center min-w-[110px] sm:min-w-[140px]",
                            isActive
                                ? "bg-white text-stone-900 shadow-sm sm:shadow-md ring-1 ring-stone-900/5"
                                : "text-stone-500 hover:text-stone-500 hover:bg-white/50"
                        )}
                    >
                        <Icon className={cn("h-4 w-4 shrink-0 transition-colors", isActive ? "text-accent" : "text-stone-500")} />
                        <span className="truncate whitespace-nowrap">{tab.label}</span>
                    </button>
                );
            })}
        </div>
    );
}
