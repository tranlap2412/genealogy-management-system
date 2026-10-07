"use client";

import { Button } from "@/components/ui/button";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { useGenealogyModals } from "@/lib/state/useGenealogyModals";
import { cn } from "@/lib/utils";
import {
    ChevronDown, ChevronUp, Columns, Expand, FolderOpen, Layers, Minimize2, Move, Plus, Search, Spline, UserPlus,
    X
} from "lucide-react";
import React from "react";

interface TreeControlsProps {
    isSearching: boolean;
    searchTerm: string;
    setSearchTerm: (val: string) => void;
    handleSearchToggle: () => void;
    searchInputRef: React.RefObject<HTMLInputElement | null>;
    searchMatchTotal: number;
    activeSearchMatchIndex: number;
    onSearchPrev: () => void;
    onSearchNext: () => void;
    renderMode: 'vertical' | 'compact' | 'traditional';
    setRenderMode: (mode: 'vertical' | 'compact' | 'traditional') => void;
    setTranslate: (updater: (p: { x: number; y: number }) => { x: number; y: number }) => void;
    handleToggleFullscreen: () => void;
    pathFuncType: 'diagonal' | 'elbow' | 'straight' | 'step';
    setPathFuncType: (type: 'diagonal' | 'elbow' | 'straight' | 'step') => void;
    canManageMember: boolean;
    manageMemberDeniedReason: string;
}

const PATH_OPTIONS: Array<{ id: "diagonal" | "elbow" | "straight" | "step"; label: string }> = [
    { id: "diagonal", label: "Nối cong mềm" },
    { id: "elbow", label: "Nối vuông góc" },
    { id: "straight", label: "Nối thẳng" },
    { id: "step", label: "Nối bậc thang" },
];

