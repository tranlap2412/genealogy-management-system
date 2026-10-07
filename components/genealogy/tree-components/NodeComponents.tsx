"use client";

import { Button } from "@/components/ui/button";
import { cn, getAvatarSrc } from "@/lib/utils";
import { Eye, GitBranch, Link2, ShieldCheck, User } from "lucide-react";
import Image from "next/image";
import React from "react";
import { Spouse, TreeNodeMember } from "../GenealogyTreeView";

export const NODE_LAYOUT = {
    PADDING: 12,
    GAP: 8,
    CARD: {
        SINGLE_WIDTH: 260,
        COUPLE_WIDTH: 310,
        BASE_HEIGHT: 210,
        HEIGHT_SPOUSE_2: 250,
        HEIGHT_SPOUSE_MAX: 290,
    },
    AVATAR: {
        SINGLE_SIZE: 80,
        COUPLE_SIZE: 70,
        OVERLAP: -32,
    }
};

export const NodeBackground = React.memo(({ width, height, isMatch, branchIndex }: { width: number; height: number; isMatch: boolean; branchIndex?: number }) => {
    const getBranchStyles = (index?: number) => {
        if (isMatch) return "bg-amber-50 border-2 border-amber-500";

        const colors = [
            "bg-white border-stone-200",
            "bg-emerald-50 border-emerald-200",
            "bg-orange-50 border-orange-200",
            "bg-blue-50 border-blue-200",
            "bg-purple-50 border-purple-200",
            "bg-rose-50 border-rose-200",
        ];


        return cn(colors[(index || 0) % colors.length], "border");
    };

    return (
        <foreignObject x={-width / 2} y={-70} width={width} height={height} style={{ pointerEvents: "none" }}>
            <div className={cn(
                "w-full h-full rounded-[2rem] transition-all duration-300",
                getBranchStyles(branchIndex)
            )} />
        </foreignObject>
    );
});

NodeBackground.displayName = "NodeBackground";

export const GenerationBadge = React.memo(({ width, member }: { width: number; member: TreeNodeMember }) => (
    <g transform={`translate(${-width / 2}, -82)`}>
        <foreignObject x={0} y={0} width={width} height={30} style={{ pointerEvents: "none" }}>
            <div className="flex items-center justify-center">
                <div className="flex items-center gap-1.5 px-3.5 py-1 bg-accent text-white rounded-xl text-[11px] font-bold uppercase tracking-widest border border-white/20 whitespace-nowrap" style={{ color: 'white' }}>
                    {member.otherParentName && (
                        <span className="border-r border-white/20 pr-1.5 mr-0.5">{member.otherParentName}</span>
                    )}
                    <span>Thế hệ {typeof member.generation === 'number' ? member.generation : ''}</span>
                </div>
            </div>
        </foreignObject>
    </g>
));

GenerationBadge.displayName = "GenerationBadge";

export const GitBranchBadge = React.memo(({ centerX, hasChildren }: { centerX: number; hasChildren: boolean }) => {
    if (!hasChildren) return null;
    return (
        <g transform={`translate(${-centerX - 4}, -82)`}>
            <foreignObject x={0} y={0} width={36} height={36} style={{ pointerEvents: "none" }}>
                <div className="flex items-center justify-center w-9 h-9 bg-gold text-white rounded-2xl border border-white">
                    <GitBranch className="w-4.5 h-4.5" />
                </div>
            </foreignObject>
        </g>
    );
});

GitBranchBadge.displayName = "GitBranchBadge";

export const BranchHighlightButton = React.memo(({
    centerX,
    hasChildren,
    isActive,
    onToggle,
}: {
    centerX: number;
    hasChildren: boolean;
    isActive: boolean;
    onToggle: () => void;
}) => {
    if (!hasChildren) return null;

    return (
        <g transform={`translate(${centerX - 32}, -82)`}>
            <foreignObject x={0} y={0} width={36} height={36}>
                <button
                    type="button"
                    className={cn(
                        "flex items-center justify-center w-9 h-9 rounded-2xl border transition-colors",
                        isActive
                            ? "bg-accent text-white border-accent"
                            : "bg-white/90 text-stone-600 border-stone-200 hover:bg-stone-100"
                    )}
                    onClick={(e) => {
                        e.stopPropagation();
                        onToggle();
                    }}
                    aria-label={isActive ? "Tắt làm sáng nhánh con" : "Làm sáng nhánh con"}
                    title={isActive ? "Tắt làm sáng nhánh con" : "Làm sáng nhánh con"}
                >
                    <Eye className="w-4 h-4" />
                </button>
            </foreignObject>
        </g>
    );
});

