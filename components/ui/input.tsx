import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils/index";
import * as React from "react";

export interface InputProps
  extends React.InputHTMLAttributes<HTMLInputElement> {
  error?: boolean;
  helperText?: React.ReactNode;
  errorText?: React.ReactNode;
  startIcon?: React.ReactNode;
  endIcon?: React.ReactNode;
  endIconButtonProps?: Omit<
    React.ButtonHTMLAttributes<HTMLButtonElement>,
    "type" | "children"
  >;
  label?: string;
  iconClassName?: string;
  inputWrapperClassName?: string;
  containerClassName?: string;
  messageClassName?: string;
}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  (
    {
      className,
      type,
      error,
      helperText,
      errorText,
      startIcon,
      endIcon,
      endIconButtonProps,
      label,
      iconClassName,
      inputWrapperClassName,
      containerClassName,
      messageClassName,
      ...props
    },
    ref
  ) => {
    const message = error ? (errorText ?? helperText) : helperText;
    const messageId = props.id ? `${props.id}__message` : undefined;

    const baseInput = (
      <input
        type={type}
        className={cn(
          "flex h-11 w-full px-5 text-sm font-medium placeholder:text-stone-500 placeholder:font-normal",
          "rounded-xl border border-stone-200 bg-stone-50/50 text-stone-900 transition-all duration-200 disabled:cursor-not-allowed disabled:opacity-50",
          "hover:bg-white hover:border-stone-300 focus-visible:outline-none focus:ring-4 focus:ring-accent/10 focus:border-accent focus:bg-white",
          startIcon ? "pl-12" : null,
          endIcon ? "pr-12" : null,
          error
            ? "border-red-200 focus-visible:border-red-400 focus-visible:ring-red-50"
            : null,
          className
        )}
        aria-invalid={error || props["aria-invalid"] ? true : undefined}
        aria-describedby={message && messageId ? messageId : props["aria-describedby"]}
        ref={ref}
        {...props}
      />
    );

    const inputEl =
      startIcon || endIcon ? (
        <div className={cn("relative", inputWrapperClassName)}>
          {startIcon ? (
            <span className={cn("pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-stone-500 transition-colors group-focus-within:text-accent", iconClassName)}>
              {startIcon}
            </span>
          ) : null}
          {baseInput}
          {endIcon ? (
            endIconButtonProps ? (
              <button
                type="button"
                className={cn(
                  "absolute right-3 top-1/2 -translate-y-1/2 rounded-xl p-2 text-stone-500 transition hover:bg-stone-100 hover:text-stone-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/25",
                  iconClassName
                )}
                {...endIconButtonProps}
              >
                {endIcon}
              </button>
            ) : (
              <span className={cn("pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-stone-500", iconClassName)}>
                {endIcon}
              </span>
            )
          ) : null}
        </div>
      ) : (
        baseInput
      );

    return (
      <div className={cn("space-y-1.5", containerClassName)}>
        {label && (
          <Label className="vn-label ml-1">
            {label}
          </Label>
        )}
        {inputEl}
        {message ? (
          <p
            id={messageId}
            className={cn("text-[12px] font-bold ml-1 mt-1", error ? "text-red-500" : "text-stone-500", messageClassName)}
          >
            {message}
          </p>
        ) : null}
      </div>
    );
  }
);
Input.displayName = "Input";

export { Input };
