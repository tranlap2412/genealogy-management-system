"use client";

import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import {
  useMemberProfileSync,
  useRunMemberProfileSyncMutation,
  useUpdateMemberProfileSyncMutation,
} from "@/lib/hooks/use-genealogy";
import type { MemberProfileSyncDetail, MemberProfileSyncField, MemberProfileSyncMode } from "@/lib/types/genealogy";
import { cn } from "@/lib/utils";
import { CheckCircle2, Info, Loader2, RefreshCw, Save, Settings2, ShieldCheck } from "lucide-react";
import { useMemo, useState } from "react";

const SYNC_MODES: Array<{ value: MemberProfileSyncMode; label: string; desc: string }> = [
  { value: "OFF", label: "Tắt đồng bộ", desc: "Không cho phép đồng bộ dữ liệu hồ sơ vào node này." },
  { value: "MANUAL", label: "Thủ công", desc: "Chỉ đồng bộ khi bạn bấm nút 'Đồng bộ ngay'." },
  { value: "AUTO", label: "Tự động", desc: "Tự đồng bộ sau mỗi lần cập nhật hồ sơ cá nhân." },
];

const FIELD_OPTIONS: Array<{ key: MemberProfileSyncField; label: string }> = [
  { key: "fullname", label: "Họ tên" },
  { key: "phone", label: "Số điện thoại" },
  { key: "avatar", label: "Ảnh đại diện" },
  { key: "date_of_birth", label: "Ngày sinh" },
  { key: "gender", label: "Giới tính" },
  { key: "occupation", label: "Nghề nghiệp" },
  { key: "hometown_address", label: "Địa chỉ quê quán" },
  { key: "current_address", label: "Địa chỉ hiện tại" },
];

function toDraft(setting: MemberProfileSyncDetail) {
  return {
    sync_mode: setting.sync_mode,
    allowed_fields: setting.allowed_fields,
    sync_biography: setting.sync_biography,
  };
}

