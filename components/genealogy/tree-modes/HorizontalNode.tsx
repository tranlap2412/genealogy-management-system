"use client";

import { cn } from "@/lib/utils/index";
import { Plus } from "lucide-react";
import { MemberAvatar } from "../MemberAvatar";

type HorizontalNodeDatum = {
    attributes?: {
        id?: number | string;
        firstName?: string;
        lastName?: string;
        gender?: "male" | "female" | "other";
        avatar?: string | null;
    };
};

interface HorizontalNodeProps {
    nodeDatum: HorizontalNodeDatum;
    onSelect: (id: number) => void;
    onAdd: (id: number, name: string) => void;
    searchTerm: string;
}

export const HorizontalNode = ({ nodeDatum, onSelect, onAdd, searchTerm }: HorizontalNodeProps) => {
    const attrs = nodeDatum.attributes;
    if (!attrs?.id) return null;

    const isMatch = searchTerm.length > 1 && attrs.firstName && attrs.firstName.toLowerCase().includes(searchTerm.toLowerCase());

    return (
        <g>
            <foreignObject x={0} y={-45} width={260} height={100} className="overflow-visible">
                <div
                    onClick={() => onSelect(Number(attrs.id))}
                    className={cn(
                        "group relative flex flex-col pt-3 pb-3 px-4 rounded-xl rounded-tl-none border-2 transition-all duration-300 cursor-pointer shadow-lg hover:shadow-xl",
                        isMatch ? "bg-amber-50 border-accent" : "bg-white border-stone-100",
                        "hover:-translate-y-1"
                    )}
                >
                    {/* Folder Tab */}
                    <div className={cn(
                        "absolute -top-6 left-[-2px] h-6 w-24 rounded-t-xl border-x-2 border-t-2 transition-colors",
                        isMatch ? "bg-amber-100 border-accent" : "bg-stone-50 border-stone-100"
                    )}>
                        <div className="flex items-center px-3 h-full">
                            <span className="text-[8px] font-black uppercase tracking-widest text-stone-400">
                                ID: {attrs.id}
                            </span>
                        </div>
                    </div>

                    <div className="flex items-center gap-3">
                        <MemberAvatar
                            src={attrs.avatar}
                            gender={attrs.gender}
                            name={attrs.firstName}
                            className="h-12 w-12 rounded-lg"
                            iconClassName="h-6 w-6"
                        />

                        <div className="flex-1 min-w-0">
                            <h4 className="font-heading font-black text-stone-900 text-[13px] truncate group-hover:text-accent transition-colors leading-tight">
                                {attrs.firstName}
                            </h4>
                            <p className="text-[10px] font-bold text-stone-400 uppercase tracking-widest truncate mt-0.5">
                                {attrs.lastName}
                            </p>
                        </div>

                        <button
                            onClick={(e) => { e.stopPropagation(); onAdd(Number(attrs.id), attrs.firstName ?? ""); }}
                            className="h-8 w-8 rounded-full bg-stone-50 border border-stone-100 flex items-center justify-center text-stone-400 hover:bg-accent hover:text-white hover:border-accent transition-all shadow-sm active:scale-95"
                        >
                            <Plus className="h-4 w-4" />
                        </button>
                    </div>
                </div>
            </foreignObject>
        </g>
    );
};
