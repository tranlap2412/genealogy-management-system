"use client";

import { cn, getAvatarSrc } from "@/lib/utils/index";
import { Eye, GitBranch } from "lucide-react";

type CompactNodeDatum = {
    __rd3t: { collapsed: boolean };
    children?: unknown[];
    attributes?: {
        id?: number | string;
        firstName?: string;
        gender?: "male" | "female" | "other";
        avatar?: string | null;
        generation?: number;
        spouses?: Array<{ firstName?: string }>;
    };
};

interface CompactNodeProps {
    nodeDatum: CompactNodeDatum;
    toggleNode: () => void;
    onSelect: (id: number) => void;
    searchTerm: string;
    hasChildren: boolean;
    isBranchRootActive: boolean;
    isBranchNodeHighlighted: boolean;
    onToggleBranch: () => void;
}

export const CompactNode = ({
    nodeDatum,
    toggleNode,
    onSelect,
    searchTerm,
    hasChildren,
    isBranchRootActive,
    isBranchNodeHighlighted,
    onToggleBranch
}: CompactNodeProps) => {
    const attrs = nodeDatum.attributes;
    if (!attrs?.id) return null;

    const isMatch = searchTerm.length > 1 && attrs.firstName && attrs.firstName.toLowerCase().includes(searchTerm.toLowerCase());
    const isHighlighted = isMatch || isBranchNodeHighlighted;
    const spouseLabel = (attrs.spouses ?? [])
        .map((s) => s.firstName?.trim())
        .filter((name): name is string => Boolean(name))
        .slice(0, 2)
        .join(" • ");
    const avatarSize = isHighlighted ? 48 : 32;
    const avatarRadius = isHighlighted ? 24 : 16;

    return (
        <g className="cursor-default">
            {/* Glow effect */}
            {isMatch && (
                <circle r={35} className="fill-accent/20 animate-pulse blur-xl" />
            )}

            <circle
                r={isHighlighted ? 28 : 18}
                className={cn(
                    "transition-all duration-500 shadow-2xl",
                    isHighlighted ? "fill-accent stroke-white stroke-2" : "fill-stone-100 stroke-stone-200 stroke-1"
                )}
            />

            <clipPath id={`avatar-clip-compact-${attrs.id}`}>
                <circle r={avatarRadius} />
            </clipPath>
            <g
                clipPath={`url(#avatar-clip-compact-${attrs.id})`}
                onClick={(e) => {
                    e.stopPropagation();
                    toggleNode();
                }}
                className="cursor-pointer"
            >
                <image
                    href={getAvatarSrc(attrs.avatar, attrs.gender)}
                    x={-avatarRadius}
                    y={-avatarRadius}
                    width={avatarSize}
                    height={avatarSize}
                    preserveAspectRatio="xMidYMid slice"
                    className="transition-all duration-500"
                />
            </g>

            <foreignObject x={-40} y={-42} width={80} height={18} className="overflow-visible pointer-events-none">
                <div className="flex justify-center">
                    <span className="rounded-full border border-stone-200/80 bg-white/90 px-2 py-0.5 text-[8px] font-bold uppercase tracking-wider text-stone-500">
                        Đời {attrs.generation ?? 1}
                    </span>
                </div>
            </foreignObject>

            {/* Float Label */}
            <foreignObject x={-82} y={isHighlighted ? 35 : 25} width={164} height={56} className="overflow-visible">
                <div className="flex flex-col items-center">
                    <div className={cn(
                        "px-2 py-0.5 rounded-full text-[10px] font-black  shadow-sm",
                        isHighlighted
                            ? "bg-accent text-white scale-110"
                            : "bg-white/80 "
                    )}
                        onClick={(e) => {
                            e.stopPropagation();
                            onSelect(Number(attrs.id));
                        }}>
                        {attrs.firstName}
                    </div>
                    {spouseLabel && (
                        <div className="mt-1 max-w-[154px] truncate rounded-full bg-linear-to-r from-pink-50 via-rose-50 to-pink-100 px-2.5 py-0.5 text-center text-[8px] font-semibold tracking-wide text-pink-600 border border-pink-200/80 shadow-sm">
                            {spouseLabel}
                        </div>
                    )}
                </div>
            </foreignObject>

            {hasChildren && (
                <foreignObject x={10} y={-22} width={24} height={24} className="overflow-visible">
                    <button
                        onClick={(e) => {
                            e.stopPropagation();
                            onToggleBranch();
                        }}
                        className={cn(
                            "flex h-4 w-4 items-center justify-center rounded-full border bg-white/95 text-stone-400 transition-colors shadow-sm",
                            isBranchRootActive ? "border-accent text-accent" : "border-stone-200 hover:border-accent/40 hover:text-accent"
                        )}
                        title="Làm sáng nhánh con"
                    >
                        <Eye className="h-2.5 w-2.5" />
                    </button>
                </foreignObject>
            )}

            {/* Simple dot for collapsed */}
            {hasChildren && nodeDatum.__rd3t.collapsed && (
                <g
                    onClick={(e) => {
                        e.stopPropagation();
                        toggleNode();
                    }}
                    className="cursor-pointer"
                >
                    <circle
                        cx={-18} cy={-18} r={6}
                        className="fill-accent stroke-white stroke-1"
                    />
                </g>
            )}
            {hasChildren && (
                <foreignObject x={-26} y={-20} width={20} height={20} className="overflow-visible pointer-events-none">
                    <div className="flex h-3.5 w-3.5 items-center justify-center rounded-full bg-gold text-white shadow-sm">
                        <GitBranch className="h-2.5 w-2.5" />
                    </div>
                </foreignObject>
            )}
        </g>
    );
};
