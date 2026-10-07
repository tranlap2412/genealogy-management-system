"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import { LocationPickerModal } from "@/components/common/LocationPickerModal";
import { VnAddressBlock } from "@/components/common/VnAddressBlock";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { useProvinces } from "@/lib/hooks/use-common";
import {
  useCreateMemberMutation, useCreateRelationshipMutation, useUpdateMemberMutation
} from "@/lib/hooks/use-genealogy";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { mapMemberAddressFromApi, type MemberAddressFormState } from "@/lib/mappers/address";
import { CommonService } from "@/lib/services/common";
import type { AddressPayload, CreateMemberPayload, GenealogyMember, UpdateMemberPayload } from "@/lib/types/genealogy";
import type { Gender, LifeStatus, RelationshipType } from "@/lib/types/master";
import { cn, getAvatarSrc } from "@/lib/utils/index";
import { Briefcase, Camera, Info, Link as LinkIcon, Loader2, MapPin, MapPinned, Sparkles, Trash2, Upload, UserPlus, X } from "lucide-react";
import Image from "next/image";
import { toast } from "sonner";
import { MemberBasicInfoFields } from "./MemberBasicInfoFields";

interface MemberFormModalProps {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
  onDelete?: (id: number) => void;
  onQuickAddRelation?: (type: RelationshipType) => void;
  onNavigateToLocations?: () => void;
  isOwner?: boolean;
  treeId: number;
  editingMember?: GenealogyMember | null;
  initialTab?: "info" | "address";
  relationContext?: {
    type: RelationshipType;
    sourceId: number;
    sourceName: string;
  } | null;
}

