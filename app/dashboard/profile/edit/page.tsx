"use client";

import { LocationPickerModal } from "@/components/common/LocationPickerModal";
import { VnAddressBlock } from "@/components/common/VnAddressBlock";
import { MemberDateInput } from "@/components/genealogy/MemberDateInput";
import AppLayout from "@/components/layout/AppLayout";
import { ProfileEditAvatarCard } from "@/components/profile/ProfileEditAvatarCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

import { useCommunes, useProvinces } from "@/lib/hooks/use-common";
import { AuthService } from "@/lib/services/auth";
import { CommonService } from "@/lib/services/common";
import { useAuth } from "@/lib/state/AuthContext";
import type { ProfileUpdatePayload } from "@/lib/types/auth";
import { cn, getAvatarSrc } from "@/lib/utils";
import { useMutation } from "@tanstack/react-query";
import { ArrowLeft, Briefcase, Calendar, Globe, History, MapPin, Phone, User } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";

const AVATAR_MAX_BYTES = 2 * 1024 * 1024;

type ProfileFormValues = {
  fullname: string;
  phone: string;
  date_of_birth: string;
  gender: "male" | "female" | "other";
  occupation: string;
  hometown_province_id: number | null;
  hometown_communes_id: number | null;
  hometown_street: string;
  hometown_lat: string | null;
  hometown_lng: string | null;
  current_province_id: number | null;
  current_communes_id: number | null;
  current_street: string;
  current_lat: string | null;
  current_lng: string | null;
  avatar: string;
};

