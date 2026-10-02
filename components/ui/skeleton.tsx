import * as React from "react";

import { cn } from "@/lib/utils/index";

export type SkeletonProps = React.HTMLAttributes<HTMLDivElement>;

function Skeleton({ className, ...props }: SkeletonProps) {
  return <div className={cn("animate-pulse rounded-xl bg-wood/15", className)} {...props} />;
}

export { Skeleton };