export function MemberFormModal({
  open,
  onClose,
  onSuccess,
  onDelete,
  treeId,
  editingMember,
  initialTab = "info",
  relationContext
}: MemberFormModalProps) {
  const [activeTab, setActiveTab] = useState<"info" | "address">("info");

  useEffect(() => {
    if (open && initialTab) {
      setActiveTab(initialTab);
    }
  }, [open, initialTab]);
  const [uploading, setUploading] = useState(false);
  const [lifeStatus, setLifeStatus] = useState<LifeStatus>("ALIVE");
  const inputRef = useRef<HTMLInputElement>(null);

  const createMember = useCreateMemberMutation();
  const updateMember = useUpdateMemberMutation();
  const createRelationship = useCreateRelationshipMutation();

  const { data: provinces = [] } = useProvinces();

  const [formData, setFormData] = useState<Partial<CreateMemberPayload>>({
    fullname: "",
    gender: "male",
    phone: "",
    occupation: "",
    date_of_birth: "",
    date_of_death: "",
    avatar: "",
    tree_id: treeId,
  });

  const [addresses, setAddresses] = useState({
    hometown: { province_id: null as number | null, communes_id: null as number | null, street: null as string | null, latitude: null as string | null, longitude: null as string | null },
    current: { province_id: null as number | null, communes_id: null as number | null, street: null as string | null, latitude: null as string | null, longitude: null as string | null },
    grave: { province_id: null as number | null, communes_id: null as number | null, street: null as string | null, latitude: null as string | null, longitude: null as string | null },
  });

  const [mapPicker, setMapPicker] = useState<{ open: boolean; type: "hometown" | "current" | "grave" }>({
    open: false,
    type: "hometown",
  });

  useEffect(() => {
    if (open) {
      if (editingMember) {
        setFormData({
          fullname: editingMember.fullname,
          gender: editingMember.gender,
          phone: editingMember.phone || "",
          occupation: editingMember.occupation || "",
          date_of_birth: editingMember.date_of_birth?.split("T")[0] || "",
          date_of_death: editingMember.date_of_death?.split("T")[0] || "",
          avatar: editingMember.avatar || "",
          life_status: editingMember.life_status || "ALIVE",
          tree_id: treeId,
        });
        setLifeStatus(editingMember.life_status || "ALIVE");

        setAddresses({
          hometown: mapMemberAddressFromApi(editingMember.hometown_address),
          current: mapMemberAddressFromApi(editingMember.current_address),
          grave: mapMemberAddressFromApi(editingMember.grave_address),
        });
      } else {
        setFormData({ fullname: "", gender: "male", phone: "", occupation: "", life_status: "ALIVE", date_of_birth: "", date_of_death: "", avatar: "", tree_id: treeId });
        setLifeStatus("ALIVE");
        setAddresses({
          hometown: { province_id: null, communes_id: null, street: null, latitude: null, longitude: null },
          current: { province_id: null, communes_id: null, street: null, latitude: null, longitude: null },
          grave: { province_id: null, communes_id: null, street: null, latitude: null, longitude: null },
        });
      }
    }
  }, [open, editingMember, treeId]);


  const handleAvatarUpload = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    try {
      const filename = await CommonService.singleUpload(file);
      setFormData(prev => ({ ...prev, avatar: filename }));
      toast.success("Tải ảnh hồ sơ thành công!");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Tải ảnh thất bại.");
    } finally {
      setUploading(false);
    }
  }, []);


  const handleAddressChange = useCallback((
    type: keyof typeof addresses,
    field: keyof MemberAddressFormState,
    value: string | number | null
  ) => {
    setAddresses(prev => {
      const newAddr = { ...prev[type], [field]: value };
      if (field === "province_id") {
        newAddr.communes_id = null;
      }
      return { ...prev, [type]: newAddr };
    });
  }, [addresses]);


  const handleSubmit = useCallback(async () => {
    if (!formData.fullname) {
      toast.error("Vui lòng nhập tên thành viên.");
      return;
    }

    const formatAddr = (addr: MemberAddressFormState): AddressPayload | null => {
      if (!addr.province_id) return null;
      return {
        province_id: Number(addr.province_id),
        communes_id: addr.communes_id ? Number(addr.communes_id) : null,
        street: addr.street || null,
        latitude: addr.latitude ? String(addr.latitude) : null,
        longitude: addr.longitude ? String(addr.longitude) : null,
      };
    };

    const basePayload: Omit<CreateMemberPayload, "tree_id"> = {
      fullname: formData.fullname ?? "",
      gender: (formData.gender as Gender) ?? "male",
      phone: formData.phone || null,
      occupation: formData.occupation || null,
      life_status: lifeStatus,
      date_of_birth: formData.date_of_birth || null,
      date_of_death: lifeStatus === "DECEASED" ? (formData.date_of_death || null) : null,
      linked_user_id: formData.linked_user_id ?? null,
      metadata: formData.metadata ?? null,
      hometown_address: formatAddr(addresses.hometown),
      current_address: formatAddr(addresses.current),
      grave_address: lifeStatus === "DECEASED" ? formatAddr(addresses.grave) : null,
    };

    const finalPayload: Partial<UpdateMemberPayload> & Record<string, unknown> = { ...basePayload };

    if (formData.avatar === null) {
      finalPayload.avatar = null;
    } else if (formData.avatar && formData.avatar !== editingMember?.avatar) {
      finalPayload.avatar = formData.avatar;
    } else if (!formData.avatar && !editingMember?.avatar) {
      delete finalPayload.avatar;
    }

    if (editingMember) {
      updateMember.mutate(
        { id: editingMember.id, payload: finalPayload as UpdateMemberPayload },
        {
          onSuccess: () => {
            onSuccess();
            onClose();
          },
          onError: (err: unknown) => {
            const e = err as { response?: { data?: { message?: string } }; message?: string };
            toast.error(e.response?.data?.message || e.message || "Cập nhật hồ sơ thất bại!");
          }
        }
      );
    } else {
      const createPayload = { ...finalPayload, tree_id: treeId } as CreateMemberPayload;
      createMember.mutate(createPayload, {
        onSuccess: (newMember) => {
          if (relationContext && relationContext.sourceId) {
            const isChildOf = relationContext.type === "CHILD_OF";
            createRelationship.mutate({
              tree_id: treeId,
              source_member_id: isChildOf ? newMember.id : Number(relationContext.sourceId),
              target_member_id: isChildOf ? Number(relationContext.sourceId) : newMember.id,
              type: relationContext.type
            }, {
              onSuccess: () => {
                const relText = relationContext.type === "CHILD_OF" ? "Cha/Mẹ - Con" : "Vợ - Chồng";
                toast.success(`Đã tự động kết nối quan hệ ${relText} thành công!`);
                onSuccess();
                onClose();
              },
              onError: (err: unknown) => {
                const e = err as { response?: { data?: { message?: string } }; message?: string };
                toast.error(e.response?.data?.message || e.message || "Kết nối quan hệ thất bại.");
                onSuccess();
                onClose();
              }
            });
          } else {
            toast.success("Thành viên đã được khởi tạo!");
            onSuccess();
            onClose();
          }
        },
        onError: (err: unknown) => {
          const e = err as { response?: { data?: { message?: string } }; message?: string };
          toast.error(e.response?.data?.message || e.message || "Khởi tạo thành viên thất bại.");
        }
      });
    }
  }, [formData, lifeStatus, addresses, editingMember, treeId, relationContext, createMember, updateMember, createRelationship, onSuccess, onClose]);


  const isPending = createMember.isPending || updateMember.isPending || createRelationship.isPending;

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[150] flex items-center justify-center bg-stone-800/40 p-4 backdrop-blur-sm animate-in fade-in duration-200" onClick={onClose}>
      <div
        className="flex h-full max-h-[98vh] sm:max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl md:rounded-[3rem] border border-stone-200 bg-white shadow-2xl shadow-stone-900/40 animate-in zoom-in-95 duration-300 relative"
        onClick={(e) => e.stopPropagation()}
      >

        <header className="relative border-b border-stone-100 bg-stone-50/50 px-5 py-4 sm:px-8 sm:py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3 sm:gap-4">
              <div className="flex h-9 w-9 sm:h-12 sm:w-12 items-center justify-center rounded-lg sm:rounded-xl bg-accent/10 text-accent">
                {editingMember ? <Sparkles className="h-5 w-5 sm:h-6 sm:w-6" /> : <UserPlus className="h-5 w-5 sm:h-6 sm:w-6" />}
              </div>
              <div>
                <h2 className="font-heading text-sm sm:text-2xl font-black text-stone-900 leading-tight">
                  {editingMember ? "Chỉnh sửa hồ sơ" : "Thêm thành viên mới"}
                </h2>
                <div className="flex items-center gap-2 mt-0.5 sm:mt-1">
                  <span className="h-1 w-1 sm:h-1.5 sm:w-1.5 rounded-full bg-accent animate-pulse" />
                  <p className="text-[10px] sm:text-[12px] font-black text-stone-500 uppercase tracking-widest italic">Gia phả ID: <span className="text-accent">{treeId}</span></p>
                </div>
              </div>
            </div>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={onClose}
              className="h-10 w-10 rounded-full bg-stone-100 p-0 text-stone-500 transition-all hover:bg-stone-200 hover:text-stone-900 shadow-sm ring-1 ring-stone-900/5 active:scale-95 z-10"
              aria-label="Đóng"
            >
              <X className="h-5 w-5" />
            </Button>
          </div>

          <div className="mt-3 sm:mt-6 flex items-center p-1 bg-stone-100 rounded-xl sm:rounded-2xl w-full sm:w-fit border border-stone-200/50">
            <button
              type="button"
              onClick={() => setActiveTab("info")}
              className={cn(
                "flex-1 sm:flex-none px-3 sm:px-5 py-2 sm:py-2.5 rounded-xl text-[10px] sm:text-[12px] font-black uppercase tracking-widest transition-all whitespace-nowrap",
                activeTab === "info"
                  ? "bg-white text-stone-900 shadow-sm ring-1 ring-stone-900/5"
                  : "text-stone-500 hover:text-stone-500 hover:bg-white/50"
              )}
            >
              Thông tin Cá nhân
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("address")}
              className={cn(
                "flex-1 sm:flex-none px-3 sm:px-5 py-2 sm:py-2.5 rounded-xl text-[10px] sm:text-[12px] font-black uppercase tracking-widest transition-all whitespace-nowrap",
                activeTab === "address"
                  ? "bg-white text-stone-900 shadow-sm ring-1 ring-stone-900/5"
                  : "text-stone-500 hover:text-stone-500 hover:bg-white/50"
              )}
            >
              Địa chỉ khác
            </button>
          </div>
        </header>

        {relationContext && !editingMember && (
          <div className="mx-8 mt-6 flex items-center gap-3 rounded-2xl bg-accent/5 p-4 border border-accent/10">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent text-white">
              <LinkIcon className="h-5 w-5" />
            </div>
            <div>
              <p className="text-[12px] font-black uppercase tracking-[0.15em] text-accent/60">Tự động kết nối quan hệ</p>
              <h4 className="text-sm font-bold text-stone-900">
                Làm <span className="text-accent">{relationContext.type === "CHILD_OF" ? "Con" : "Vợ/Chồng"}</span> của <span className="text-accent">{relationContext.sourceName}</span>
              </h4>
            </div>
          </div>
        )}

        <div className="flex-1 overflow-y-auto p-4 sm:p-8 custom-scrollbar bg-stone-50/30">
          {activeTab === "info" ? (
            <div className="flex flex-col gap-8 lg:flex-row lg:items-start">
              <div className="w-full lg:w-48 xl:w-56 shrink-0 space-y-4">
                <div className="rounded-2xl sm:rounded-3xl border border-stone-200 bg-white p-4 sm:p-6 shadow-sm shadow-stone-200/40">
                  <div className="group relative h-28 w-28 mx-auto sm:h-36 sm:w-36 lg:h-40 lg:w-40 xl:h-44 xl:w-44">
                    <div className="relative h-full w-full overflow-hidden rounded-2xl sm:rounded-[2.5rem] border-2 border-dashed border-stone-100 bg-stone-50 transition-all group-hover:border-accent group-hover:bg-accent/5 shadow-inner">
                      {formData.avatar ? (
                        <Image
                          src={getAvatarSrc(formData.avatar, formData.gender)}
                          alt="Avatar"
                          fill
                          className="object-cover transition-transform duration-700 group-hover:scale-110"
                        />
                      ) : (
                        <div className="flex h-full w-full flex-col items-center justify-center text-stone-500">
                          <Upload className="mb-0.5 h-6 w-6 sm:h-8 sm:w-8 opacity-20" />
                          <span className="text-[10px] sm:text-[12px] font-bold uppercase tracking-[0.18em] opacity-40">Tải ảnh</span>
                        </div>
                      )}

                      {uploading && (
                        <div className="absolute inset-0 flex items-center justify-center bg-white/60 backdrop-blur-sm">
                          <Loader2 className="h-6 w-6 animate-spin text-accent" />
                        </div>
                      )}

                      <div className="absolute inset-0 cursor-pointer opacity-0 z-10">
                        <input
                          ref={inputRef}
                          type="file"
                          accept="image/*"
                          className="h-full w-full cursor-pointer"
                          onChange={handleAvatarUpload}
                        />
                      </div>
                    </div>

                    {formData.avatar && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={() => setFormData(p => ({ ...p, avatar: null }))}
                        className="absolute -top-1 -right-1 h-8 w-8 rounded-full bg-white shadow-xl border border-red-100 text-red-500 group-hover:scale-110 transition-transform p-0 z-30"
                        title="Xóa ảnh"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    )}
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => inputRef.current?.click()}
                      className="absolute -bottom-2 -right-2 h-10 w-10 rounded-full bg-white shadow-xl border border-stone-100 text-accent group-hover:scale-110 transition-transform p-0 z-20"
                    >
                      <Camera className="h-5 w-5" />
                    </Button>
                  </div>

                  <div className="mt-6 text-center">
                    <p className="text-[12px] font-black uppercase tracking-widest text-stone-500">Ảnh đại diện</p>
                    <p className="mt-1 text-[12px] text-stone-500 italic leading-tight">Hỗ trợ JPG, PNG</p>
                  </div>
                </div>

                <div className="rounded-2xl sm:rounded-3xl border border-stone-200 bg-white p-4 sm:p-6 shadow-sm shadow-stone-200/40">
                  <div className="flex items-center justify-between gap-3 mb-4">
                    <div className="flex items-center gap-2">
                      <div className={cn("h-2 w-2 rounded-full",
                        lifeStatus === "ALIVE" ? "bg-emerald-500" : "bg-stone-400"
                      )} />
                      <p className="text-[12px] font-black uppercase tracking-widest text-stone-500">Trạng thái</p>
                    </div>
                    <Switch
                      checked={lifeStatus === "ALIVE"}
                      onCheckedChange={(val) => {
                        const newStatus = val ? "ALIVE" : "DECEASED";
                        setLifeStatus(newStatus);
                        if (val) {
                          setFormData(p => ({ ...p, date_of_death: "" }));
                        }
                      }}
                      className="data-[state=checked]:bg-emerald-500"
                    />
                  </div>
                  <p className="text-[12px] text-stone-500 leading-relaxed font-bold italic">
                    {lifeStatus === "ALIVE" ? "Hiện đang còn sống" : "Đã mất (Mộ phần)"}
                  </p>
                </div>
              </div>

              <MemberBasicInfoFields
                formData={formData}
                setFormData={setFormData}
                lifeStatus={lifeStatus}
              />
            </div>
          ) : (
            <div className="space-y-8 pb-4">
              {(["hometown", "current"] as const).map((type) => {
                const Icon = type === "hometown" ? MapPin : Briefcase;
                const title = type === "hometown" ? "Quê quán" : "Nơi ở hiện nay";
                const pid = addresses[type].province_id;
                const provinceRow = provinces.find((p) => Number(p.id) === pid);
                const parentCode = String(provinceRow?.code ?? provinceRow?.province_code ?? pid ?? "");
                return (
                  <VnAddressBlock
                    key={type}
                    title={title}
                    icon={Icon}
                    provinces={provinces}
                    provinceId={pid}
                    onProvinceChange={(nextId) => handleAddressChange(type, "province_id", nextId)}
                    communeParentCode={parentCode}
                    communesId={addresses[type].communes_id}
                    onCommuneChange={(v) => handleAddressChange(type, "communes_id", v)}
                    street={addresses[type].street || ""}
                    onStreetChange={(v) => handleAddressChange(type, "street", v)}
                    latitude={addresses[type].latitude || null}
                    longitude={addresses[type].longitude || null}
                    onMapClick={() => setMapPicker({ open: true, type })}
                  />
                );
              })}

              {lifeStatus === "DECEASED" && (() => {
                const gPid = addresses.grave.province_id;
                const gRow = provinces.find((p) => Number(p.id) === gPid);
                return (
                  <VnAddressBlock
                    grave
                    title="Nơi an nghỉ (Mộ phần)"
                    subtitle="Thông tin tâm linh"
                    icon={MapPinned}
                    provinces={provinces}
                    provinceId={gPid}
                    onProvinceChange={(nextId) => handleAddressChange("grave", "province_id", nextId)}
                    communeParentCode={String(gRow?.code ?? gRow?.province_code ?? gPid ?? "")}
                    communesId={addresses.grave.communes_id}
                    onCommuneChange={(v) => handleAddressChange("grave", "communes_id", v)}
                    street={addresses.grave.street || ""}
                    onStreetChange={(v) => handleAddressChange("grave", "street", v)}
                    latitude={addresses.grave.latitude || null}
                    longitude={addresses.grave.longitude || null}
                    onMapClick={() => setMapPicker({ open: true, type: "grave" })}
                  />
                );
              })()}
            </div>
          )}
        </div>

        <footer className="flex items-center justify-between border-t border-stone-100 bg-stone-50/50 px-5 py-3.5 sm:px-8 sm:py-5 shrink-0">
          <div className="hidden lg:flex items-center gap-2 text-stone-500">
            <Info className="h-4 w-4" />
            <span className="text-[11px] font-medium italic">Thông tin sẽ được cập nhật lên hệ thống.</span>
          </div>
          <div className="flex items-center gap-2 sm:gap-3 w-full sm:w-auto">
            <Button variant="nav" className="h-10 sm:h-12 flex-1 sm:min-w-[100px] text-[12px] sm:text-[13px] rounded-full" onClick={onClose} disabled={isPending}>
              Hủy
            </Button>
            <Button className="h-10 sm:h-12 flex-1 sm:min-w-[140px] text-[12px] sm:text-[13px] font-bold rounded-full" onClick={handleSubmit} disabled={isPending}>
              {isPending ? <Loader2 className="h-5 w-5 animate-spin" /> : editingMember ? "Lưu thay đổi" : "Thêm thành viên"}
            </Button>
          </div>
        </footer>

        <LocationPickerModal
          open={mapPicker.open}
          onClose={() => setMapPicker(p => ({ ...p, open: false }))}
          onSelect={(lat, lng) => {
            handleAddressChange(mapPicker.type, "latitude", String(lat));
            handleAddressChange(mapPicker.type, "longitude", String(lng));
          }}
          initialLat={addresses[mapPicker.type].latitude !== "" ? Number(addresses[mapPicker.type].latitude) : null}
          initialLng={addresses[mapPicker.type].longitude !== "" ? Number(addresses[mapPicker.type].longitude) : null}
          title={`Chọn vị trí cho ${mapPicker.type === 'hometown' ? 'Quê quán' : mapPicker.type === 'current' ? 'Nơi ở' : 'Mộ phần'}`}
        />
      </div>
    </div>
  );
}
