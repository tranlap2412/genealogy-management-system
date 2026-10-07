"use client";

import { VietnamMap34 } from "@/components/shared/vietnam-map-34";
import type { ProvinceData } from "@/components/shared/vietnam-map-34";

export { type ProvinceData, type MemberMarker } from "@/components/shared/vietnam-map-34";

interface MapProps {
    data: ProvinceData[];
    className?: string;
    activeProvinceId?: string | null;
    onProvinceClick?: (id: string | null) => void;
}

export function VietnamMap(props: MapProps) {
    return <VietnamMap34 {...props} />;
}
