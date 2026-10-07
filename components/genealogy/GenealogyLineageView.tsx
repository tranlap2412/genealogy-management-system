"use client";

import { MemberAvatar } from "@/components/genealogy/MemberAvatar";
import { type GenealogyTreeDetail } from "@/lib/types/genealogy";
import { cn } from "@/lib/utils";
import { BookOpen, Calendar, ChevronRight, MapPin, Users } from "lucide-react";
import { useMemo } from "react";

interface LineageViewProps {
    data: GenealogyTreeDetail | null;
    isLoading: boolean;
    onSelectMember: (id: number) => void;
}

type LineageNode = GenealogyTreeDetail["nodes"][number] & {
    children: LineageNode[];
};

export function GenealogyLineageView({ data, isLoading, onSelectMember }: LineageViewProps) {
    const buildHierarchy = useMemo(() => {
        if (!data) return [];

        const nodesMap = new Map<number, LineageNode>(data.nodes.map(n => [n.id, { ...n, children: [] }]));
        const roots: LineageNode[] = [];

        const addedChildren = new Set<number>();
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
            if (addedChildren.has(childId)) return;
            const child = nodesMap.get(childId);
            const parent = nodesMap.get(parentId);
            if (!child || !parent) return;
            parent.children.push(child);
            addedChildren.add(childId);
        };

        data.edges.forEach((edge) => {
            if (parentEdgeTypes.has(edge.type)) {
                linkParentChild(edge.from, edge.to);
                return;
            }
            if (childEdgeTypes.has(edge.type)) {
                linkParentChild(edge.to, edge.from);
            }
        });

        if (data.roots && data.roots.length > 0) {
            data.roots.forEach(r => {
                const node = nodesMap.get(r.id);
                if (node) roots.push(node);
            });
        } else {
            data.nodes.forEach(n => {
                if (!addedChildren.has(n.id)) {
                    const node = nodesMap.get(n.id);
                    if (node) roots.push(node);
                }
            });
        }

        return roots;
    }, [data]);

    const renderNode = (node: LineageNode, depth: number = 0) => {
        return (
            <div key={node.id} className="relative">
                {/* Horizontal connection line for depth > 0 */}
                {depth > 0 && (
                    <div
                        className="absolute -left-8 top-6 w-8 h-px bg-stone-200"
                        style={{ borderTop: '1px dashed #d6d3d1' }}
                    />
                )}

                <div
                    onClick={() => onSelectMember(node.id)}
                    className={cn(
                        "group flex items-center gap-4 p-4 rounded-2xl border transition-all cursor-pointer mb-3 bg-white hover:shadow-xl hover:shadow-stone-200/50 hover:scale-[1.01] active:scale-95",
                        depth === 0 ? "border-stone-200 shadow-sm" : "border-stone-100"
                    )}
                >
                    <MemberAvatar
                        src={node.avatar}
                        gender={node.gender}
                        name={node.fullname}
                        className="h-12 w-12 rounded-xl"
                        iconClassName="h-7 w-7"
                    />

                    <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                            <h4 className="font-heading font-black text-stone-900 group-hover:text-accent transition-colors truncate">
                                {node.fullname}
                            </h4>
                            {node.occupation && (
                                <span className="px-2 py-0.5 rounded-md bg-stone-100 text-[9px] font-black uppercase tracking-wider text-stone-400">
                                    {node.occupation}
                                </span>
                            )}
                        </div>

                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-1">
                            <div className="flex items-center gap-1 text-[11px] font-bold text-stone-500">
                                <Calendar className="h-3 w-3" />
                                {node.date_of_birth ? new Date(node.date_of_birth).getFullYear() : '____'}
                                {node.date_of_death && ` - ${new Date(node.date_of_death).getFullYear()}`}
                            </div>
                            {node.hometown_address?.province?.name && (
                                <div className="flex items-center gap-1 text-[11px] font-bold text-stone-400">
                                    <MapPin className="h-3 w-3" />
                                    {node.hometown_address.province.name}
                                </div>
                            )}
                        </div>
                    </div>

                    <div className="flex items-center gap-2">
                        {node.children?.length > 0 && (
                            <div className="flex items-center gap-1 px-3 py-1 rounded-full bg-stone-50 border border-stone-100 text-[10px] font-black uppercase tracking-widest text-gold">
                                <Users className="h-3 w-3" />
                                {node.children.length}
                            </div>
                        )}
                        <ChevronRight className="h-4 w-4 text-stone-300 group-hover:text-accent group-hover:translate-x-1 transition-all" />
                    </div>
                </div>

                {node.children?.length > 0 && (
                    <div className="ml-12 pl-4 border-l border-stone-100 py-1 space-y-1">
                        {node.children.map((child) => renderNode(child, depth + 1))}
                    </div>
                )}
            </div>
        );
    };

    if (isLoading) {
        return (
            <div className="space-y-4 p-8">
                {[1, 2, 3].map(i => (
                    <div key={i} className="h-20 bg-stone-100 rounded-2xl animate-pulse" />
                ))}
            </div>
        );
    }

    return (
        <div className="max-w-4xl mx-auto p-4 sm:p-8 space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-500">
            {/* Header section with traditional feel */}
            <div className="text-center space-y-4 mb-12">
                <div className="inline-flex h-16 w-16 items-center justify-center rounded-3xl bg-amber-50 text-amber-600 mb-2 border border-amber-100 shadow-inner">
                    <BookOpen className="h-8 w-8" />
                </div>
                <h2 className="text-3xl font-black text-stone-900 font-heading">Phả hệ Truyền thống</h2>
                <div className="flex items-center justify-center gap-3">
                    <div className="h-px w-12 bg-stone-200" />
                    <p className="text-sm font-bold text-stone-400 uppercase tracking-[0.2em]">Gia phả ký dòng họ</p>
                    <div className="h-px w-12 bg-stone-200" />
                </div>
            </div>

            <div className="relative">
                {buildHierarchy.length > 0 ? (
                    buildHierarchy.map(root => renderNode(root))
                ) : (
                    <div className="text-center py-20 bg-white rounded-3xl border border-dashed border-stone-200">
                        <p className="text-stone-400 font-bold">Chưa có dữ liệu phả hệ để hiển thị.</p>
                    </div>
                )}
            </div>
        </div>
    );
}
