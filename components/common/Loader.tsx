import { cn } from "@/lib/utils/index";
import { TreeDeciduous } from "lucide-react";

interface LoaderProps {
  className?: string;
  message?: string;
  size?: "sm" | "md" | "lg";
}

export function Loader({ className, message, size = "md" }: LoaderProps) {
  const sizeClasses = {
    sm: { container: "h-8 w-8", icon: "h-3 w-3", text: "text-[10px]" },
    md: { container: "h-16 w-16", icon: "h-6 w-6", text: "text-[12px]" },
    lg: { container: "h-24 w-24", icon: "h-9 w-9", text: "text-[13px]" },
  };

  const currentSize = sizeClasses[size];

  return (
    <div className={cn("flex flex-col items-center justify-center gap-4", className)}>
      <div className="relative">
        <div className={cn(
          "rounded-full border-4 border-accent/10 border-t-accent animate-spin",
          currentSize.container
        )} />
        <TreeDeciduous className={cn(
          "absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-accent",
          currentSize.icon
        )} />
      </div>
      {message && (
        <p className={cn(
          "font-black uppercase tracking-[0.3em] text-accent/60 animate-pulse text-center",
          currentSize.text
        )}>
          {message}
        </p>
      )}
    </div>
  );
}
