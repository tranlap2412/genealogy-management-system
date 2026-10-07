"use client";

import { cn } from "@/lib/utils";
import { Link2, Plus, ShieldCheck } from "lucide-react";
import { MemberAvatar } from "../MemberAvatar";

type TreeModeNodeDatum = {
    __rd3t: { depth: number; collapsed: boolean };
    children?: unknown[];
    attributes?: {
        id?: number | string;
        firstName?: string;
        lastName?: string;
        gender?: "male" | "female" | "other";
        avatar?: string | null;
        isOwner?: boolean;
    };
};

interface StandardNodeProps {
    nodeDatum: TreeModeNodeDatum;
    toggleNode: () => void;
    onSelect: (id: number) => void;
    onAdd: (id: number, name: string) => void;
    searchTerm: string;
}

export const StandardNode = ({ nodeDatum, toggleNode, onSelect, onAdd, searchTerm }: StandardNodeProps) => {
    const attrs = nodeDatum.attributes;
    if (!attrs?.id) return null;

    const isMatch = searchTerm.length > 1 && attrs.firstName && attrs.firstName.toLowerCase().includes(searchTerm.toLowerCase());

    return (
        <g>
            <foreignObject x={-110} y={-35} width={220} height={280} className="overflow-visible">
                <div className={cn(
                    "group flex flex-col items-center p-4 rounded-[2.5rem] bg-white border transition-all duration-500",
                    isMatch ? "border-accent shadow-2xl scale-110 ring-4 ring-accent/10" : "border-stone-100 shadow-xl",
                    "hover:shadow-2xl hover:-translate-y-2"
                )}>
                    {/* Header with Generation/Title */}
                    <div className="w-full flex justify-between items-center mb-4 px-2">
                        <div className={cn(
                            "px-2 py-0.5 rounded-full text-[8px] font-black uppercase tracking-widest",
                            attrs.gender === 'male' ? "bg-blue-50 text-blue-500" : "bg-rose-50 text-rose-500"
                        )}>
                            G{nodeDatum.__rd3t.depth + 1}
                        </div>
                        {attrs.isOwner && (
                            <ShieldCheck className="h-3 w-3 text-amber-500" />
                        )}
                    </div>

                    {/* Avatar Container */}
                    <MemberAvatar
                        src={attrs.avatar}
                        gender={attrs.gender}
                        name={attrs.firstName}
                        className={cn(
                            "h-20 w-20 rounded-[1.8rem] border-4 transition-transform duration-500 cursor-pointer shadow-inner",
                            "group-hover:scale-105 group-hover:rotate-3"
                        )}
                        iconClassName="h-10 w-10"
                    />

                    {/* Content */}
                    <div className="mt-4 w-full text-center px-2">
                        <h4
                            onClick={() => onSelect(Number(attrs.id))}
                            className="font-heading font-black text-stone-900 text-sm leading-tight cursor-pointer hover:text-accent truncate"
                        >
                            {attrs.firstName}
                        </h4>
                        <p className="text-[10px] font-bold text-stone-400 uppercase tracking-widest mt-1">
                            {attrs.lastName}
                        </p>
                    </div>

                    {/* Action Buttons */}
                    <div className="mt-auto pt-4 flex items-center gap-2">
                        <button
                            onClick={() => onAdd(Number(attrs.id), attrs.firstName ?? "")}
                            className="h-8 w-8 rounded-full bg-stone-50 border border-stone-100 flex items-center justify-center text-stone-400 hover:bg-accent hover:text-white hover:border-accent transition-all shadow-sm active:scale-95"
                            title="Thêm thành viên"
                        >
                            <Plus className="h-4 w-4" />
                        </button>

                        {nodeDatum.children && nodeDatum.children.length > 0 && (
                            <button
                                onClick={(e) => { e.stopPropagation(); toggleNode(); }}
                                className={cn(
                                    "h-8 px-3 rounded-full border flex items-center gap-1 transition-all shadow-sm active:scale-95",
                                    nodeDatum.__rd3t.collapsed
                                        ? "bg-accent text-white border-accent"
                                        : "bg-white text-stone-400 border-stone-100 hover:bg-stone-50"
                                )}
                            >
                                <span className="text-[10px] font-black">{nodeDatum.children.length}</span>
                                <Link2 className={cn("h-3 w-3", nodeDatum.__rd3t.collapsed ? "rotate-45" : "")} />
                            </button>
                        )}
                    </div>
                </div>
            </foreignObject>
        </g>
    );
};
