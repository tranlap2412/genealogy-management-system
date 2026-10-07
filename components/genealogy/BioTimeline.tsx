"use client";

import { Button } from "@/components/ui/button";
import { type BioItem } from "@/lib/types/bio";
import { cn } from "@/lib/utils/index";
import { Calendar, Clock, Edit2, Trash2 } from "lucide-react";

interface BioTimelineProps {
  items: BioItem[];
  onEdit: (item: BioItem) => void;
  onDelete: (id: number) => void;
}

export function BioTimeline({ items, onEdit, onDelete }: BioTimelineProps) {
  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-stone-100 text-stone-500">
          <Calendar className="h-8 w-8" />
        </div>
        <p className="text-stone-500 font-medium">Chưa có thông tin tiểu sử nào.</p>
        <p className="text-[13px] text-stone-500 mt-1">Hãy bắt đầu ghi lại những dấu mốc quan trọng của bạn.</p>
      </div>
    );
  }

  const sortedItems = [...items].sort((a, b) => new Date(b.time).getTime() - new Date(a.time).getTime());

  return (
    <div className="relative space-y-6 md:space-y-12">
      <div className="absolute left-4 md:left-1/2 top-0 bottom-0 w-0.5 bg-stone-200 -translate-x-1/2" />

      {sortedItems.map((item, index) => (
        <div
          key={item.id}
          className={cn(
            "relative flex flex-col md:flex-row items-center gap-6 md:gap-0",
            index % 2 === 0 ? "md:flex-row-reverse" : ""
          )}
        >
          <div className="absolute left-4 md:left-1/2 top-0 w-8 h-8 rounded-full border-4 border-stone-50 bg-accent shadow-md -translate-x-1/2 z-10 flex items-center justify-center transition-transform hover:scale-125">
            <Clock className="w-3 h-3 text-white" />
          </div>

          <div className="hidden md:block md:w-1/2" />

          <div className={cn(
            "w-[calc(100%-4rem)] ml-10 md:ml-0 md:w-[calc(50%-2.5rem)] bg-white p-5 md:p-6 rounded-3xl border border-stone-200 shadow-sm transition-all hover:shadow-xl hover:border-accent/30 group/card relative",
            index % 2 === 0 ? "md:mr-10" : "md:ml-10"
          )}>
            <div className="flex items-center justify-between gap-4 mb-4">
              <time className="inline-flex items-center px-3 py-1 rounded-full bg-accent/5 text-accent text-[11px] md:text-[12px] font-black font-mono tracking-widest uppercase">
                {new Date(item.time).toLocaleDateString('vi-VN', { year: 'numeric', month: 'short', day: 'numeric' })}
              </time>

              <div className="flex items-center gap-1">
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 text-stone-500 hover:text-accent hover:bg-accent/5 rounded-full"
                  onClick={() => onEdit(item)}
                >
                  <Edit2 className="h-3.5 w-3.5" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 text-stone-500 hover:text-red-500 hover:bg-red-50 rounded-full"
                  onClick={() => onDelete(item.id)}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>

            <h3 className="text-lg font-black text-stone-900 mb-2 leading-tight group-hover/card:text-accent transition-colors">
              {item.title}
            </h3>

            <p className="text-sm text-stone-500 leading-relaxed italic whitespace-pre-line opacity-80">
              {item.description}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
}
