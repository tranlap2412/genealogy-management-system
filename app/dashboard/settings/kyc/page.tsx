"use client";

import { KycStep2Uploads } from "@/components/auth/KycStep2Uploads";
import AppLayout from "@/components/layout/AppLayout";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Combobox } from "@/components/ui/combobox";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useCommunes, useProvinces } from "@/lib/hooks/use-common";
import { KycService } from "@/lib/services/kyc";
import { useAuth } from "@/lib/state/AuthContext";
import { cn } from "@/lib/utils/index";
import { useMutation } from "@tanstack/react-query";
import { History, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";

type KycFormValues = {
  idNumber: string;
  fullName: string;
  gender: "male" | "female";
  street: string;
  provinceId: number | null;
  communesId: number | null;
  frontImage: string;
  backImage: string;
  selfieImage: string;
};


export default function DashboardSettingsKycPage() {
  const { user, refetchUser } = useAuth();
  const [activeStep, setActiveStep] = useState<1 | 2 | 3>(1);
  const [provinceParentId, setProvinceParentId] = useState<number | string | null>(null);

  const st = user?.kyc_record?.status?.toLowerCase().trim() ?? "";
  const isApproved = user?.kyc === true || st === "approve";
  const isWaiting = st === "waiting";
  const isRejected = st === "reject";
  const showForm = !isApproved && !isWaiting;

  const { control, setValue, watch, handleSubmit } = useForm<KycFormValues>({
    mode: "onChange",
    defaultValues: {
      idNumber: "",
      fullName: "",
      gender: "male",
      street: "",
      provinceId: null,
      communesId: null,
      frontImage: "",
      backImage: "",
      selfieImage: "",
    },
  });

  const provincesQuery = useProvinces();
  const communesQuery = useCommunes(provinceParentId);

  const provinces = useMemo(() => provincesQuery.data ?? [], [provincesQuery.data]);
  const communes = useMemo(() => communesQuery.data ?? [], [communesQuery.data]);

  useEffect(() => {
    const displayName = user?.fullname?.trim() || user?.name?.trim() || "";
    if (!displayName) return;
    setValue("fullName", displayName, { shouldDirty: true });
  }, [setValue, user?.fullname, user?.name]);

  const idNumber = watch("idNumber");
  const fullName = watch("fullName");
  const street = watch("street");
  const provinceId = watch("provinceId");
  const communesId = watch("communesId");
  const frontImage = watch("frontImage");
  const backImage = watch("backImage");
  const selfieImage = watch("selfieImage");

  const canStep2 = !!idNumber.trim() && !!fullName.trim() && !!street.trim() && provinceId != null && communesId != null;

  const submitMutation = useMutation({
    mutationFn: async (values: KycFormValues) => {
      const parts = values.fullName.trim().split(/\s+/).filter(Boolean);
      const firstname = parts[0] ?? "";
      const lastname = parts.slice(1).join(" ");
      return KycService.submit({
        firstname,
        lastname,
        gender: values.gender,
        province_id: values.provinceId as number,
        communes_id: values.communesId as number,
        street: values.street.trim(),
        passport: values.idNumber.trim(),
        front_image: values.frontImage,
        back_image: values.backImage,
        selfie_image: values.selfieImage,
      });
    },
  });

  const onSubmit = handleSubmit(async (values) => {
    try {
      await submitMutation.mutateAsync(values);
      await refetchUser();
      setActiveStep(3);
      toast.success("Đã gửi hồ sơ KYC thành công.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Gửi KYC thất bại.");
    }
  });

  return (
    <AppLayout>
      <div className="mx-auto max-w-2xl space-y-6">
        <div className="flex items-center gap-3">
          <Link
            href="/dashboard/settings"
            className="flex h-10 w-10 items-center justify-center rounded-xl bg-white border border-stone-200 text-stone-500 shadow-sm transition-all hover:bg-stone-50 hover:text-stone-900 active:scale-95"
          >
            ←
          </Link>
          <div>
            <h1 className="font-heading text-[22px] font-black text-stone-900 md:text-2xl">Xác minh KYC</h1>
            <p className="text-[13px] font-medium text-stone-500 italic">Cung cấp giấy tờ định danh chính chủ.</p>
          </div>
        </div>

        <Card className="overflow-hidden rounded-4xl border border-stone-200 bg-white shadow-xl shadow-stone-200/40">
          <CardHeader className="border-b border-stone-100 bg-stone-50/50 pb-4">
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <CardTitle className="text-sm font-black uppercase tracking-widest text-stone-900">Trạng thái hồ sơ</CardTitle>
                <p className="text-[11px] font-bold uppercase tracking-widest text-stone-400">Độ tin cậy tài khoản</p>
              </div>
              {isApproved ? (
                <Badge variant="success" className="px-3 py-1 text-[11px] font-black uppercase">Đã duyệt</Badge>
              ) : isWaiting ? (
                <Badge variant="gold" className="px-3 py-1 text-[11px] font-black uppercase">Đang chờ duyệt</Badge>
              ) : isRejected ? (
                <Badge variant="destructive" className="px-3 py-1 text-[11px] font-black uppercase">Bị từ chối</Badge>
              ) : (
                <Badge variant="outline" className="px-3 py-1 text-[11px] font-black uppercase">Chưa gửi</Badge>
              )}
            </div>
          </CardHeader>
          <CardContent className="p-6 md:p-8">
            {isApproved && (
              <div className="flex flex-col items-center justify-center py-10 text-center animate-in zoom-in-95">
                <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-3xl bg-emerald-100 text-emerald-600">
                  <ShieldCheck className="h-8 w-8" />
                </div>
                <h3 className="text-xl font-bold text-stone-900">Xác minh thành công</h3>
                <p className="mt-2 text-sm text-stone-500 max-w-[280px]">Hồ sơ KYC của bạn đã được duyệt và phê chuẩn chính thức.</p>
                <Button variant="outline" asChild className="mt-8 rounded-full px-8">
                  <Link href="/dashboard/settings">Về cài đặt</Link>
                </Button>
              </div>
            )}

            {isWaiting && (
              <div className="flex flex-col items-center justify-center py-10 text-center animate-in zoom-in-95">
                <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-3xl bg-amber-100 text-amber-600">
                  <History className="h-8 w-8 animate-pulse" />
                </div>
                <h3 className="text-xl font-bold text-stone-900">Đang kiểm duyệt</h3>
                <p className="mt-2 text-sm text-stone-500 max-w-[280px]">Hệ thống đang kiểm tra tính xác thực của hồ sơ. Vui lòng chờ phản hồi sau 24-48h.</p>
                <Button variant="outline" asChild className="mt-8 rounded-full px-8">
                  <Link href="/dashboard/settings">Quay lại</Link>
                </Button>
              </div>
            )}

            {showForm && (
              <div className="space-y-6 animate-in fade-in duration-500">
                {/* Step Indicator */}
                <div className="flex items-center gap-2 mb-8">
                  {[1, 2, 3].map((step) => (
                    <div
                      key={step}
                      className={cn(
                        "h-1.5 flex-1 rounded-full transition-all duration-500",
                        step <= activeStep ? "bg-accent" : "bg-stone-100"
                      )}
                    />
                  ))}
                </div>

                {activeStep === 1 && (
                  <div className="space-y-6 animate-in slide-in-from-right-4 duration-300">
                    <div className="space-y-4">
                      <Input label="Họ và tên theo giấy tờ" value={fullName} onChange={(e) => setValue("fullName", e.target.value)} />
                      <div className="grid gap-4 sm:grid-cols-2">
                        <Input label="Số giấy tờ (CCCD/Passport)" value={idNumber} onChange={(e) => setValue("idNumber", e.target.value)} />
                        <Controller
                          control={control}
                          name="gender"
                          render={({ field }) => (
                            <Select value={field.value} onValueChange={(v) => field.onChange(v as "male" | "female")}>
                              <SelectTrigger label="Giới tính">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="male">Nam giới</SelectItem>
                                <SelectItem value="female">Nữ giới</SelectItem>
                              </SelectContent>
                            </Select>
                          )}
                        />
                      </div>

                      <div className="grid gap-4 sm:grid-cols-2">
                        <Controller
                          control={control}
                          name="provinceId"
                          render={({ field }) => (
                            <Combobox
                              label="Tỉnh / thành phố"
                              placeholder="Chọn tỉnh/thành"
                              searchPlaceholder="Tìm kiếm tỉnh..."
                              options={provinces.map((p) => ({ label: p.name ?? `Tỉnh ${p.id}`, value: String(p.id) }))}
                              value={field.value ? String(field.value) : null}
                              onValueChange={(val) => {
                                const nextProvinceId = Number(val);
                                const row = provinces.find((p) => Number(p.id) === nextProvinceId) ?? null;
                                field.onChange(nextProvinceId);
                                setValue("communesId", null, { shouldDirty: true });
                                setProvinceParentId((row?.code ?? row?.province_code ?? nextProvinceId) as number | string);
                              }}
                            />
                          )}
                        />

                        <Controller
                          control={control}
                          name="communesId"
                          render={({ field }) => (
                            <Combobox
                              disabled={!provinceParentId}
                              label="Quận / huyện / xã"
                              placeholder={!provinceParentId ? "Chọn tỉnh trước" : "Chọn phường/xã"}
                              searchPlaceholder="Tìm kiếm xã/phường..."
                              options={communes.map((c) => ({ label: c.name ?? `Phường ${c.id}`, value: String(c.id) }))}
                              value={field.value ? String(field.value) : null}
                              onValueChange={(val) => field.onChange(Number(val))}
                            />
                          )}
                        />
                      </div>

                      <Input label="Địa chỉ cụ thể (Thường trú/Tạm trú)" value={street} onChange={(e) => setValue("street", e.target.value)} />
                    </div>

                    <div className="flex justify-end">
                      <Button sliding size="lg" className="w-full sm:w-1/2" onClick={() => setActiveStep(2)} disabled={!canStep2}>
                        Tiếp theo
                      </Button>
                    </div>
                  </div>
                )}

                {activeStep === 2 && (
                  <form onSubmit={onSubmit} className="space-y-6 animate-in slide-in-from-right-4 duration-300">
                    <div className="rounded-2xl border border-stone-100 bg-stone-50/50 p-4 mb-4">
                      <p className="text-[12px] font-bold text-stone-600 leading-relaxed italic">
                        * Vui lòng tải lên ảnh chụp mặt trước, mặt sau giấy tờ và ảnh chân dung cầm giấy tờ.
                      </p>
                    </div>

                    <KycStep2Uploads
                      frontImage={frontImage}
                      backImage={backImage}
                      selfieImage={selfieImage}
                      onFrontUploaded={(name) => setValue("frontImage", name, { shouldDirty: true })}
                      onBackUploaded={(name) => setValue("backImage", name, { shouldDirty: true })}
                      onSelfieUploaded={(name) => setValue("selfieImage", name, { shouldDirty: true })}
                    />

                    <div className="flex flex-col gap-3 pt-6 sm:flex-row sm:justify-between sm:items-center">
                      <Button type="button" variant="ghost" className="px-6" onClick={() => setActiveStep(1)}>
                        Quay lại
                      </Button>
                      <Button
                        type="submit"
                        sliding
                        size="lg"
                        loading={submitMutation.isPending}
                        loadingText="Đang xử lý..."
                        disabled={submitMutation.isPending || !frontImage || !backImage || !selfieImage}
                      >
                        Gửi hồ sơ ngay
                      </Button>
                    </div>
                  </form>
                )}

                {activeStep === 3 && (
                  <div className="flex flex-col items-center justify-center py-10 text-center animate-in zoom-in-95">
                    <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-3xl bg-emerald-100 text-emerald-600">
                      <ShieldCheck className="h-8 w-8" />
                    </div>
                    <h3 className="text-xl font-bold text-stone-900">Đã gửi thành công</h3>
                    <p className="mt-2 text-sm text-stone-500 max-w-[280px]">Hệ thống đã nhận được yêu cầu xác minh của bạn. Vui lòng quay lại sau.</p>
                    <Button variant="tonal" asChild className="mt-8 rounded-full px-10">
                      <Link href="/dashboard/settings">Về cài đặt</Link>
                    </Button>
                  </div>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}
