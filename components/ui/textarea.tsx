import { cn } from "@/lib/utils/index";
import * as React from "react";

export interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  error?: boolean;
  label?: string;
  errorText?: string;
}

const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(({ className, error, label, errorText, ...props }, ref) => {
  return (
    <div className="space-y-1.5 flex flex-col">
      {label && (
        <label className="text-[12px] font-bold text-stone-500 uppercase tracking-[0.18em] ml-1 block">
          {label}
        </label>
      )}
      <textarea
        ref={ref}
        className={cn(
          "flex min-h-32 w-full resize-none rounded-2xl border border-stone-200 bg-stone-50/50 px-5 py-4 text-base font-medium text-stone-900 placeholder:text-stone-500 placeholder:font-normal",
          "transition-all duration-200",
          "hover:bg-white hover:border-stone-300 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-accent/10 focus-visible:border-accent focus-visible:bg-white",
          "disabled:cursor-not-allowed disabled:opacity-50",
          error
            ? "border-red-200 focus-visible:border-red-400 focus-visible:ring-red-50"
            : null,
          className
        )}
        {...props}
      />
      {error && errorText && (
        <p className="text-[12px] font-bold text-red-500 ml-1 mt-1">{errorText}</p>
      )}
    </div>
  );
});

Textarea.displayName = "Textarea";

export { Textarea };
