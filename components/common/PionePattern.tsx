"use client";

import { cn } from "@/lib/utils";

interface PionePatternProps {
  className?: string;
  opacity?: number;
  size?: number | string;
  variant?: "pattern" | "single";
  position?: string;
}

/**
 * Watermark logo (logo header /logo-row.png) — thay logo Pione cũ.
 */
export function PionePattern({
  className,
  opacity = 0.05,
  size,
  variant = "single",
  position = "center",
}: PionePatternProps) {
  const isSingle = variant === "single";

  return (
    <div
      className={cn("absolute inset-0 pointer-events-none", className)}
      aria-hidden
      style={{
        backgroundImage: "url(/logo-row.png)",
        backgroundSize: size
          ? typeof size === "number"
            ? `${size}px`
            : size
          : isSingle
            ? "min(42%, 280px)"
            : "120px",
        backgroundRepeat: isSingle ? "no-repeat" : "repeat",
        backgroundPosition: position,
        opacity,
      }}
    />
  );
}
