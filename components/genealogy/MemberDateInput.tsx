"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cn } from "@/lib/utils/index";
import { Calendar as CalendarIcon } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";

interface MemberDateInputProps {
    value: string; // YYYY-MM-DD
    onChange: (val: string) => void;
    className?: string;
    label?: string;
    error?: boolean;
}

export function MemberDateInput({
    value,
    onChange,
    className,
    label,
    error
}: MemberDateInputProps) {
    const [displayValue, setDisplayValue] = useState("");
    const displayValueRef = useRef(displayValue);

    useEffect(() => {
        displayValueRef.current = displayValue;
    }, [displayValue]);

    // Calendar state
    const [calDate, setCalDate] = useState(new Date());

    // Sync internal YYYY-MM-DD to display DD/MM/YYYY
    useEffect(() => {
        const frameIds: number[] = [];

        if (value && value.includes("-")) {
            const [y, m, d] = value.split("-");
            const rawDigits = `${d.padStart(2, "0")}${m.padStart(2, "0")}${y}`;
            const nextDisplay = `${d.padStart(2, "0")} / ${m.padStart(2, "0")} / ${y}`;
            if (rawDigits !== displayValueRef.current.replace(/\D/g, "")) {
                const frameId = window.requestAnimationFrame(() => {
                    setDisplayValue(nextDisplay);
                });
                frameIds.push(frameId);
            }

            const newDate = new Date(Number(y), Number(m) - 1, 1);
            if (!isNaN(newDate.getTime())) {
                const frameId = window.requestAnimationFrame(() => {
                    setCalDate(newDate);
                });
                frameIds.push(frameId);
            }
        } else if (!value) {
            const frameId = window.requestAnimationFrame(() => {
                setDisplayValue("");
            });
            frameIds.push(frameId);
        }

        return () => {
            frameIds.forEach((id) => window.cancelAnimationFrame(id));
        };
    }, [value]);

    const formatAndEmit = (raw: string) => {
        const digits = raw.replace(/\D/g, "");
        let formatted = "";

        if (digits.length > 0) {
            formatted += digits.substring(0, 2);
            if (digits.length >= 2) {
                formatted += " / ";
                formatted += digits.substring(2, 4);
                if (digits.length >= 4) {
                    formatted += " / ";
                    formatted += digits.substring(4, 8);
                }
            }
        }

        setDisplayValue(formatted);

        if (digits.length === 8) {
            const d = digits.substring(0, 2);
            const m = digits.substring(2, 4);
            const y = digits.substring(4, 8);
            onChange(`${y}-${m}-${d}`);
        } else if (digits.length === 0) {
            onChange("");
        }
    };

    const handleDateSelect = (d: number, m: number, y: number) => {
        const sD = String(d).padStart(2, "0");
        const sM = String(m + 1).padStart(2, "0");
        const sY = String(y);
        setDisplayValue(`${sD} / ${sM} / ${sY}`);
        onChange(`${sY}-${sM}-${sD}`);
    };

    const calendarGrid = useMemo(() => {
        const m = calDate.getMonth();
        const y = calDate.getFullYear();
        if (isNaN(m) || isNaN(y)) return [];
        const totalDays = new Date(y, m + 1, 0).getDate();
        const startOffset = new Date(y, m, 1).getDay();
        const days = [];
        for (let i = 0; i < startOffset; i++) days.push(null);
        for (let i = 1; i <= totalDays; i++) days.push(i);
        return days;
    }, [calDate]);

    const monthsLabel = [
        "Tháng 1", "Tháng 2", "Tháng 3", "Tháng 4", "Tháng 5", "Tháng 6",
        "Tháng 7", "Tháng 8", "Tháng 9", "Tháng 10", "Tháng 11", "Tháng 12"
    ];

    const years = useMemo(() => {
        const currentYear = new Date().getFullYear();
        return Array.from({ length: 250 }, (_, i) => String(currentYear - i));
    }, []);

    return (
        <div className={cn("space-y-2", className)}>
            <div className="flex items-center gap-2">
                <div className={cn(
                    "flex-1 flex items-center bg-white rounded-xl border transition-all shadow-sm h-11 pr-2 group focus-within:ring-2 focus-within:ring-accent/20 focus-within:border-accent",
                    error ? "border-red-200 bg-red-50/10" : "border-stone-200"
                )}>
                    <Input
                        placeholder="DD / MM / YYYY"
                        value={displayValue}
                        onChange={(e) => formatAndEmit(e.target.value)}
                        className="h-full border-none bg-transparent font-medium text-stone-900 placeholder:text-stone-400 focus-visible:ring-0 shadow-none text-sm p-0 flex-1 pl-4 tracking-wider"
                    />
                </div>

                <Popover>
                    <PopoverTrigger asChild>
                        <Button
                            variant="ghost"
                            size="icon"
                            className="h-11 w-11 rounded-xl bg-white border border-stone-200 text-stone-500 hover:text-accent hover:border-accent hover:shadow-lg hover:shadow-accent/10 transition-all shrink-0 active:scale-95 shadow-sm"
                        >
                            <CalendarIcon className="h-4 w-4" />
                        </Button>
                    </PopoverTrigger>
                    <PopoverContent
                        className="w-[min(300px,92vw)] p-3 sm:p-4 bg-white rounded-4xl shadow-2xl border-stone-100"
                        align="end"
                        sideOffset={8}
                        collisionPadding={12}
                    >
                        <div className="space-y-4">
                            <div className="flex items-center gap-2">
                                <Select
                                    value={String(calDate.getMonth())}
                                    onValueChange={(v) => setCalDate(new Date(calDate.getFullYear(), Number(v), 1))}
                                >
                                    <SelectTrigger className="h-10 border-none bg-stone-50 shadow-none focus:ring-0 font-bold text-stone-900 rounded-xl text-[12px] flex-1">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent className="rounded-xl border-stone-200 max-h-[50vh]">
                                        {monthsLabel.map((m, i) => (
                                            <SelectItem key={i} value={String(i)} className="text-[12px] font-bold">{m}</SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>

                                <Select
                                    value={String(calDate.getFullYear())}
                                    onValueChange={(v) => setCalDate(new Date(Number(v), calDate.getMonth(), 1))}
                                >
                                    <SelectTrigger className="h-10 border-none bg-stone-50 shadow-none focus:ring-0 font-bold text-stone-900 rounded-xl text-[12px] flex-1">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent className="rounded-xl border-stone-200 max-h-[50vh]">
                                        {years.map(y => (
                                            <SelectItem key={y} value={y} className="text-[12px] font-bold">{y}</SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="grid grid-cols-7 gap-1">
                                {["CN", "T2", "T3", "T4", "T5", "T6", "T7"].map(d => (
                                    <div key={d} className="text-[10px] font-black text-stone-300 text-center py-1">{d}</div>
                                ))}
                                {calendarGrid.map((d, i) => (
                                    <div key={i} className="aspect-square flex items-center justify-center">
                                        {d ? (
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    handleDateSelect(d, calDate.getMonth(), calDate.getFullYear());
                                                }}
                                                className={cn(
                                                    "w-8 h-8 rounded-xl text-[12px] font-bold transition-colors",
                                                    (value === `${calDate.getFullYear()}-${String(calDate.getMonth() + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`)
                                                        ? "bg-accent text-white"
                                                        : "text-stone-600 hover:bg-accent/5 hover:text-accent"
                                                )}
                                            >
                                                {d}
                                            </button>
                                        ) : <div className="w-8 h-8" />}
                                    </div>
                                ))}
                            </div>

                            <div className="pt-2 border-t border-stone-50 flex justify-center">
                                <Button
                                    variant="ghost"
                                    className="text-[11px] font-black uppercase tracking-widest text-accent"
                                    onClick={() => {
                                        const now = new Date();
                                        handleDateSelect(now.getDate(), now.getMonth(), now.getFullYear());
                                        setCalDate(now);
                                    }}
                                >
                                    Hôm nay
                                </Button>
                            </div>
                        </div>
                    </PopoverContent>
                </Popover>
            </div>
            {label && <p className="text-[10px] font-bold text-stone-400 uppercase tracking-widest ml-1">{label}</p>}
        </div>
    );
}
