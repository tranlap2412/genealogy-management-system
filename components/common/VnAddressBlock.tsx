"use client";

import { CommuneSelect } from "@/components/common/CommuneSelect";
import { Button } from "@/components/ui/button";
import { Combobox } from "@/components/ui/combobox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

import type { MasterLocalItem } from "@/lib/types/common";
import { cn } from "@/lib/utils/index";
import type { LucideIcon } from "lucide-react";
import { MapPin } from "lucide-react";

export type VnAddressBlockProps = {
  title: string;
  subtitle?: string;
  icon?: LucideIcon;
  provinces: MasterLocalItem[];
  provinceId: number | null;
  onProvinceChange: (nextId: number | null, provinceRow: MasterLocalItem | undefined) => void;
  communeParentCode: string;
  communesId: number | null;
  onCommuneChange: (id: number | null) => void;
  street: string;
  onStreetChange: (v: string) => void;
  latitude: string | null;
  longitude: string | null;
  onMapClick: () => void;
  provincesLoading?: boolean;
  grave?: boolean;
  className?: string;
};

export function VnAddressBlock({
  title,
  subtitle = "Địa chỉ chi tiết",
  icon: Icon = MapPin,
  provinces,
  provinceId,
  onProvinceChange,
  communeParentCode,
  communesId,
  onCommuneChange,
  street,
  onStreetChange,
  latitude,
  longitude,
  onMapClick,
  provincesLoading,
  grave,
  className,
}: VnAddressBlockProps) {
  const hasCoord = Boolean(latitude && longitude);
  const provinceOptions = provinces
    .filter((p) => typeof p.id === "number")
    .map((p) => ({
      label: p.name ?? `Tỉnh ${p.id}`,
      value: String(p.id),
    }));

  return (
    <div
      className={cn(
        "group relative space-y-5 rounded-2xl sm:rounded-4xl border border-stone-100 bg-white p-4 sm:p-6 md:p-8 shadow-sm transition-colors hover:bg-stone-50/40",
        grave && "border-stone-200 bg-stone-50/20",
        className
      )}
    >
      <div className="flex items-center gap-4">
        <div
          className={cn(
            "flex h-9 w-9 sm:h-10 sm:w-10 shrink-0 items-center justify-center rounded-lg sm:rounded-xl bg-stone-50 text-stone-500",
            grave && "bg-white text-stone-600 shadow-sm"
          )}
        >
          <Icon className="h-5 w-5" />
        </div>
        <div>
          <h3 className="font-heading text-lg font-bold text-stone-800">{title}</h3>
          <p className="vn-label">{subtitle}</p>
        </div>
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        <div className="space-y-2">
          <Label className="vn-label">Tỉnh / Thành phố</Label>
          <Combobox
            disabled={provincesLoading}
            options={provinceOptions}
            value={provinceId ? String(provinceId) : null}
            onValueChange={(val) => {
              const next = val ? Number(val) : null;
              const row = provinces.find((p) => Number(p.id) === next);
              onProvinceChange(next, row);
            }}
            placeholder={provincesLoading ? "Đang tải…" : "Chọn Tỉnh/Thành"}
            searchPlaceholder="Tìm kiếm tỉnh/thành..."
            triggerClassName="vn-select-trigger"
          />
        </div>

        <CommuneSelect
          provinceCode={communeParentCode}
          value={communesId}
          onChange={onCommuneChange}
          isGrave={grave}
        />

        <div className="space-y-2 md:col-span-2">
          <Label className="vn-label">Địa chỉ cụ thể (Số nhà, tên đường…)</Label>
          <Input
            value={street}
            onChange={(e) => onStreetChange(e.target.value)}
            placeholder="Ví dụ: 300 Phan Văn Trị…"
            className="vn-select-trigger h-11"
          />
        </div>

        <div className="space-y-3 md:col-span-2">
          <Label className="vn-label">Vị trí địa lý (Tọa độ GPS)</Label>
          <div className="flex flex-col gap-3">
            <div className="grid grid-cols-2 gap-2 w-full">
              <div
                className={cn(
                  "flex h-11 items-center gap-2 rounded-xl border border-stone-100 bg-stone-50/50 px-3 min-w-0",
                  grave && "border-stone-200 bg-stone-50/50"
                )}
              >
                <span className="text-[10px] sm:text-[11px] font-black uppercase text-stone-400 shrink-0">Lat</span>
                <span className="font-mono text-[12px] font-bold text-stone-700 truncate">
                  {latitude || "—"}
                </span>
              </div>
              <div
                className={cn(
                  "flex h-11 items-center gap-2 rounded-xl border border-stone-100 bg-stone-50/50 px-3 min-w-0",
                  grave && "border-stone-200 bg-stone-50/50"
                )}
              >
                <span className="text-[10px] sm:text-[11px] font-black uppercase text-stone-400 shrink-0">Lng</span>
                <span className="font-mono text-[12px] font-bold text-stone-700 truncate">
                  {longitude || "—"}
                </span>
              </div>
            </div>
            <Button
              type="button"
              variant={hasCoord ? "tonal" : "outline"}
              className="h-11 w-full sm:w-auto px-6 font-black uppercase tracking-widest text-[11px] flex items-center justify-center gap-2 rounded-xl shadow-sm border-stone-200"
              onClick={onMapClick}
            >
              <MapPin className="h-4 w-4" />
              {hasCoord ? "Thay đổi" : "Chọn vị trí"}
            </Button>
          </div>
        </div>
      </div>
    </div >
  );
}