BranchHighlightButton.displayName = "BranchHighlightButton";

export const AvatarSet = React.memo(({ width, member, spouses, isMatch, onSpouseClick, onNodeClick }: { width: number; member: TreeNodeMember; spouses: Spouse[]; isMatch: boolean; onSpouseClick: (id: number) => void, onNodeClick?: () => void }) => {
    const spouseCount = spouses.length;
    const isSingle = spouseCount === 0;

    return (
        <g transform={`translate(${-width / 2}, -50)`}>
            <foreignObject x={0} y={0} width={width} height={isSingle ? 80 : 70}>
                <div className="flex items-center justify-center -space-x-8">
                    <div
                        className={cn(
                            "rounded-2xl bg-stone-50 border-2 border-white flex items-center justify-center cursor-pointer",
                            isSingle ? "w-20 h-20" : "w-16 h-16",
                            isMatch && "ring-2 ring-amber-500"
                        )}
                        onClick={(e) => { e.stopPropagation(); onNodeClick?.(); }}
                    >
                        <Image
                            src={getAvatarSrc(member.avatar, member.gender)}
                            alt={member.firstName}
                            width={isSingle ? 80 : 70}
                            height={isSingle ? 80 : 70}
                            className="w-full h-full rounded-2xl object-cover"
                        />
                    </div>
                    {spouses.slice(0, 4).map((s) => (
                        <div
                            key={s.id}
                            onClick={(e) => { e.stopPropagation(); onSpouseClick(Number(s.id)); }}
                            className="w-16 h-16 rounded-2xl bg-white border-2 border-white flex items-center justify-center cursor-pointer"
                        >
                            <Image
                                src={getAvatarSrc(s.avatar, s.gender || (member.gender === 'male' ? 'female' : 'male'))}
                                alt="Spouse"
                                width={70}
                                height={70}
                                className="w-full h-full rounded-2xl object-cover"
                            />
                        </div>
                    ))}
                </div>
            </foreignObject>
        </g>
    );
});

AvatarSet.displayName = "AvatarSet";

export const IdentityLabels = React.memo(({ width, member, spouses, isMatch }: { width: number; member: TreeNodeMember; spouses: Spouse[]; isMatch: boolean }) => {
    const isSingle = spouses.length === 0;

    const getNameSizeClass = (name: string) => {
        const len = name.length;
        if (len > 22) return "text-[15px] leading-normal";
        if (len > 18) return "text-[16px] leading-normal";
        if (len > 14) return "text-[18px] leading-snug";
        return "text-[20px] leading-snug";
    };

    return (
        <g transform={`translate(${-width / 2 + 5}, ${isSingle ? 45 : 25})`}>
            <foreignObject x={0} y={0} width={width - 10} height={isSingle ? 80 : 60} style={{ pointerEvents: "none", overflow: "visible" }}>
                <div className="flex flex-col items-center gap-0.5 px-1 w-full justify-center">
                    <div className="flex items-center gap-1.5 justify-center w-full px-2">
                        <h4 className={cn(
                            "font-bold uppercase text-stone-900 text-center truncate py-0.5",
                            getNameSizeClass(member.firstName),
                            isMatch && "text-amber-600"
                        )}>
                            {member.firstName}
                        </h4>
                        <div className="flex items-center gap-0.5 shrink-0">
                            {member.isVerified && <ShieldCheck className="w-4 h-4 text-emerald-600" />}
                            {member.isLinked && <Link2 className="w-4 h-4 text-emerald-600" />}
                        </div>
                    </div>
                    {spouses.length > 0 && (
                        <p className="text-[11px] text-stone-500 font-bold uppercase pt-0.5 tracking-widest truncate w-full text-center px-4">
                            & {spouses.length === 1 ? spouses[0].firstName : `${spouses.length} Phu nhân`}
                        </p>
                    )}
                </div>
            </foreignObject>
        </g>
    );
});

IdentityLabels.displayName = "IdentityLabels";

