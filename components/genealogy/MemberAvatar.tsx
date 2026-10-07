"use client";

import { cn, getAvatarSrc } from "@/lib/utils";
import { Maximize2 } from "lucide-react";
import Image from "next/image";

interface MemberAvatarProps {
    src?: string | null;
    gender?: 'male' | 'female' | 'other';
    name?: string;
    className?: string;
    iconClassName?: string; // Keep for consistency if used elsewhere, though not in current img
    onZoom?: () => void;
    showZoomIcon?: boolean;
}

export function MemberAvatar({
    src,
    gender = 'male',
    name = "",
    className,
    iconClassName,
    onZoom,
    showZoomIcon = false
}: MemberAvatarProps) {
    const avatarSrc = getAvatarSrc(src, gender);

    return (
        <div
            onClick={(e) => {
                if (onZoom) {
                    e.stopPropagation();
                    onZoom();
                }
            }}
            className={cn(
                "relative overflow-hidden shrink-0 border-2 transition-all flex items-center justify-center shadow-inner group/avatar",
                onZoom && "cursor-zoom-in hover:scale-[1.02] active:scale-95",
                gender === 'male' ? "bg-blue-50 border-blue-100 text-blue-400" : "bg-rose-50 border-rose-100 text-rose-400",
                className
            )}
        >
            <Image
                src={avatarSrc}
                alt={name}
                fill
                className="object-cover"
                sizes="128px"
            />
            {showZoomIcon && (
                <div className="absolute bottom-1/2 right-1/2 translate-x-1/2 translate-y-1/2 h-6 w-6 bg-black/40 text-white rounded-lg flex items-center justify-center backdrop-blur-[2px] border border-white/20 group-hover/avatar:bg-black/60 transition-colors pointer-events-none">
                    <Maximize2 className="h-3.5 w-3.5" />
                </div>
            )}
        </div>
    );
}
