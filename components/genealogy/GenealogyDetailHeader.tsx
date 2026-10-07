"use client";

import { GenealogySubNav, type GenealogyView } from "@/components/genealogy/GenealogySubNav";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { GenealogyTreeDetail } from "@/lib/types/genealogy";
import { ChevronLeft, Share2 } from "lucide-react";
import Link from "next/link";

interface GenealogyDetailHeaderProps {
    treeLoading: boolean;
    treeData: GenealogyTreeDetail | null;
    activeView: GenealogyView;
    setView: (view: GenealogyView) => void;
    userRole?: string | null;
    showProfileSyncTab?: boolean;
}

export function GenealogyDetailHeader({
    treeLoading,
    treeData,
    activeView,
    setView,
    userRole,
    showProfileSyncTab = false,
}: GenealogyDetailHeaderProps) {
    return (
        <div className="relative z-30 -mx-4 px-4 sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8 bg-stone-50/95 backdrop-blur-xl border-b border-stone-200/60 pb-1">
            <div className="flex flex-row items-center justify-between pt-3 pb-2 gap-4">
                <div className="flex items-center gap-3 sm:gap-4 min-w-0">
                    <Button asChild variant="ghost" size="icon" className="h-10 w-10 border border-stone-200 bg-white rounded-xl shadow-sm hover:bg-stone-50 shrink-0">
                        <Link href="/dashboard/genealogy" title="Quay lại danh sách">
                            <ChevronLeft className="h-5 w-5 text-stone-500" />
                        </Link>
                    </Button>
                    <div className="flex flex-col min-w-0">
                        <div className="flex items-center gap-2">
                            <span className="text-[11px] sm:text-[12px] font-bold uppercase tracking-widest text-accent bg-accent/5 px-2 py-0.5 rounded-lg border border-accent/10 whitespace-nowrap">Thông tin dòng tộc</span>
                        </div>
                        <h1 className="font-heading text-xl sm:text-2xl font-bold text-stone-900 truncate mt-0.5">
                            {treeLoading ? <Skeleton className="h-8 w-32 sm:w-48 rounded-lg" /> : treeData?.tree.name}
                        </h1>
                    </div>
                </div>

                <div className="flex items-center gap-2 sm:gap-3 shrink-0">
                    <div className="hidden md:flex flex-col items-end mr-2">
                        <p className="text-[12px] font-bold uppercase tracking-widest text-stone-500">Mã định danh</p>
                        <p className="text-sm font-bold font-mono text-stone-700">{treeLoading ? "..." : treeData?.tree.code}</p>
                    </div>
                    <Button variant="ghost" size="icon" className="h-11 w-11 rounded-xl border border-stone-100 bg-white shadow-sm text-stone-500 hover:text-accent">
                        <Share2 className="h-5 w-5" />
                    </Button>
                </div>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-between pb-2 sm:pb-3 pt-1.5 sm:pt-2 gap-4">
                <GenealogySubNav
                    activeView={activeView}
                    onViewChange={setView}
                    userRole={userRole}
                    showProfileSyncTab={showProfileSyncTab}
                />
            </div>
        </div>
    );
}
