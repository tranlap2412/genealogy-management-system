"use client";

import { Check, ChevronsUpDown, Search } from "lucide-react";
import * as React from "react";

import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils/index";
import { Label } from "./label";

export type ComboboxOption = { label: string; value: string };

export type ComboboxProps = {
  options: ComboboxOption[];
  value: string | null;
  onValueChange: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
  triggerClassName?: string;
  searchPlaceholder?: string;
  emptyText?: string;
  error?: boolean;
  id?: string;
  label?: string;
  "aria-invalid"?: boolean;
  "aria-describedby"?: string;
};

export function Combobox({
  options,
  value,
  onValueChange,
  placeholder = "Chọn...",
  disabled,
  triggerClassName,
  searchPlaceholder = "Tìm kiếm...",
  emptyText = "Không tìm thấy kết quả.",
  error,
  id,
  label,
  "aria-invalid": ariaInvalid,
  "aria-describedby": ariaDescribedBy,
}: ComboboxProps) {
  const [open, setOpen] = React.useState(false);
  const [search, setSearch] = React.useState("");

  const selectedOption = React.useMemo(() => {
    if (!value) return null;
    return options.find((o) => o.value === value) || null;
  }, [options, value]);

  const filteredOptions = React.useMemo(() => {
    if (!search) return options;
    const lowerSearch = search.toLowerCase();
    return options.filter((o) =>
      o.label.toLowerCase().includes(lowerSearch) ||
      o.value.toLowerCase().includes(lowerSearch)
    );
  }, [options, search]);

  // Reset search when opening
  React.useEffect(() => {
    if (open) setSearch("");
  }, [open]);

  const trigger = (
    <div className="space-y-1.5 flex flex-col w-full">
      {label && (
        <Label className="uppercase tracking-widest">
          {label}
        </Label>
      )}
      <Button
        type="button"
        variant="ghost"
        id={id}
        disabled={disabled}
        role="combobox"
        aria-expanded={open}
        aria-invalid={ariaInvalid}
        aria-describedby={ariaDescribedBy}
        className={cn(
          "flex h-11 w-full items-center justify-between px-5 text-sm font-medium",
          "rounded-xl sm:rounded-2xl border border-stone-200 bg-stone-50/50 text-stone-900 transition-all duration-200 disabled:cursor-not-allowed disabled:opacity-50",
          "hover:bg-white hover:border-stone-300 focus-visible:outline-none focus:ring-2 focus:ring-accent/20 focus:border-accent focus:bg-white data-[state=open]:border-accent",
          error ? "border-red-200 focus:border-red-400 focus:ring-red-50" : null,
          triggerClassName
        )}
      >
        <span className={cn("truncate", !selectedOption && "text-stone-500")}>
          {selectedOption ? selectedOption.label : placeholder}
        </span>
        <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 text-stone-500 opacity-60" />
      </Button>
    </div>
  );

  const content = (
    <div className="flex flex-col h-full bg-white text-stone-900">
      <div className="flex items-center border-b border-stone-100 px-3 py-2 gap-2">
        <Search className="h-4 w-4 text-stone-400" />
        <input
          className="flex h-9 w-full bg-transparent py-3 text-sm outline-none placeholder:text-stone-400 disabled:cursor-not-allowed disabled:opacity-50"
          placeholder={searchPlaceholder}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          autoFocus
        />
      </div>
      <div className="max-h-[min(55vh,360px)] sm:max-h-[min(60vh,400px)] overflow-y-auto p-1.5 custom-scrollbar">
        {filteredOptions.length === 0 ? (
          <div className="py-6 text-center text-sm text-stone-500 italic">
            {emptyText}
          </div>
        ) : (
          <div className="grid gap-0.5">
            {filteredOptions.map((option) => (
              <button
                key={option.value}
                type="button"
                className={cn(
                  "relative flex w-full cursor-pointer select-none items-center rounded-xl py-2.5 px-3 text-sm font-medium outline-none transition-colors",
                  "hover:bg-stone-100 active:bg-stone-200",
                  value === option.value ? "bg-stone-50 text-accent" : "text-stone-900"
                )}
                onClick={() => {
                  onValueChange(option.value);
                  setOpen(false);
                }}
              >
                <div className="flex items-center justify-between w-full">
                  <span>{option.label}</span>
                  {value === option.value && (
                    <Check className="h-4 w-4 text-accent" />
                  )}
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        {trigger}
      </PopoverTrigger>

      <PopoverContent
        className="z-2147483001 w-(--radix-popover-trigger-width) max-w-[95vw] rounded-3xl border border-stone-200 bg-white p-0 shadow-xl overflow-hidden"
        align="start"
        sideOffset={6}
        collisionPadding={12}
      >
        {content}
      </PopoverContent>
    </Popover>
  );
}
