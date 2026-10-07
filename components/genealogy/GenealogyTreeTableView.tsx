"use client";

import { type GenealogyTreeDetail } from "@/lib/types/genealogy";
import { cn } from "@/lib/utils";
import {
    ChevronDown,
    ChevronRight,
    ShieldCheck,
    Users
} from "lucide-react";
import React, { useMemo, useState } from "react";
import { MemberAvatar } from "./MemberAvatar";

interface TreeTableViewProps {
    data: GenealogyTreeDetail | null;
    isLoading: boolean;
    onSelectMember: (id: number) => void;
}

type TreeTableNode = GenealogyTreeDetail["nodes"][number] & {
    isOwner?: boolean;
    children: TreeTableNode[];
};

export function GenealogyTreeTableView({ data, isLoading, onSelectMember }: TreeTableViewProps) {
    const [expandedIds, setExpandedIds] = useState<Set<number>>(new Set());

    const hierarchyBundle = useMemo(() => {
        if (!data) return { roots: [] as TreeTableNode[], nodeById: new Map<number, TreeTableNode>(), childrenByParent: new Map<number, number[]>() };

        const nodeById = new Map<number, TreeTableNode>(
            data.nodes.map((node) => [node.id, { ...node, children: [] }])
        );
        const childrenByParent = new Map<number, number[]>();
        const childIds = new Set<number>();
        const visitedChildIds = new Set<number>();

        const parentEdgeTypes = new Set([
            "FATHER_OF",
            "MOTHER_OF",
            "ADOPTIVE_FATHER_OF",
            "ADOPTIVE_MOTHER_OF",
            "STEP_FATHER_OF",
            "STEP_MOTHER_OF",
            "GUARDIAN_OF",
        ]);
        const childEdgeTypes = new Set(["CHILD_OF", "ADOPTED_CHILD_OF", "STEP_CHILD_OF"]);

        const linkParentChild = (parentId: number, childId: number) => {
            if (visitedChildIds.has(childId)) return;
            const child = nodeById.get(childId);
            const parent = nodeById.get(parentId);
            if (!child || !parent) return;
            parent.children.push(child);
            visitedChildIds.add(childId);
            childIds.add(childId);
            const ids = childrenByParent.get(parentId) ?? [];
            ids.push(childId);
            childrenByParent.set(parentId, ids);
        };

        data.edges.forEach((edge) => {
            // FATHER_OF / MOTHER_OF: from = cha/mẹ, to = con
            if (parentEdgeTypes.has(edge.type)) {
                linkParentChild(edge.from, edge.to);
                return;
            }
            // CHILD_OF: from = con, to = cha/mẹ
            if (childEdgeTypes.has(edge.type)) {
                linkParentChild(edge.to, edge.from);
            }
        });

        const roots: TreeTableNode[] = [];
        if (data.roots?.length) {
            data.roots.forEach((root) => {
                const node = nodeById.get(root.id);
                if (node) roots.push(node);
            });
        } else {
            data.nodes.forEach((node) => {
                if (!childIds.has(node.id)) {
                    const root = nodeById.get(node.id);
                    if (root) roots.push(root);
                }
            });
        }

        return { roots, nodeById, childrenByParent };
    }, [data]);

    // Auto-expand 2 đời đầu để thấy nhánh con ngay
    React.useEffect(() => {
        if (!data) return;

        const newExpanded = new Set<number>();
        const rootIds = hierarchyBundle.roots.map((r) => r.id);

        const expandLevels = (ids: number[], currentDepth: number) => {
            if (currentDepth >= 2) return;
            ids.forEach((id) => {
                const children = hierarchyBundle.childrenByParent.get(id) ?? [];
                if (children.length > 0) {
                    newExpanded.add(id);
                    expandLevels(children, currentDepth + 1);
                }
            });
        };

        expandLevels(rootIds, 0);
        setExpandedIds(newExpanded);
    }, [data, hierarchyBundle.childrenByParent, hierarchyBundle.roots]);

    const toggleExpand = (id: number, e: React.MouseEvent) => {
        e.stopPropagation();
        const newExpanded = new Set(expandedIds);
        if (newExpanded.has(id)) {
            newExpanded.delete(id);
        } else {
            newExpanded.add(id);
        }
        setExpandedIds(newExpanded);
    };

    const renderFolder = (node: TreeTableNode, depth: number = 0) => {
        const isExpanded = expandedIds.has(node.id);
        const hasChildren = node.children?.length > 0;
        const depthIndentClass = depth === 0 ? "ml-0" : depth === 1 ? "ml-4 sm:ml-8" : depth === 2 ? "ml-8 sm:ml-16" : "ml-12 sm:ml-24";

        return (
            <div key={node.id} className="w-full flex flex-col items-start">
                <div
                    onClick={() => onSelectMember(node.id)}
                    className={cn(
                        "group relative flex items-center gap-2 sm:gap-3 p-2 sm:p-3 rounded-xl transition-all cursor-pointer mb-1 sm:mb-2 border shrink-0 shadow-sm",
                        "w-full max-w-[640px]",
                        depthIndentClass,
                        isExpanded ? "bg-amber-50/50 border-amber-200" : "bg-white border-stone-100 hover:border-amber-200 hover:bg-stone-50"
                    )}
                >
                    {/* Folder Tab Effect */}
                    <div className={cn(
                        "absolute -top-2.5 sm:-top-3 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)] left-0 h-2.5 sm:h-3 w-12 sm:w-16 rounded-t-lg border-x border-t transition-colors",
                        isExpanded ? "bg-amber-100 border-amber-200" : "bg-stone-50 border-stone-100 group-hover:bg-amber-50 group-hover:border-amber-200"
                    )} />

                    <div className="flex items-center w-8 sm:w-10 shrink-0">
                        {hasChildren ? (
                            <button
                                onClick={(e) => toggleExpand(node.id, e)}
                                className="h-8 w-8 sm:h-10 sm:w-10 rounded-xl hover:bg-stone-100/50 flex items-center justify-center text-amber-600 transition-all active:scale-90"
                            >
                                {isExpanded ? <ChevronDown className="h-4 w-4 sm:h-5 sm:w-5" /> : <ChevronRight className="h-4 w-4 sm:h-5 sm:w-5" />}
                            </button>
                        ) : (
                            <div className="w-8 sm:w-10 h-8 sm:h-10 flex items-center justify-center">
                                <div className="w-1.5 h-1.5 rounded-full bg-stone-300" />
                            </div>
                        )}
                    </div>

                    <MemberAvatar
                        src={node.avatar}
                        gender={node.gender}
                        name={node.fullname}
                        className="h-8 w-8 sm:h-10 sm:w-10 rounded-lg"
                        iconClassName="h-5 w-5 sm:h-6 sm:w-6"
                    />

                    <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-1.5 sm:gap-2">
                            <h4 className="font-heading font-black text-stone-900 text-[11px] sm:text-[14px] truncate">
                                {node.fullname}
                            </h4>
                            {node.isOwner && <ShieldCheck className="h-2.5 w-2.5 sm:h-3 sm:w-3 text-amber-500" />}
                            <span className="px-2 py-0.5 rounded-md bg-stone-50 border border-stone-100 text-[8px] sm:text-[10px] font-black text-stone-400 uppercase tracking-widest shrink-0">
                                Đời {depth + 1}
                            </span>
                        </div>
                        <div className="flex items-center gap-2 sm:gap-4 mt-0.5 sm:mt-1">
                            <span className="text-[9px] sm:text-[11px] font-bold text-stone-400 capitalize">
                                {node.gender === 'male' ? 'Nam' : 'Nữ'}
                            </span>
                            {node.occupation && (
                                <>
                                    <div className="h-2 w-px bg-stone-200" />
                                    <span className="text-[9px] sm:text-[11px] font-bold text-stone-400 truncate max-w-[120px] sm:max-w-none">
                                        {node.occupation}
                                    </span>
                                </>
                            )}
                        </div>
                    </div>

                    {hasChildren && !isExpanded && (
                        <div className="flex items-center gap-1 px-1.5 sm:px-3 py-0.5 sm:py-1 rounded-lg bg-amber-100/50 text-[9px] sm:text-[11px] font-black text-amber-700">
                            <Users className="h-2.5 w-2.5 sm:h-3.5 sm:w-3.5" />
                            {node.children.length}
                        </div>
                    )}
                </div>

                {hasChildren && isExpanded && (
                    <div className="w-full">
                        <div className="relative">
                            {/* Connecting branch line */}
                            <div
                                className="absolute left-[9px] sm:left-[11px] top-0 bottom-4 sm:bottom-6 w-px bg-stone-200/60"
                            />
                            <div className="space-y-0.5 sm:space-y-1">
                                {node.children.map((child) => renderFolder(child, depth + 1))}
                            </div>
                        </div>
                    </div>
                )}
            </div>
        );
    };

    if (isLoading) {
        return (
            <div className="space-y-2 sm:space-y-4 p-4 flex flex-col items-center">
                {[1, 2, 3].map(i => (
                    <div key={i} className="h-12 sm:h-16 w-full sm:w-[540px] bg-stone-100 rounded-xl animate-pulse" />
                ))}
            </div>
        );
    }

    return (
        <div className="w-full overflow-x-auto pb-8 scrollbar-thin scrollbar-thumb-stone-200 select-none">
            <div className="inline-flex flex-col items-start p-4 sm:p-12 animate-in fade-in slide-in-from-bottom-4 duration-500 min-w-full">
                <div className="flex flex-col items-start mx-auto">
                    {hierarchyBundle.roots.length > 0 ? (
                        hierarchyBundle.roots.map(root => renderFolder(root))
                    ) : (
                        <div className="text-center py-20 bg-white rounded-4xl border border-stone-200 w-[260px] sm:w-[540px]">
                            <p className="text-stone-400 font-bold text-[13px]">Chưa có dữ liệu phả hệ.</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