export const ActionButtons = React.memo(({
    width,
    member,
    spouses,
    onMemberClick
}: {
    width: number;
    member: TreeNodeMember;
    spouses: Spouse[];
    onMemberClick: (id: number) => void;
}) => {
    const centerX = width / 2;
    const { PADDING, GAP } = NODE_LAYOUT;
    const singleWidth = width - (PADDING * 2);
    const doubleWidth = (singleWidth - GAP) / 2;

    if (spouses.length === 0) {
        return (
            <g transform={`translate(${-centerX + PADDING}, 92)`}>
                <foreignObject x={0} y={0} width={singleWidth} height={36} style={{ pointerEvents: "none" }}>
                    <Button
                        variant="accent"
                        size="sm"
                        rounded="full"
                        className="w-full h-9 gap-1.5 border border-white/20 shadow-md"
                    >
                        <User className="w-3.5 h-3.5" /> Xem hồ sơ
                    </Button>
                </foreignObject>
                <rect
                    x={0} y={0} width={singleWidth} height={36}
                    fill="transparent" stroke="none" className="cursor-pointer"
                    onClick={(e) => { e.stopPropagation(); onMemberClick(Number(member.id)); }}
                />
            </g>
        );
    }

    if (spouses.length === 1) {
        return (
            <g transform={`translate(${-centerX + PADDING}, 92)`}>
                {[member, spouses[0]].map((m, i) => (
                    <g key={m.id} transform={`translate(${i * (doubleWidth + GAP)}, 0)`}>
                        <foreignObject x={0} y={0} width={doubleWidth} height={38} style={{ pointerEvents: "none" }}>
                            <Button
                                variant="accent"
                                size="sm"
                                rounded="full"
                                className="w-full h-8 px-1 text-[10px] border border-white/20 shadow-sm overflow-hidden"
                            >
                                <span className="truncate block w-full text-[11px] text-center leading-normal pt-0.5">{m.firstName}</span>
                            </Button>
                        </foreignObject>
                        <rect
                            x={0} y={0} width={doubleWidth} height={38}
                            fill="transparent" stroke="none" className="cursor-pointer"
                            onClick={(e) => { e.stopPropagation(); onMemberClick(Number(m.id)); }}
                        />
                    </g>
                ))}
            </g>
        );
    }

    return (
        <g transform={`translate(${-centerX + PADDING}, 90)`}>
            <g>
                <foreignObject x={0} y={0} width={singleWidth} height={38} style={{ pointerEvents: "none" }}>
                    <Button variant="accent" size="sm" rounded="full" className="w-full h-9 px-1 border border-white/20 shadow-md overflow-hidden">
                        <span className="truncate block w-full text-center leading-normal pt-0.5">{member.firstName}</span>
                    </Button>
                </foreignObject>
                <rect
                    x={0} y={0} width={singleWidth} height={38}
                    fill="transparent" stroke="none" className="cursor-pointer"
                    onClick={(e) => { e.stopPropagation(); onMemberClick(Number(member.id)); }}
                />
            </g>
            <g transform="translate(0, 42)">
                {spouses.slice(0, 2).map((s, idx) => (
                    <g key={s.id} transform={`translate(${idx * (doubleWidth + GAP)}, 0)`}>
                        <foreignObject x={0} y={0} width={doubleWidth} height={38} style={{ pointerEvents: "none" }}>
                            <Button variant="accent" size="sm" rounded="full" className="w-full h-8 px-1 text-[10px] border border-white/20 shadow-sm overflow-hidden">
                                <span className="truncate block w-full text-center leading-normal pt-0.5">{s.firstName}</span>
                            </Button>
                        </foreignObject>
                        <rect
                            x={0} y={0} width={doubleWidth} height={38}
                            fill="transparent" stroke="none" className="cursor-pointer"
                            onClick={(e) => { e.stopPropagation(); onMemberClick(Number(s.id)); }}
                        />
                    </g>
                ))}
            </g>
            {spouses.length > 2 && (
                <g transform={`translate(${(singleWidth - doubleWidth) / 2}, 84)`}>
                    <foreignObject x={0} y={0} width={doubleWidth} height={38} style={{ pointerEvents: "none" }}>
                        <Button variant="accent" size="sm" rounded="full" className="w-full h-8 px-1 text-[10px] border border-white/20 shadow-sm overflow-hidden">
                            <span className="truncate block w-full text-center leading-normal pt-0.5">{spouses[2].firstName}</span>
                        </Button>
                    </foreignObject>
                    <rect
                        x={0} y={0} width={doubleWidth} height={38}
                        fill="transparent" stroke="none" className="cursor-pointer"
                        onClick={(e) => { e.stopPropagation(); onMemberClick(Number(spouses[2].id)); }}
                    />
                </g>
            )}
        </g>
    );
});

ActionButtons.displayName = "ActionButtons";
