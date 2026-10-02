import { cva, type VariantProps } from "class-variance-authority";
import { Loader2 } from "lucide-react";
import * as React from "react";

import { cn } from "@/lib/utils/index";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 font-semibold whitespace-nowrap transition-[color,background-color,border-color,opacity,transform] duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40 focus-visible:ring-offset-2 focus-visible:ring-offset-white disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 group",
  {
    variants: {
      variant: {
        default:
          "rounded-xl bg-accent text-white shadow-[0_4px_0_0_var(--color-accent-dark)] hover:bg-accent-dark active:translate-y-[2px] active:shadow-none",
        accent:
          "rounded-xl bg-accent text-white shadow-[0_4px_0_0_var(--color-accent-dark)] hover:bg-accent-dark active:translate-y-[2px] active:shadow-none",
        gold:
          "rounded-xl bg-gold text-white hover:brightness-105 shadow-[0_4px_0_0_rgba(0,0,0,0.25)] active:translate-y-[2px] active:shadow-none",
        tonal:
          "rounded-xl border border-accent/20 bg-accent/5 text-accent hover:border-accent/30 hover:bg-accent/10 shadow-sm active:translate-y-[1px]",
        outline:
          "rounded-xl border border-stone-200 bg-white text-stone-800 hover:bg-stone-50 shadow-sm active:translate-y-[1px]",
        ghost:
          "rounded-xl text-stone-700 hover:bg-stone-100 hover:text-stone-900 active:translate-y-[1px]",
        nav:
          "rounded-xl border border-transparent bg-transparent font-semibold text-stone-500 shadow-none hover:border-accent/15 hover:bg-accent/10 hover:text-stone-900 active:translate-y-0",
        navActive:
          "rounded-xl border border-accent-dark bg-accent font-semibold text-white shadow-[0_2px_0_0_var(--color-accent-dark)] hover:bg-accent-dark active:translate-y-0",
        secondary:
          "rounded-xl border border-stone-200 bg-stone-50 text-stone-800 hover:bg-stone-100 shadow-sm active:translate-y-[1px]",
        destructive:
          "rounded-xl bg-red-600 text-white shadow-[0_4px_0_0_#991b1b] hover:bg-red-700 active:translate-y-[2px] active:shadow-none",
      },
      size: {
        default: "h-9 sm:h-11 px-4 sm:px-6 py-2",
        sm: "h-8 sm:h-9 px-3 sm:px-4 text-[12px] sm:text-[13px] sm:text-sm",
        lg: "h-11 sm:h-12 px-6 sm:px-8 text-sm sm:text-base",
        icon: "h-9 w-9 sm:h-10 sm:w-10",
      },
      rounded: {
        none: "rounded-none",
        xl: "rounded-lg sm:rounded-xl",
        "2xl": "rounded-2xl sm:rounded-[2rem]",
        full: "rounded-full",
      }
    },
    defaultVariants: {
      variant: "default",
      size: "default",
      rounded: "xl",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
  VariantProps<typeof buttonVariants> {
  asChild?: boolean;
  loading?: boolean;
  loadingText?: React.ReactNode;
  sliding?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant,
      size,
      asChild,
      loading,
      loadingText,
      disabled,
      children,
      sliding,
      ...props
    },
    ref
  ) => {
    const classes = cn(buttonVariants({ variant, size, className }));
    const isDisabled = disabled || loading;
    const innerContent = loading ? (
      <>
        <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
        {loadingText ?? children}
      </>
    ) : (
      children
    );

    const renderContent = () => {
      if (sliding && !loading) {
        return (
          <span className="relative block overflow-hidden">
            <span className="block group-hover:-translate-y-full transition-all duration-300">
              {innerContent}
            </span>
            <span className="absolute top-full left-0 block w-full group-hover:-translate-y-full transition-all duration-300">
              {innerContent}
            </span>
          </span>
        );
      }
      return innerContent;
    };

    if (asChild && React.isValidElement(children)) {
      const child = children as React.ReactElement<{
        className?: string;
        "aria-disabled"?: boolean;
        tabIndex?: number;
      }>;
      return React.cloneElement(child, {
        className: cn(classes, child.props?.className),
        "aria-disabled": isDisabled || undefined,
        tabIndex: isDisabled ? -1 : child.props?.tabIndex,
      });
    }

    return (
      <button ref={ref} className={classes} disabled={isDisabled} {...props}>
        {renderContent()}
      </button>
    );
  }
);
Button.displayName = "Button";

export { Button, buttonVariants };
