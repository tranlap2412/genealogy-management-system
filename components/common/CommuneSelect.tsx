"use client";

import { Label } from "@/components/ui/label";
import { Combobox } from "@/components/ui/combobox";

import { useCommunes } from "@/lib/hooks/use-common";
import { cn } from "@/lib/utils/index";

type CommuneSelectProps = {
  provinceCode: string;
  value: number | null;
  onChange: (v: number | null) => void;
  isGrave?: boolean;
};

export function CommuneSelect({ provinceCode, value, onChange, isGrave }: CommuneSelectProps) {
  const { data: communes = [], isPending } = useCommunes(provinceCode);
  const communeOptions = communes.map((c) => ({
    label: c.name ?? `Phường/Xã ${c.id}`,
    value: String(c.id),
  }));

  return (
    <div className="space-y-2">
      <Label className="vn-label">
        Phường / Xã
      </Label>
      <Combobox
        disabled={!provinceCode || provinceCode === "0" || isPending}
        options={communeOptions}
        value={value ? String(value) : null}
        onValueChange={(val) => onChange(val ? Number(val) : null)}
        placeholder={isPending ? "Đang tải..." : "Chọn Phường/Xã"}
        searchPlaceholder="Tìm kiếm phường/xã..."
        triggerClassName="vn-select-trigger"
      />
    </div>
  );
}