export function MemberProfileSyncCard({ memberId }: { memberId: number }) {
  const { data, isLoading } = useMemberProfileSync(memberId, { enabled: !!memberId });
  const updateMutation = useUpdateMemberProfileSyncMutation(memberId);
  const runSyncMutation = useRunMemberProfileSyncMutation(memberId);

  const settingSignature = useMemo(() => {
    if (!data) return "";
    return JSON.stringify([data.sync_mode, data.sync_biography, [...data.allowed_fields].sort()]);
  }, [data]);

  const [draft, setDraft] = useState(() =>
    toDraft({
      sync_mode: "OFF",
      allowed_fields: [],
      sync_biography: false,
      last_synced_at: null,
    })
  );
  const [appliedSignature, setAppliedSignature] = useState("");

  if (data && settingSignature !== appliedSignature) {
    setDraft(toDraft(data));
    setAppliedSignature(settingSignature);
  }

  const selectedFieldSet = useMemo(() => new Set(draft.allowed_fields), [draft.allowed_fields]);
  const hasChanges = data ? JSON.stringify(draft) !== JSON.stringify(toDraft(data)) : false;

  const toggleField = (field: MemberProfileSyncField, checked: boolean) => {
    setDraft((prev) => ({
      ...prev,
      allowed_fields: checked
        ? Array.from(new Set([...prev.allowed_fields, field]))
        : prev.allowed_fields.filter((item) => item !== field),
    }));
  };

  return (
    <div className="space-y-6">
      <section className="rounded-3xl border border-stone-200 bg-white p-4 sm:p-8 shadow-xl shadow-stone-200/40 relative overflow-hidden">
        {/* Background Decorative Element */}
        <div className="absolute top-0 right-0 h-32 w-32 opacity-[0.03] -translate-x-4 translate-y-4 rounded-full bg-stone-900 pointer-events-none" />

        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 mb-8">
          <div className="space-y-1.5 flex-1">
            <div className="flex items-center gap-2 mb-1">
              <div className="h-8 w-8 rounded-xl bg-accent/5 flex items-center justify-center">
                <Settings2 className="h-4 w-4 text-accent" />
              </div>
              <h4 className="text-[13px] font-black uppercase tracking-[0.2em] text-stone-900">Thiết lập đồng bộ hồ sơ</h4>
            </div>
            <p className="text-[13px] text-stone-600 font-medium leading-relaxed max-w-xl">
              Tự động hóa việc cập nhật dữ liệu từ tài khoản cá nhân của bạn vào gia phả.
              Bạn hoàn toàn làm chủ việc thông tin nào được phép đồng bộ.
            </p>
          </div>

          <div className="shrink-0 flex items-center gap-2 px-4 py-2 rounded-2xl bg-stone-100/50 border border-stone-200">
            <div className={cn(
              "h-2 w-2 rounded-full",
              draft.sync_mode === 'OFF' ? "bg-stone-300" : draft.sync_mode === 'AUTO' ? "bg-amber-600 animate-pulse" : "bg-accent"
            )} />
            <span className="text-[11px] font-black uppercase tracking-widest text-stone-600">
              {SYNC_MODES.find(m => m.value === draft.sync_mode)?.label}
            </span>
          </div>
        </div>

        <div className="space-y-10">
          {/* Sync Modes Selection - Premium Segmented Control */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <RefreshCw className="h-4 w-4 text-stone-300" />
              <p className="text-[11px] font-black uppercase tracking-[0.2em] text-stone-400">Chế độ đồng bộ</p>
            </div>
            <div className="flex items-center p-1 sm:p-1.5 gap-1 sm:gap-2 w-full rounded-[20px] bg-stone-100/60 border border-stone-200/40 shadow-inner overflow-x-auto scrollbar-none">
              {SYNC_MODES.map((mode) => (
                <button
                  key={mode.value}
                  type="button"
                  onClick={() => setDraft((prev) => ({ ...prev, sync_mode: mode.value }))}
                  className={cn(
                    "flex-1 flex flex-col items-center justify-center gap-1 sm:gap-1.5 px-3 sm:px-5 py-3.5 sm:py-4 rounded-2xl text-center transition-all duration-300 cursor-pointer shrink-0 min-w-[100px] sm:min-w-0",
                    draft.sync_mode === mode.value
                      ? "bg-white text-stone-900 shadow-md ring-1 ring-stone-900/5"
                      : "text-stone-500 hover:bg-white/40"
                  )}
                >
                  <p className={cn(
                    "text-[10px] sm:text-[11px] font-black uppercase tracking-widest transition-colors",
                    draft.sync_mode === mode.value ? "text-accent" : "text-stone-400"
                  )}>
                    {mode.label}
                  </p>
                  <p className={cn(
                    "hidden sm:block text-[10px] font-bold leading-tight opacity-60 uppercase tracking-[0.1em] transition-colors",
                    draft.sync_mode === mode.value ? "text-stone-500" : "text-stone-400"
                  )}>{mode.desc}</p>
                </button>
              ))}
            </div>
          </div>

          {/* Fields Selection */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-stone-400" />
                <p className="text-[11px] font-black uppercase tracking-widest text-stone-500">Trường được phép đồng bộ</p>
              </div>
              <p className="text-[11px] font-black text-accent">{draft.allowed_fields.length}/{FIELD_OPTIONS.length} đã chọn</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {FIELD_OPTIONS.map((field) => {
                const checked = selectedFieldSet.has(field.key);
                return (
                  <div
                    key={field.key}
                    onClick={() => toggleField(field.key, !checked)}
                    className={cn(
                      "border-stone-200 flex items-center justify-between rounded-2xl border px-4 py-4 cursor-pointer transition-all duration-300 group",
                      checked
                        ? "bg-accent/[0.04] shadow-sm shadow-accent/5"
                        : "bg-white opacity-60 hover:opacity-100 hover:border-stone-300"
                    )}
                  >
                    <span className={cn(
                      "text-[12px] font-black uppercase tracking-widest transition-colors",
                      checked ? "text-stone-900" : "text-stone-400 group-hover:text-stone-500"
                    )}>{field.label}</span>
                    <Switch
                      checked={checked}
                      onCheckedChange={(val) => toggleField(field.key, val)}
                      className="scale-90 pointer-events-none"
                    />
                  </div>
                );
              })}
            </div>
          </div>

          {/* Biography Toggle */}
          <div
            onClick={() => setDraft((prev) => ({ ...prev, sync_biography: !prev.sync_biography }))}
            className={cn(
              "rounded-2xl border p-5 flex flex-col sm:flex-row items-center justify-between gap-4 cursor-pointer transition-all duration-300",
              draft.sync_biography
                ? "bg-stone-50/80 border-stone-200 shadow-sm"
                : "bg-stone-50 border-stone-200 opacity-80 hover:opacity-100"
            )}
          >
            <div className="flex items-start gap-4">
              <div className={cn(
                "mt-1.5 h-2 w-2 rounded-full shrink-0 transition-all",
                draft.sync_biography ? "bg-accent animate-pulse scale-110" : "bg-stone-300"
              )} />
              <div>
                <p className="text-[13px] font-black uppercase tracking-wider text-stone-900">Đồng bộ tiểu sử & Sự kiện</p>
                <p className="text-[12px] font-bold text-stone-500 leading-relaxed max-w-lg">Ghi đè hoặc thêm mới các mốc thời gian, câu chuyện từ hồ sơ cá nhân của bạn vào gia phả.</p>
              </div>
            </div>
            <Switch
              checked={draft.sync_biography}
              onCheckedChange={(checked) => setDraft((prev) => ({ ...prev, sync_biography: checked }))}
              className="scale-105 pointer-events-none"
            />
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 pt-6 border-t border-stone-100">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-full bg-stone-100 flex items-center justify-center text-stone-500">
                <RefreshCw className={cn("h-4 w-4", runSyncMutation.isPending && "animate-spin")} />
              </div>
              <div>
                <p className="text-[11px] font-black uppercase tracking-[0.15em] text-stone-400">Lần cuối đồng bộ</p>
                <p className="text-[13px] font-bold text-stone-700">
                  {data?.last_synced_at ? new Date(data.last_synced_at).toLocaleString("vi-VN", {
                    day: '2-digit',
                    month: '2-digit',
                    year: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit'
                  }) : "Chưa có dữ liệu"}
                </p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-2">
              <Button
                type="button"
                variant="outline"
                loading={updateMutation.isPending}
                disabled={isLoading || !hasChanges}
                onClick={() => updateMutation.mutate(draft)}
                className="w-full sm:w-auto"
              >
                <Save className="h-4 w-4 mr-2" />
                Lưu cấu hình
              </Button>
              <Button
                type="button"
                loading={runSyncMutation.isPending}
                disabled={isLoading || draft.sync_mode === "OFF"}
                onClick={() => {
                  runSyncMutation.mutate({
                    fields: draft.allowed_fields,
                    sync_biography: draft.sync_biography,
                  });
                }}
                className="w-full sm:w-auto"
              >
                <RefreshCw className="h-4 w-4 mr-2" />
                Đồng bộ ngay
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Info Card */}
      <div className="flex items-start gap-4 p-5 rounded-3xl bg-amber-50/50 border border-amber-100/50">
        <div className="h-8 w-8 rounded-full bg-amber-100 flex items-center justify-center shrink-0">
          <Info className="h-4 w-4 text-amber-600" />
        </div>
        <div className="space-y-1">
          <p className="text-[13px] font-black text-amber-900 uppercase tracking-wider">Thông tin quan trọng</p>
          <p className="text-[12px] font-medium text-amber-800/80 leading-relaxed">
            Việc đồng bộ sẽ ghi đè các thông tin tương ứng trên node thành viên này bằng dữ liệu từ hồ sơ cá nhân của bạn.
            Dữ liệu như trạng thái sự sống, thông tin mất và mộ phần sẽ không bao giờ bị đồng bộ để đảm bảo tính toàn vẹn của gia phả.
          </p>
        </div>
      </div>
    </div>
  );
}
