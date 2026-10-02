import { cn } from "@/lib/utils/index";
import * as React from "react";

export interface BadgeProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: "default" | "gold" | "success" | "destructive" | "outline";
}

function Badge({ className, variant = "default", ...props }: BadgeProps) {
  const variants = {
    default: "bg-stone-900 text-stone-50 shadow-sm",
    gold: "bg-gold text-white shadow-sm shadow-gold/20",
    success: "bg-emerald text-emerald-50 shadow-sm shadow-emerald/20",
    destructive: "bg-red-600 text-white shadow-sm shadow-red-200/50",
    outline: "border border-stone-200 text-stone-600 bg-white shadow-sm",
  };
  return (
    <div
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-black uppercase tracking-widest transition-all duration-300 active:scale-95",
        variants[variant],
        className
      )}
      {...props}
    />
  );
}

export { Badge };
