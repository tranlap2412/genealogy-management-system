"use client";

import { AddressDetailModal } from "@/components/profile/AddressDetailModal";
import { Button } from "@/components/ui/button";
import { useGenealogyPermissions } from "@/lib/hooks/use-genealogy-permissions";
import { type ApiUserAddress } from "@/lib/types/auth";
import type { MemberBiography, MemberDetail } from "@/lib/types/genealogy";
import { type RelationshipType } from "@/lib/types/master";
import { cn, getAvatarSrc } from "@/lib/utils/index";
import { Heart, History, Link2, MapPin, ShieldCheck, User, X } from "lucide-react";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { MemberBiographyTab } from "./member-detail/MemberBiographyTab";
import { MemberFamilyTab } from "./member-detail/MemberFamilyTab";
import { MemberLocationsTab } from "./member-detail/MemberLocationsTab";
import { MemberOverviewTab } from "./member-detail/MemberOverviewTab";
import { MemberAvatar } from "./MemberAvatar";

type TabType = "OVERVIEW" | "BIOGRAPHY" | "FAMILY" | "LOCATIONS";

interface MemberDetailSidebarProps {
  /** Khi true, áp dụng quyền từ master (sau khi tree + master đã tải). */
  rbacStrict?: boolean;
  /** `tree.user_role` từ API — dùng cho RBAC trong sidebar. */
  userRole?: string | null;
  member: MemberDetail | null;
  onClose: () => void;
  onEdit: (tab?: "info" | "address") => void;
  onDelete: () => void;
  onQuickAddRelation: (type: RelationshipType) => void;
  onAddBiography: () => void;
  onEditBiography: (bio: MemberBiography) => void;
  onDeleteBiography: (id: number) => void;
  onSelectMember?: (id: number) => void;
  onInvite?: () => void;
  onManageRelationships?: () => void;
  loading?: boolean;
}

