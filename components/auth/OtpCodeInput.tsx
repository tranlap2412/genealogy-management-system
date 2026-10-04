"use client";

import { cn } from "@/lib/utils/index";
import { useEffect, useMemo, useRef } from "react";

type OtpCodeInputProps = {
  value: string;
  onChange: (nextValue: string) => void;
  autoFocus?: boolean;
  disabled?: boolean;
  className?: string;
};

export function OtpCodeInput({
  value,
  onChange,
  autoFocus = false,
  disabled = false,
  className,
}: OtpCodeInputProps) {
  const inputRefs = useRef<Array<HTMLInputElement | null>>([]);
  const digits = useMemo(() => {
    const next = Array(6).fill("");
    const normalized = String(value ?? "").replace(/\D/g, "").slice(0, 6);
    for (let i = 0; i < normalized.length; i += 1) next[i] = normalized[i];
    return next;
  }, [value]);

  useEffect(() => {
    if (!autoFocus) return;
    const id = window.setTimeout(() => inputRefs.current[0]?.focus(), 30);
    return () => window.clearTimeout(id);
  }, [autoFocus]);

  const updateDigits = (nextDigits: string[]) => {
    onChange(nextDigits.join("").replace(/\D/g, "").slice(0, 6));
  };

  const handleChange = (index: number, rawValue: string) => {
    const numeric = rawValue.replace(/\D/g, "");
    if (!numeric) {
      const nextDigits = [...digits];
      nextDigits[index] = "";
      updateDigits(nextDigits);
      return;
    }

    const nextDigits = [...digits];
    for (let i = 0; i < numeric.length && index + i < 6; i += 1) {
      nextDigits[index + i] = numeric[i];
    }
    updateDigits(nextDigits);

    const nextIndex = Math.min(index + numeric.length, 5);
    inputRefs.current[nextIndex]?.focus();
    inputRefs.current[nextIndex]?.select();
  };

  const handleKeyDown = (index: number, event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Backspace" && !digits[index] && index > 0) {
      event.preventDefault();
      inputRefs.current[index - 1]?.focus();
      return;
    }

    if (event.key === "ArrowLeft" && index > 0) {
      event.preventDefault();
      inputRefs.current[index - 1]?.focus();
      return;
    }

    if (event.key === "ArrowRight" && index < 5) {
      event.preventDefault();
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handlePaste = (event: React.ClipboardEvent<HTMLDivElement>) => {
    const pasted = event.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);
    if (!pasted) return;
    event.preventDefault();
    const nextDigits = Array(6).fill("");
    for (let i = 0; i < pasted.length; i += 1) nextDigits[i] = pasted[i];
    updateDigits(nextDigits);
    const lastIndex = Math.max(0, pasted.length - 1);
    inputRefs.current[lastIndex]?.focus();
    inputRefs.current[lastIndex]?.select();
  };

  return (
    <div className={className}>
      <div
        className={cn("mx-auto py-4 grid justify-items-center justify-center w-full max-w-[280px] sm:max-w-[340px] grid-cols-6 gap-2 sm:gap-2.5")}
        onPaste={handlePaste}
      >
        {digits.map((digit, index) => (
          <input
            key={index}
            ref={(el) => {
              inputRefs.current[index] = el;
            }}
            type="text"
            inputMode="numeric"
            autoComplete={index === 0 ? "one-time-code" : "off"}
            pattern="[0-9]*"
            maxLength={1}
            value={digit}
            disabled={disabled}
            onChange={(event) => handleChange(index, event.target.value)}
            onKeyDown={(event) => handleKeyDown(index, event)}
            onFocus={(event) => event.currentTarget.select()}
            aria-label={`OTP ${index + 1}`}
            className="aspect-square w-full max-w-14 min-w-0 rounded-2xl border-2 border-stone-100 bg-stone-50/80 p-0 text-center font-heading text-xl font-bold text-stone-900 shadow-[0_2px_10px_-4px_rgba(0,0,0,0.05),_inset_0_2px_4px_rgba(255,255,255,0.7)] outline-none transition-all duration-300 hover:border-accent/40 hover:bg-white hover:shadow-[0_8px_20px_-8px_rgba(98,63,39,0.15)] focus-visible:border-accent focus-visible:bg-white focus-visible:ring-4 focus-visible:ring-accent/15 focus-visible:shadow-[0_12px_24px_-8px_rgba(98,63,39,0.25)] disabled:cursor-not-allowed disabled:opacity-50"
          />
        ))}
      </div>
    </div>
  );
}