export const TreeControls = React.memo(({
    isSearching,
    searchTerm,
    setSearchTerm,
    handleSearchToggle,
    searchInputRef,
    searchMatchTotal,
    activeSearchMatchIndex,
    onSearchPrev,
    onSearchNext,
    renderMode,
    setRenderMode,
    setTranslate,
    handleToggleFullscreen,
    pathFuncType,
    setPathFuncType,
    canManageMember,
    manageMemberDeniedReason,
}: TreeControlsProps) => {
    const { setModalState } = useGenealogyModals();
    const handleSearchKeyDown = React.useCallback((e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === "Escape") {
            handleSearchToggle();
            return;
        }
        if (searchMatchTotal > 0 && e.key === "ArrowUp") {
            e.preventDefault();
            onSearchPrev();
        }
        if (searchMatchTotal > 0 && (e.key === "ArrowDown" || e.key === "Enter")) {
            e.preventDefault();
            onSearchNext();
        }
    }, [handleSearchToggle, searchMatchTotal, onSearchPrev, onSearchNext]);

    const handleMoveCanvas = React.useCallback(() => {
        setTranslate((p) => ({ ...p, x: p.x + 50 }));
    }, [setTranslate]);

    const openQuickAddModal = React.useCallback(() => {
        setModalState((s) => ({ ...s, quickAddModal: { ...s.quickAddModal, open: true } }));
    }, [setModalState]);

    const openDirectAddModal = React.useCallback(() => {
        setModalState((s) => ({ ...s, memberModal: { ...s.memberModal, open: true, editee: null } }));
    }, [setModalState]);

    return (
        <div className={cn(
            "absolute bottom-4 sm:bottom-8 left-1/2 -translate-x-1/2 z-40 transition-all duration-500",
            "flex items-center",
            "bg-white/90 backdrop-blur-xl border border-stone-200/60 shadow-[0_20px_50px_rgba(0,0,0,0.15)]",
            "rounded-3xl sm:rounded-[2.5rem]",
            "p-1 sm:p-2 gap-1 sm:gap-2",
            isSearching ? "w-[calc(100vw-2rem)] sm:w-auto" : "w-auto"
        )}>
            {/* Search Section */}
            <div className={cn(
                "flex items-center transition-all duration-500 ease-in-out overflow-hidden h-10 sm:h-11",
                isSearching ? "flex-1 opacity-100 pr-1" : "w-0 opacity-0 visible"
            )}>
                <div className="relative w-full ml-1.5">
                    <Input
                        ref={searchInputRef}
                        placeholder="Tìm kiếm thành viên..."
                        className="h-9 sm:h-10 border-none bg-stone-100/60 rounded-full text-[13px] focus-visible:ring-2 focus-visible:ring-accent/20 focus-visible:bg-white transition-all font-medium pl-3 pr-8"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        onKeyDown={handleSearchKeyDown}
                    />
                    {searchTerm && (
                        <button
                            onClick={() => setSearchTerm("")}
                            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600 transition-colors"
                        >
                            <X className="h-3.5 w-3.5" />
                        </button>
                    )}
                </div>
                {searchMatchTotal > 0 && (
                    <div className="flex items-center gap-1 pl-1">
                        <span className="min-w-[34px] text-center text-[11px] font-bold text-stone-500">
                            {Math.min(activeSearchMatchIndex + 1, searchMatchTotal)}/{searchMatchTotal}
                        </span>
                        <Button
                            variant="ghost"
                            size="icon"
                            rounded="full"
                            className="h-10 w-10 sm:h-11 sm:w-11 aspect-square p-0! rounded-full! border border-stone-200/50 shadow-sm hover:bg-stone-50 transition-all"
                            onClick={onSearchPrev}
                            title="Kết quả trước"
                        >
                            <ChevronUp className="h-3.5 w-3.5" />
                        </Button>
                        <Button
                            variant="ghost"
                            size="icon"
                            rounded="full"
                            className="h-10 w-10 sm:h-11 sm:w-11 aspect-square p-0! rounded-full! border border-stone-200/50 shadow-sm hover:bg-stone-50 transition-all"
                            onClick={onSearchNext}
                            title="Kết quả tiếp theo"
                        >
                            <ChevronDown className="h-3.5 w-3.5" />
                        </Button>
                    </div>
                )}
            </div>

            <Button
                variant={isSearching ? "accent" : "ghost"}
                size="icon"
                rounded="full"
                className={cn(
                    "rounded-full! -ml-1.5 h-10 w-10 sm:h-11 sm:w-11 aspect-square p-0! transition-all duration-300 shrink-0 border border-stone-200/50 shadow-sm",
                    isSearching ? "shadow-lg shadow-accent/20 scale-100" : "hover:bg-stone-50"
                )}
                onClick={handleSearchToggle}
                title={isSearching ? "Đóng tìm kiếm" : "Tìm kiếm"}
            >
                {isSearching ? <X className="h-4 w-4" /> : <Search className="h-4.5 w-4.5" />}
            </Button>

            {/* Tools Section */}
            <div className={cn(
                "flex items-center transition-all duration-500 gap-1 sm:gap-1.5 overflow-hidden",
                isSearching ? "w-0 opacity-0 translate-x-4 pointer-events-none" : "w-auto opacity-100 translate-x-0"
            )}>
                {renderMode !== 'traditional' && (
                    <>
                        <div className="h-4 w-px bg-stone-200/80 mx-0.5 sm:mx-1" />
                        <Button
                            variant="ghost"
                            size="icon"
                            rounded="full"
                            className="rounded-full! h-10 w-10 sm:h-11 sm:w-11 aspect-square p-0! shrink-0 border border-stone-200/50 shadow-sm hover:bg-stone-50 transition-all"
                            onClick={handleMoveCanvas}
                            title="Di chuyển"
                        >
                            <Move className="h-4.5 w-4.5" />
                        </Button>
                    </>
                )}

                <div className="h-4 w-px bg-stone-200/80 mx-0.5 sm:mx-1" />

                <Button
                    variant="ghost"
                    size="icon"
                    rounded="full"
                    className="hidden rounded-full! sm:flex h-10 w-10 sm:h-11 sm:w-11 aspect-square p-0! shrink-0 border border-stone-200/50 shadow-sm hover:bg-stone-50 transition-all"
                    onClick={handleToggleFullscreen}
                    title="Toàn màn hình"
                >
                    <Expand className="h-4.5 w-4.5" />
                </Button>

                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button
                            variant="ghost"
                            size="icon"
                            rounded="full"
                            className="rounded-full! h-10 w-10 sm:h-11 sm:w-11 aspect-square p-0! shrink-0 border border-stone-200/50 shadow-sm hover:bg-stone-50 transition-all"
                            title="Chế độ hiển thị"
                        >
                            <Layers className="h-4.5 w-4.5" />
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="center" className="w-52 p-2 rounded-3xl border-stone-200 shadow-2xl bg-white/95 backdrop-blur-xl z-100 animate-in fade-in zoom-in duration-200">
                        <p className="px-3 py-2 text-[10px] font-black uppercase tracking-widest text-stone-400">Chế độ xem</p>
                        <DropdownMenuItem
                            className={cn("rounded-xl py-3 cursor-pointer font-bold text-[11px] uppercase tracking-widest transition-colors mb-1", renderMode === 'vertical' ? "bg-accent text-white hover:bg-accent-dark" : "hover:bg-accent/5 text-stone-600")}
                            onClick={() => setRenderMode('vertical')}
                        >
                            <Columns className="h-4 w-4 mr-2.5 rotate-180" /> Cây đầy đủ
                        </DropdownMenuItem>
                        <DropdownMenuItem
                            className={cn("rounded-xl py-3 cursor-pointer font-bold text-[11px] uppercase tracking-widest transition-colors mb-1", renderMode === 'compact' ? "bg-accent text-white hover:bg-accent-dark" : "hover:bg-accent/5 text-stone-600")}
                            onClick={() => setRenderMode('compact')}
                        >
                            <Minimize2 className="h-4 w-4 mr-2.5" /> Cây gọn
                        </DropdownMenuItem>
                        <DropdownMenuItem
                            className={cn("rounded-xl py-3 cursor-pointer font-bold text-[11px] uppercase tracking-widest transition-colors", renderMode === 'traditional' ? "bg-accent text-white hover:bg-accent-dark" : "hover:bg-accent/5 text-stone-600")}
                            onClick={() => setRenderMode('traditional')}
                        >
                            <FolderOpen className="h-4 w-4 mr-2.5" /> Dạng danh sách
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>

                {renderMode !== 'traditional' && (
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button
                                variant="ghost"
                                size="icon"
                                rounded="full"
                                className="rounded-full! h-10 w-10 sm:h-11 sm:w-11 aspect-square p-0! shrink-0 border border-stone-200/50 shadow-sm"
                                title="Tùy chỉnh đường nối"
                            >
                                <Spline className="h-4.5 w-4.5" />
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="center" className="w-60 p-2 rounded-3xl border-stone-200 shadow-2xl bg-white/95 backdrop-blur-xl z-100 animate-in fade-in zoom-in duration-200">
                            <p className="px-3 py-2 text-[10px] font-black uppercase tracking-widest text-stone-400">Kiểu đường nối</p>
                            <div className="grid grid-cols-1 gap-1">
                                {PATH_OPTIONS.map((type) => (
                                    <DropdownMenuItem
                                        key={type.id}
                                        className={cn(
                                            "rounded-xl py-3 cursor-pointer font-bold text-[11px] uppercase tracking-widest transition-colors",
                                            pathFuncType === type.id ? "bg-accent text-white hover:bg-accent-dark" : "hover:bg-accent/5 text-stone-600"
                                        )}
                                        onClick={() => setPathFuncType(type.id)}
                                    >
                                        {type.label}
                                    </DropdownMenuItem>
                                ))}
                            </div>
                        </DropdownMenuContent>
                    </DropdownMenu>
                )}
            </div>

            {/* Add Action Section */}
            <div className={cn(
                "flex items-center transition-all duration-500",
                isSearching ? "hidden sm:flex pl-1 sm:pl-2" : "flex pl-1 sm:pl-1.5"
            )}>
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button
                            variant={isSearching ? "ghost" : "accent"}
                            rounded="full"
                            disabled={!canManageMember}
                            title={!canManageMember ? manageMemberDeniedReason : "Thao tác thêm mới"}
                            className={cn(
                                "rounded-full! h-10 px-4 sm:h-11 sm:px-6 font-bold uppercase tracking-widest text-[12px] flex items-center gap-2 transition-all active:scale-95 shrink-0 border border-accent/20 shadow-lg",
                                !canManageMember && "opacity-60 cursor-not-allowed",
                                isSearching && "bg-stone-100 hover:bg-stone-200 text-stone-600 shadow-none border-stone-200"
                            )}
                        >
                            <Plus className="h-4 w-4" />
                            <span className="hidden sm:inline">Thêm mới</span>
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-56 p-2 rounded-3xl border-stone-200 shadow-2xl bg-white/95 backdrop-blur-xl z-100 animate-in fade-in slide-in-from-bottom-2 duration-200">
                        <DropdownMenuItem
                            className={cn(
                                "rounded-2xl py-3.5 font-bold text-[11px] uppercase tracking-widest flex items-center gap-2",
                                canManageMember
                                    ? "cursor-pointer focus:bg-accent/5 focus:text-accent"
                                    : "cursor-not-allowed opacity-50"
                            )}
                            onClick={() => {
                                openQuickAddModal();
                            }}
                        >
                            <Plus className="h-4 w-4" />
                            <span>Thêm có quan hệ</span>
                        </DropdownMenuItem>
                        <DropdownMenuItem
                            className={cn(
                                "rounded-2xl py-3.5 font-bold text-[11px] uppercase tracking-widest flex items-center gap-2",
                                canManageMember
                                    ? "cursor-pointer focus:bg-accent/5 focus:text-accent"
                                    : "cursor-not-allowed opacity-50"
                            )}
                            onClick={() => {
                                openDirectAddModal();
                            }}
                        >
                            <UserPlus className="h-4 w-4" />
                            <span>Thêm trực tiếp</span>
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            </div>
        </div>
    );
});

TreeControls.displayName = "TreeControls";
