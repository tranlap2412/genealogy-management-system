"use client";

import { VietnamExplorerMap34 } from "@/components/shared/vietnam-map-34";

interface ExplorerMapProps {
    className?: string;
    activeClanId?: string;
}

export function VietnamExplorerMap(props: ExplorerMapProps) {
    return <VietnamExplorerMap34 {...props} />;
}