export default function ProfileEditPage() {
  const router = useRouter();
  const { user, refetchUser } = useAuth();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const avatarObjectUrlRef = useRef<string | null>(null);
  const [avatarLocalPreview, setAvatarLocalPreview] = useState<string | null>(null);
  const [hometownParentId, setHometownParentId] = useState<number | string | null>(null);
  const [currentParentId, setCurrentParentId] = useState<number | string | null>(null);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);

  // Map Picker State
  const [mapPickerOpen, setMapPickerOpen] = useState(false);
  const [mapPickerTarget, setMapPickerTarget] = useState<"hometown" | "current" | null>(null);

  const revokeAvatarObjectUrl = () => {
    if (avatarObjectUrlRef.current) {
      URL.revokeObjectURL(avatarObjectUrlRef.current);
      avatarObjectUrlRef.current = null;
    }
    setAvatarLocalPreview(null);
  };

  useEffect(() => {
    return () => {
      if (avatarObjectUrlRef.current) URL.revokeObjectURL(avatarObjectUrlRef.current);
    };
  }, []);

  const { register, handleSubmit, setValue, watch, control } = useForm<ProfileFormValues>({
    mode: "onChange",
    defaultValues: {
      fullname: "",
      phone: "",
      date_of_birth: "",
      gender: "other",
      occupation: "",
      hometown_province_id: null,
      hometown_communes_id: null,
      hometown_street: "",
      hometown_lat: null,
      hometown_lng: null,
      current_province_id: null,
      current_communes_id: null,
      current_street: "",
      current_lat: null,
      current_lng: null,
      avatar: "",
    },
  });

  useEffect(() => {
    document.title = "Cập nhật hồ sơ | Dòng Tộc Việt Nam";
  }, []);

  const provincesQuery = useProvinces();
  useCommunes(hometownParentId);
  useCommunes(currentParentId);

  const provinces = useMemo(() => provincesQuery.data ?? [], [provincesQuery.data]);

  useEffect(() => {
    if (!user) return;
    setValue("fullname", user.fullname ?? user.name ?? "");
    setValue("phone", user.phone ?? "");
    setValue("date_of_birth", user.date_of_birth ?? "");
    setValue("gender", (user.gender as "male" | "female" | "other") ?? "other");
    setValue("occupation", user.occupation ?? "");
    setValue("hometown_street", user.hometown_address?.street ?? "");
    setValue("hometown_lat", user.hometown_address?.latitude ?? null);
    setValue("hometown_lng", user.hometown_address?.longitude ?? null);
    setValue("current_street", user.current_address?.street ?? user.street ?? "");
    setValue("current_lat", user.current_address?.latitude ?? user.address?.latitude ?? null);
    setValue("current_lng", user.current_address?.longitude ?? user.address?.longitude ?? null);
    setValue("avatar", user.avatar ?? "");
  }, [user, setValue]);

  useEffect(() => {
    if (!user || provinces.length === 0) return;
    const hometownPid = Number(user.hometown_address?.province_id ?? 0);
    const currentPid = Number(user.current_address?.province_id ?? user.province_id ?? 0);

    if (hometownPid > 0) {
      const row = provinces.find((p) => Number(p.id) === hometownPid);
      if (row) {
        setValue("hometown_province_id", hometownPid, { shouldDirty: false });
        setHometownParentId((row.code ?? row.province_code ?? hometownPid) as number | string);
      }
    }
    if (currentPid > 0) {
      const row = provinces.find((p) => Number(p.id) === currentPid);
      if (row) {
        setValue("current_province_id", currentPid, { shouldDirty: false });
        setCurrentParentId((row.code ?? row.province_code ?? currentPid) as number | string);
      }
    }
  }, [user, provinces, setValue]);

  /** Đồng bộ xã khi danh mục đã load (CommuneSelect dùng cache react-query). */
  useEffect(() => {
    const cid = Number(user?.hometown_address?.communes_id ?? 0);
    if (!cid) return;
    setValue("hometown_communes_id", cid, { shouldDirty: false });
  }, [user?.hometown_address?.communes_id, setValue]);

  useEffect(() => {
    const cid = Number(user?.current_address?.communes_id ?? user?.communes_id ?? 0);
    if (!cid) return;
    setValue("current_communes_id", cid, { shouldDirty: false });
  }, [user?.current_address?.communes_id, user?.communes_id, setValue]);

  const watchAvatar = watch("avatar");
  const avatarDisplaySrc = avatarLocalPreview ?? getAvatarSrc(watchAvatar || user?.avatar);

  const updateMutation = useMutation({
    mutationFn: AuthService.updateProfile,
    onSuccess: async (res) => {
      toast.success(res.message || "Đã cập nhật hồ sơ.");
      revokeAvatarObjectUrl();
      await refetchUser();
      router.push("/dashboard/settings");
    },
    onError: (err: unknown) => {
      toast.error(err instanceof Error ? err.message : "Không lưu được hồ sơ.");
    },
  });

  const onPickAvatarClick = () => fileInputRef.current?.click();

  const onAvatarFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error("Vui lòng chọn file ảnh.");
      return;
    }
    if (file.size > AVATAR_MAX_BYTES) {
      toast.error("Ảnh tối đa 2MB.");
      return;
    }
    revokeAvatarObjectUrl();
    const objectUrl = URL.createObjectURL(file);
    avatarObjectUrlRef.current = objectUrl;
    setAvatarLocalPreview(objectUrl);
    setUploadingAvatar(true);
    try {
      const name = await CommonService.singleUpload(file);
      setValue("avatar", name, { shouldDirty: true });
    } catch (err) {
      revokeAvatarObjectUrl();
      toast.error(err instanceof Error ? err.message : "Tải ảnh thất bại.");
    } finally {
      setUploadingAvatar(false);
    }
  };

  const onSubmit = handleSubmit((values) => {
    const getAvatarCode = (val: string | null | undefined) => {
      if (!val) return null;
      if (val.includes("/") && val.includes(".")) {
        return val.split("/").pop() || null;
      }
      return val;
    };

    const avatarVal = getAvatarCode(values.avatar);
    const getAddressPayload = (pid: number | null, cid: number | null, street: string, lat: string | null, lng: string | null) => {
      const pId = pid ? Number(pid) : null;
      if (!pId) return null;
      return {
        province_id: pId,
        communes_id: cid ? Number(cid) : null,
        street: street.trim() || null,
        latitude: lat || null,
        longitude: lng || null,
      };
    };

    const payload: ProfileUpdatePayload = {
      fullname: values.fullname.trim(),
      phone: values.phone.trim() || null,
      date_of_birth: values.date_of_birth || null,
      gender: values.gender,
      occupation: values.occupation.trim() || null,
      hometown_address: getAddressPayload(
        values.hometown_province_id,
        values.hometown_communes_id,
        values.hometown_street,
        values.hometown_lat,
        values.hometown_lng
      ),
      current_address: getAddressPayload(
        values.current_province_id,
        values.current_communes_id,
        values.current_street,
        values.current_lat,
        values.current_lng
      ),
    };

    if (avatarVal !== null) {
      payload.avatar = avatarVal;
    }

    updateMutation.mutate(payload);
  });

  const openMapPicker = (target: "hometown" | "current") => {
    setMapPickerTarget(target);
    setMapPickerOpen(true);
  };

  const handleLocationSelect = (lat: number, lng: number) => {
    const latStr = lat.toString();
    const lngStr = lng.toString();
    if (mapPickerTarget === "hometown") {
      setValue("hometown_lat", latStr);
      setValue("hometown_lng", lngStr);
    } else {
      setValue("current_lat", latStr);
      setValue("current_lng", lngStr);
    }
  };

  const hometownProvinceId = watch("hometown_province_id");
  const hometownCommunesId = watch("hometown_communes_id");
  const currentProvinceId = watch("current_province_id");
  const currentCommunesId = watch("current_communes_id");
  const hometownLat = watch("hometown_lat");
  const hometownLng = watch("hometown_lng");
  const currentLat = watch("current_lat");
  const currentLng = watch("current_lng");

  return (
    <AppLayout>
      <div className="mx-auto max-w-4xl">
        <Link
          href="/dashboard/settings"
          className="mb-8 inline-flex items-center gap-2 text-sm font-semibold text-stone-500 transition-colors hover:text-stone-900"
        >
          <ArrowLeft className="h-4 w-4" />
          Quay lại hồ sơ
        </Link>

        <header className="mb-10 flex flex-col sm:flex-row sm:items-end justify-between gap-6">
          <div className="space-y-1">
            <p className="mb-2 flex items-center gap-2 text-[13px] font-semibold tracking-wide text-accent">
              <span className="h-px w-6 bg-accent/30" />
              Tài khoản
            </p>
            <h1 className="font-heading text-3xl font-extrabold text-stone-900 md:text-4xl">Cập nhật hồ sơ</h1>
            <p className="mt-2 text-sm font-medium text-stone-500 max-w-lg">
              Hoàn thiện thông tin cá nhân của bạn để kết nối tốt hơn với gia tộc. Thông tin địa lý sẽ giúp xây dựng bản đồ hành trình chính xác hơn.
            </p>
          </div>
          <div className="max-sm:hidden flex flex-wrap gap-2">
            <Button variant="nav" asChild>
              <Link href="/dashboard/settings">Huỷ bỏ</Link>
            </Button>
            <Button
              type="button"
              onClick={onSubmit}
              disabled={updateMutation.isPending || !user}
              loading={updateMutation.isPending}
            >
              Lưu thay đổi
            </Button>
          </div>
        </header>

        <div className="grid gap-8 lg:grid-cols-12">
          {/* Cột trái: Ảnh và Thông tin cơ bản */}
          <div className="lg:col-span-4 space-y-6">
            <ProfileEditAvatarCard
              avatarDisplaySrc={avatarDisplaySrc}
              displayName={watch("fullname") || ""}
              fileInputRef={fileInputRef}
              uploadingAvatar={uploadingAvatar}
              onPickAvatarClick={onPickAvatarClick}
              onAvatarFileChange={onAvatarFileChange}
            />


            <div className="overflow-hidden rounded-4xl border border-stone-200 bg-white p-6 py-5 shadow-sm transition-all hover:shadow-xl hover:shadow-stone-200/50 text-center sm:text-left">
              <div className="flex flex-col items-center justify-center gap-4 mb-4 sm:flex-row sm:justify-between">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-accent/5">
                  <History className="h-6 w-6 text-accent" />
                </div>
                <Button size="sm" variant="accent" asChild className="rounded-full px-8 active:scale-95">
                  <Link href="/dashboard/settings/bio">Cập nhật ngay</Link>
                </Button>
              </div>
              <div className="space-y-1">
                <h3 className="text-sm font-black uppercase tracking-widest text-stone-900">Tiểu sử cá nhân</h3>
                <p className="text-[13px] font-medium text-stone-500 leading-relaxed italic mx-auto sm:mx-0 max-w-[240px] sm:max-w-none">
                  Ghi chép lại các mốc lịch sử bản thân để dòng tộc cùng theo dõi.
                </p>
              </div>
            </div>
          </div>

          {/* Cột phải: Form chính */}
          <form className="lg:col-span-8 space-y-8" onSubmit={onSubmit}>
            {/* Section: Thông tin cá nhân */}
            <div className="rounded-[2rem] border border-stone-100 bg-white p-6 shadow-sm md:p-8">
              <h2 className="mb-6 flex items-center gap-2 font-heading text-lg font-bold text-stone-900">
                <User className="h-5 w-5 text-accent" />
                Thông tin cơ bản
              </h2>

              <div className="grid gap-6 sm:grid-cols-2">
                <div className="sm:col-span-2 space-y-2">
                  <Label className={cn("vn-label", "text-stone-500")}>
                    Họ và tên <span className="text-red-500">*</span>
                  </Label>
                  <Input id="fullname" className={"vn-input"} placeholder="Nguyễn Văn An" {...register("fullname", { required: true })} />
                </div>

                <div className="sm:col-span-2 space-y-2">
                  <Label className={cn("vn-label", "text-stone-500")}>
                    Số điện thoại
                  </Label>
                  <div className="relative">
                    <Phone className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-500" />
                    <Input
                      id="phone"
                      type="tel"
                      className={cn("vn-input", "pl-10")}
                      placeholder="0xxx xxx xxx"
                      {...register("phone")}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label className={cn("vn-label", "flex items-center gap-1.5 text-stone-500")}>
                    <Calendar className="h-3.5 w-3.5" /> Ngày sinh
                  </Label>
                  <Controller
                    name="date_of_birth"
                    control={control}
                    render={({ field }) => (
                      <MemberDateInput
                        value={field.value}
                        onChange={field.onChange}
                      />
                    )}
                  />
                </div>

                <div className="space-y-2">
                  <Label className={"vn-label"}>Giới tính</Label>
                  <Select
                    value={watch("gender") ?? "other"}
                    onValueChange={(v) => setValue("gender", v as "male" | "female" | "other")}
                  >
                    <SelectTrigger className={cn("vn-input", "flex h-11")}>
                      <SelectValue placeholder="Chọn" />
                    </SelectTrigger>
                    <SelectContent className="rounded-xl">
                      <SelectItem value="male">Nam</SelectItem>
                      <SelectItem value="female">Nữ</SelectItem>
                      <SelectItem value="other">Khác</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="sm:col-span-2 space-y-2">
                  <Label className={cn("vn-label", "flex items-center gap-1.5 text-stone-500")}>
                    <Briefcase className="h-3.5 w-3.5" /> Nghề nghiệp
                  </Label>
                  <Input id="occupation" className={"vn-input"} placeholder="Ví dụ: Kỹ sư, giáo viên…" {...register("occupation")} />
                </div>
              </div>
            </div>

            <VnAddressBlock
              title="Quê quán"
              icon={Globe}
              provinces={provinces}
              provinceId={hometownProvinceId ?? 0}
              onProvinceChange={(nextId, row) => {
                setValue("hometown_province_id", nextId);
                setValue("hometown_communes_id", null);
                setHometownParentId((row?.code ?? row?.province_code ?? nextId) as number | string);
              }}
              communeParentCode={
                hometownParentId != null && hometownParentId !== "" ? String(hometownParentId) : ""
              }
              communesId={hometownCommunesId ?? 0}
              onCommuneChange={(id) => setValue("hometown_communes_id", id)}
              street={watch("hometown_street")}
              onStreetChange={(v) => setValue("hometown_street", v)}
              latitude={hometownLat}
              longitude={hometownLng}
              onMapClick={() => openMapPicker("hometown")}
              provincesLoading={provincesQuery.isPending}
            />

            <VnAddressBlock
              title="Địa chỉ hiện tại"
              icon={MapPin}
              provinces={provinces}
              provinceId={currentProvinceId ?? 0}
              onProvinceChange={(nextId, row) => {
                setValue("current_province_id", nextId);
                setValue("current_communes_id", null);
                setCurrentParentId((row?.code ?? row?.province_code ?? nextId) as number | string);
              }}
              communeParentCode={
                currentParentId != null && currentParentId !== "" ? String(currentParentId) : ""
              }
              communesId={currentCommunesId ?? 0}
              onCommuneChange={(id) => setValue("current_communes_id", id)}
              street={watch("current_street")}
              onStreetChange={(v) => setValue("current_street", v)}
              latitude={currentLat}
              longitude={currentLng}
              onMapClick={() => openMapPicker("current")}
              provincesLoading={provincesQuery.isPending}
            />

            <div className="flex flex-col items-stretch justify-center gap-3 py-6 sm:flex-row sm:justify-end">
              <Button variant="nav" asChild>
                <Link href="/dashboard/settings">Bỏ qua thay đổi</Link>
              </Button>
              <Button
                type="button"
                onClick={onSubmit}
                disabled={updateMutation.isPending || !user}
                loading={updateMutation.isPending}
                className="min-w-[200px]"
              >
                Lưu hồ sơ
              </Button>
            </div>
          </form>
        </div>
      </div>

      <LocationPickerModal
        open={mapPickerOpen}
        onClose={() => setMapPickerOpen(false)}
        onSelect={handleLocationSelect}
        initialLat={mapPickerTarget === "hometown" ? (hometownLat ? Number(hometownLat) : null) : (currentLat ? Number(currentLat) : null)}
        initialLng={mapPickerTarget === "hometown" ? (hometownLng ? Number(hometownLng) : null) : (currentLng ? Number(currentLng) : null)}
        title={mapPickerTarget === "hometown" ? "Chọn vị trí Quê quán" : "Chọn vị trí hiện tại"}
      />
    </AppLayout>
  );
}