export function MemberDetailSidebar({
  rbacStrict = false,
  userRole,
  member,
  onClose,
  onEdit,
  onDelete,
  onQuickAddRelation,
  onAddBiography,
  onEditBiography,
  onDeleteBiography,
  onSelectMember,
  loading,
  onInvite,
  onManageRelationships
}: MemberDetailSidebarProps) {
  const {
    canManageMember: canManageMemberStrict,
    canInviteUser: canInviteUserStrict,
    canManageBiography: canManageBiographyStrict,
    canManageRelationship: canManageRelationshipStrict,
  } = useGenealogyPermissions(userRole ?? null);
  const canManageMember = rbacStrict ? canManageMemberStrict : true;
  const canInviteUser = rbacStrict ? canInviteUserStrict : true;
  const canManageBiography = rbacStrict ? canManageBiographyStrict : true;
  const canManageRelationship = rbacStrict ? canManageRelationshipStrict : true;

  const [isZoomOpen, setIsZoomOpen] = useState(false);

  const [addressDetail, setAddressDetail] = useState<{ open: boolean; address: ApiUserAddress | null; title: string }>({
    open: false,
    address: null,
    title: ""
  });

  const router = useRouter();
  const searchParams = useSearchParams();
  const activeTab = (searchParams.get("tab") as TabType) || "OVERVIEW";

  const handleTabChange = (tab: TabType) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set("tab", tab);
    router.push(`?${params.toString()}`, { scroll: false });
  };

  const bioCount = member?.member?.biographies?.length ?? 0;
  const showBiographyTab = !rbacStrict || canManageBiography || bioCount > 0;

  const tabs = useMemo(
    () =>
      [
        { id: "OVERVIEW" as const, label: "Tổng quan", icon: User },
        ...(showBiographyTab ? [{ id: "BIOGRAPHY" as const, label: "Tiểu sử", icon: History }] : []),
        { id: "FAMILY" as const, label: "Gia đình", icon: Heart },
        { id: "LOCATIONS" as const, label: "Địa chỉ", icon: MapPin },
      ],
    [showBiographyTab]
  );

  useEffect(() => {
    if (!showBiographyTab && activeTab === "BIOGRAPHY") {
      const params = new URLSearchParams(searchParams.toString());
      params.set("tab", "OVERVIEW");
      router.replace(`?${params.toString()}`, { scroll: false });
    }
  }, [showBiographyTab, activeTab, router, searchParams]);

  if (!member && !loading) return null;

  return (
    <>
      <div
        className={cn(
          "fixed inset-0 z-[105] bg-stone-900/10 backdrop-blur-[2px] transition-opacity duration-300",
          member || loading ? "opacity-100" : "pointer-events-none opacity-0"
        )}
        onClick={onClose}
      />

      <div
        className={cn(
          "fixed inset-y-0 right-0 z-[110] w-[100vw] sm:w-full sm:max-w-2xl bg-white shadow-2xl transition-transform duration-500 ease-in-out",
          member || loading ? "translate-x-0" : "translate-x-full"
        )}
      >
        <div className="flex h-full flex-col overflow-y-auto sm:overflow-y-hidden scrollbar-autohide">
          <header className="relative shrink-0 w bg-stone-900 overflow-hidden">
            <div className="absolute inset-0 opacity-50 bg-[url('https://www.transparenttextures.com/patterns/wood-pattern.png')]" />
            <div className="absolute inset-0 bg-gradient-to-t from-stone-900 via-stone-900/60 to-transparent" />

            <Button
              variant="ghost"
              size="icon"
              className="absolute right-4 top-4 h-9 w-9 rounded-full bg-white/10 text-white hover:bg-white/20 backdrop-blur-md z-30 transition-all border border-white/5"
              onClick={onClose}
            >
              <X className="h-5 w-5" />
            </Button>

            <div className="relative px-4 sm:px-10 pb-6 pt-10 sm:pt-16 z-10 flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-8">
              <div className="flex-1 flex flex-row items-center gap-4 sm:gap-6 min-w-0">
                <div className="group relative h-20 w-20 sm:h-28 sm:w-28 shrink-0">
                  <MemberAvatar
                    src={member?.member?.avatar}
                    gender={member?.member?.gender}
                    name={member?.member?.fullname}
                    className="h-full w-full rounded-2xl sm:rounded-[2rem] border-2 border-white/80 bg-white shadow-xl ring-1 ring-white/10"
                    iconClassName="h-10 w-10 sm:h-14 sm:w-14"
                    showZoomIcon
                    onZoom={() => setIsZoomOpen(true)}
                  />
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1.5 overflow-x-auto scrollbar-none">
                    <span className={cn(
                      "rounded-full px-2 py-0.5 text-[10px] sm:text-[11px] font-black uppercase tracking-widest whitespace-nowrap",
                      member?.member?.life_status === "ALIVE" ? "bg-emerald-500 text-white" : "bg-stone-400 text-white"
                    )}>
                      {member?.member?.life_status === "ALIVE" ? "Còn sống" : "Đã mất"}
                    </span>
                    <span className="rounded-full bg-white/10 backdrop-blur-md px-2 py-0.5 text-[10px] sm:text-[11px] font-black uppercase tracking-widest text-white ring-1 ring-white/30 whitespace-nowrap">
                      Thế hệ {typeof member?.member?.level === 'number' ? member.member.level : 1}
                    </span>
                  </div>
                  <div className="flex flex-col gap-2">
                    <div className="flex items-center flex-wrap gap-2">
                      <h2 className="font-heading text-xl sm:text-3xl font-black text-white drop-shadow-lg leading-tight">
                        {member?.member?.fullname || (loading ? "..." : "")}
                      </h2>
                      <div className="flex items-center gap-1.5 pt-1">
                        {(member?.member?.status === 'ACTIVE' || !!member?.member?.linked_user_id) && (
                          <div className="flex items-center gap-1.5 px-3 py-1 bg-emerald-500/20 backdrop-blur-md rounded-full border border-emerald-400/30 shadow-lg shadow-emerald-500/20">
                            <ShieldCheck className="h-4 w-4 text-emerald-400" />
                            <span className="text-[10px] font-black uppercase tracking-widest text-emerald-400">Xác thực KYC</span>
                          </div>
                        )}
                        {!!member?.member?.linked_user_id && (
                          <div className="flex items-center gap-1.5 px-3 py-1 bg-blue-500/20 backdrop-blur-md rounded-full border border-blue-400/30 shadow-lg shadow-blue-500/20">
                            <Link2 className="h-4 w-4 text-blue-400" />
                            <span className="text-[10px] font-black uppercase tracking-widest text-blue-400">Đã Liên Kết</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="relative px-4 sm:px-10 pb-0 z-10">
              <div className="flex items-center gap-2 sm:gap-4 overflow-x-auto scrollbar-none pb-2">
                {tabs.map((tab) => {
                  const Icon = tab.icon;
                  return (
                    <button
                      type="button"
                      key={tab.id}
                      onClick={() => handleTabChange(tab.id)}
                      className={cn(
                        "flex items-center gap-2 px-3 sm:px-4 py-2 sm:py-2.5 rounded-t-xl sm:rounded-t-2xl text-[11px] sm:text-[12px] font-black uppercase tracking-widest transition-all cursor-pointer whitespace-nowrap",
                        activeTab === tab.id
                          ? "bg-white text-stone-900 shadow-[0_-4px_10px_rgba(0,0,0,0.05)] border-t-2 border-accent"
                          : "text-white/60 hover:text-white hover:bg-white/5"
                      )}
                    >
                      <Icon className={cn("h-3 w-3 sm:h-3.5 sm:w-3.5", activeTab === tab.id ? "text-accent" : "")} />
                      {tab.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </header>

          <div className="flex-none sm:flex-1 sm:overflow-y-auto px-4 py-8 sm:px-12 space-y-10 scrollbar-autohide relative">
            {loading ? (
              <div className="flex flex-col items-center justify-center h-64 space-y-4">
                <div className="h-10 w-10 border-4 border-accent border-t-transparent rounded-full animate-spin" />
                <p className="text-[13px] font-black text-stone-500 uppercase tracking-widest animate-pulse">Đang truy xuất thông tin...</p>
              </div>
            ) : member ? (
              <div className="pb-20">
                {activeTab === "OVERVIEW" && (
                  <MemberOverviewTab
                    member={member}
                    onInvite={onInvite}
                    onEdit={onEdit}
                    onDelete={onDelete}
                    onQuickAddRelation={onQuickAddRelation}
                    canManageMember={canManageMember}
                    canInviteUser={canInviteUser}
                  />
                )}
                {activeTab === "BIOGRAPHY" && (
                  <MemberBiographyTab
                    member={member}
                    onAddBiography={onAddBiography}
                    onEditBiography={onEditBiography}
                    onDeleteBiography={onDeleteBiography}
                    canManageMemberBiography={canManageBiography}
                  />
                )}
                {activeTab === "FAMILY" && (
                  <MemberFamilyTab
                    member={member}
                    onSelectMember={onSelectMember}
                    onManageRelationships={onManageRelationships}
                    canManageRelationship={canManageRelationship}
                  />
                )}
                {activeTab === "LOCATIONS" && (
                  <MemberLocationsTab
                    member={member}
                    onEdit={onEdit}
                    canManageMember={canManageMember}
                  />
                )}
              </div>
            ) : null}
          </div>
        </div>
      </div>

      <AddressDetailModal
        open={addressDetail.open}
        address={addressDetail.address}
        title={addressDetail.title}
        onClose={() => setAddressDetail(p => ({ ...p, open: false }))}
      />

      {/* Image Zoom Modal */}
      {isZoomOpen && member?.member?.avatar && (
        <div
          className="fixed inset-0 z-[200] flex items-center justify-center bg-stone-900/90 p-4 sm:p-20 backdrop-blur-md animate-in fade-in duration-300"
          onClick={() => setIsZoomOpen(false)}
        >
          <div className="relative max-w-4xl w-full h-full flex items-center justify-center">
            <Button
              variant="ghost"
              size="icon"
              className="absolute top-0 right-0 sm:-top-12 sm:-right-12 h-10 w-10 sm:h-12 sm:w-12 rounded-full bg-white/10 text-white hover:bg-white/20 z-50"
              onClick={(e) => {
                e.stopPropagation();
                setIsZoomOpen(false);
              }}
            >
              <X className="h-6 w-6 sm:h-8 sm:w-8" />
            </Button>
            <Image
              src={getAvatarSrc(member.member.avatar, member.member.gender)}
              alt={member.member.fullname}
              width={800}
              height={800}
              className="max-h-full max-w-full rounded-2xl shadow-2xl object-contain animate-in zoom-in-95 duration-300"
            />
          </div>
        </div>
      )}
    </>
  );
}
