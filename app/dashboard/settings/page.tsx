"use client";

import AppLayout from "@/components/layout/AppLayout";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { isRemoteOrBlobAvatarSrc } from "@/lib/client/user-avatar";
import { useAuth } from "@/lib/state/AuthContext";
import { getAvatarSrc } from "@/lib/utils/index";
import {
    Briefcase, History, KeyRound,
    Lock, Mail, MapPin, Phone,
    ShieldCheck, UserCircle, X
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";

export default function DashboardSettingsPage() {
  const { user, isLoading } = useAuth();
  const [zoomOpen, setZoomOpen] = useState(false);

  const st = user?.kyc_record?.status?.toLowerCase().trim() ?? "";
  const kycApproved = user?.kyc === true || st === "approve";
  const kycWaiting = st === "waiting";
  const kycRejected = st === "reject";
  const twoFaEnabled = Boolean(user?.mfa);

  const kycLabel = kycApproved ? "Đã duyệt" : kycWaiting ? "Đang chờ" : kycRejected ? "Từ chối" : "Chưa gửi";
  const kycVariant = kycApproved ? "success" : kycWaiting ? "gold" : kycRejected ? "destructive" : "outline";

  const avatarSrc = getAvatarSrc(user?.avatar);

  return (
    <AppLayout>
      <div className="mx-auto max-w-3xl space-y-6">
        <header className="mb-2">
          <p className="mb-2 flex items-center gap-2 text-[13px] font-semibold tracking-wide text-accent">
            <span className="h-px w-6 bg-accent/30" />
            Tài khoản
          </p>
          <h1 className="font-heading text-2xl font-extrabold text-stone-900 md:text-3xl">Hồ sơ & bảo mật</h1>
          <p className="mt-2 text-sm text-stone-500">Quản lý thông tin cá nhân, KYC và xác thực hai bước ở cùng một nơi.</p>
        </header>

        <div className="overflow-hidden rounded-4xl border border-stone-200 bg-white shadow-sm">
          <div className="border-b border-stone-100 bg-stone-50/80 px-6 py-5 md:px-8">
            <h2 className="flex items-center gap-2 text-base font-bold text-stone-900">
              <UserCircle className="h-5 w-5 text-accent" />
              Hồ sơ cá nhân
            </h2>
          </div>
          <div className="flex flex-col items-center text-center gap-6 px-6 py-6 md:px-8 sm:flex-row sm:items-center sm:text-left">
            {isLoading ? (
              <Skeleton className="h-24 w-24 shrink-0 rounded-full" />
            ) : (
              <div
                className="relative h-24 w-24 shrink-0 cursor-zoom-in overflow-hidden rounded-full border-2 border-stone-100 bg-stone-50 shadow-sm transition-transform hover:scale-105 active:scale-95"
                onClick={() => setZoomOpen(true)}
              >
                <Image
                  src={avatarSrc}
                  alt={user?.fullname || "Avatar"}
                  fill
                  className="object-cover"
                  unoptimized={isRemoteOrBlobAvatarSrc(avatarSrc)}
                />
              </div>
            )}
            <div className="flex-1 space-y-2">
              {isLoading ? (
                <>
                  <Skeleton className="h-6 w-48 rounded" />
                  <Skeleton className="h-4 w-32 rounded" />
                  <Skeleton className="h-3 w-40 rounded" />
                </>
              ) : (
                <>
                  <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-start">
                    <p className="text-lg font-bold text-stone-900">{user?.fullname || user?.name || "Thành viên"}</p>
                    {user?.gender && (
                      <span className="inline-flex items-center rounded-full bg-stone-100 px-2.5 py-0.5 text-[12px] font-bold uppercase tracking-wider text-stone-500">
                        {user.gender === "male" ? "Nam" : user.gender === "female" ? "Nữ" : "Khác"}
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-stone-500">{user?.email || "—"}</p>
                  {user?.occupation && (
                    <div className="flex items-center justify-center gap-1.5 text-[13px] text-stone-500 sm:justify-start">
                      <Briefcase className="h-3 w-3" />
                      <span>{user.occupation}</span>
                    </div>
                  )}
                </>
              )}
            </div>
            {!isLoading && (
              <Button asChild variant="tonal" className="rounded-full px-10">
                <Link href="/dashboard/profile/edit">Sửa hồ sơ</Link>
              </Button>
            )}
          </div>
          <div className="grid gap-4 border-t border-stone-100 px-6 py-5 text-sm sm:grid-cols-2 md:px-8">
            {isLoading ? (
              <>
                <div className="space-y-2"><Skeleton className="h-3 w-20 rounded" /><Skeleton className="h-4 w-40 rounded" /></div>
                <div className="space-y-2"><Skeleton className="h-3 w-20 rounded" /><Skeleton className="h-4 w-40 rounded" /></div>
                <div className="sm:col-span-2 space-y-2"><Skeleton className="h-3 w-20 rounded" /><Skeleton className="h-4 w-full rounded" /></div>
              </>
            ) : (
              <>
                <div className="flex items-start gap-2 text-stone-700">
                  <Mail className="mt-0.5 h-4 w-4 text-stone-500" />
                  <div>
                    <p className="text-[12px] font-bold uppercase tracking-widest text-stone-500">Email</p>
                    <p className="mt-0.5 font-medium text-stone-800">{user?.email || "—"}</p>
                  </div>
                </div>
                <div className="flex items-start gap-2 text-stone-700">
                  <Phone className="mt-0.5 h-4 w-4 text-stone-500" />
                  <div>
                    <p className="text-[12px] font-bold uppercase tracking-widest text-stone-500">Điện thoại</p>
                    <p className="mt-0.5 font-medium text-stone-800">{user?.phone?.trim() || "—"}</p>
                  </div>
                </div>
                <div className="flex items-start gap-2 text-stone-700 sm:col-span-2">
                  <MapPin className="mt-0.5 h-4 w-4 text-stone-500" />
                  <div className="min-w-0">
                    <p className="text-[12px] font-bold uppercase tracking-widest text-stone-500">Địa chỉ</p>
                    <p className="mt-0.5 font-medium text-stone-800">
                      {[user?.street, user?.address?.communes?.name, user?.address?.province?.name].filter(Boolean).join(", ") || "—"}
                    </p>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-4xl border border-stone-200 bg-white p-5 shadow-sm sm:p-6">
            <div className="flex items-center justify-between gap-2">
              <h3 className="inline-flex items-center gap-2 text-base font-bold text-stone-900">
                <ShieldCheck className="h-5 w-5 text-accent" />
                KYC
              </h3>
              <span
                className={
                  kycVariant === "success"
                    ? "inline-flex items-center rounded-full bg-emerald-100 px-2.5 py-1 text-[13px] font-bold text-emerald-700"
                    : kycVariant === "gold"
                      ? "inline-flex items-center rounded-full bg-amber-100 px-2.5 py-1 text-[13px] font-bold text-amber-700"
                      : kycVariant === "destructive"
                        ? "inline-flex items-center rounded-full bg-red-100 px-2.5 py-1 text-[13px] font-bold text-red-700"
                        : "inline-flex items-center rounded-full bg-stone-100 px-2.5 py-1 text-[13px] font-bold text-stone-500"
                }
              >
                {kycLabel}
              </span>
            </div>
            <div className="mt-2 text-left">
              <p className="text-sm text-stone-500">Xác minh danh tính để tăng độ tin cậy và bảo mật tài khoản.</p>
              <Button sliding size="sm" className="mt-4 w-full sm:w-auto">
                <Link href="/dashboard/settings/kyc">Quản lý KYC</Link>
              </Button>
            </div>
          </div>

          <div className="rounded-4xl border border-stone-200 bg-white p-5 shadow-sm sm:p-6">
            <div className="flex items-center justify-between gap-2">
              <h3 className="inline-flex items-center gap-2 text-base font-bold text-stone-900">
                <KeyRound className="h-5 w-5 text-accent" />
                2FA
              </h3>
              <span
                className={
                  twoFaEnabled
                    ? "inline-flex items-center rounded-full bg-emerald-100 px-2.5 py-1 text-[13px] font-bold text-emerald-700"
                    : "inline-flex items-center rounded-full bg-stone-100 px-2.5 py-1 text-[13px] font-bold text-stone-500"
                }
              >
                {twoFaEnabled ? "Đã bật" : "Đang tắt"}
              </span>
            </div>
            <div className="mt-2 text-left">
              <p className="text-sm text-stone-500">Bật mã xác thực 6 số để bảo vệ đăng nhập tốt hơn.</p>
              <Button sliding size="sm" className="mt-4 w-full sm:w-auto">
                <Link href="/dashboard/settings/2fa">Quản lý 2FA</Link>
              </Button>
            </div>
          </div>

          <div className="rounded-4xl border border-stone-200 bg-white p-5 shadow-sm sm:p-6">
            <div className="flex items-center justify-between gap-2">
              <h3 className="inline-flex items-center gap-2 text-base font-bold text-stone-900">
                <Lock className="h-5 w-5 text-accent" />
                Mật khẩu
              </h3>
            </div>
            <div className="mt-2 text-left">
              <p className="text-sm text-stone-500">Cập nhật mật khẩu định kỳ để đảm bảo an toàn cho tài khoản.</p>
              <Button sliding size="sm" variant="default" className="mt-4 w-full sm:w-auto">
                <Link href="/dashboard/settings/password">Đổi mật khẩu</Link>
              </Button>
            </div>
          </div>

          <div className="rounded-4xl border border-stone-200 bg-white p-5 shadow-sm sm:p-6">
            <div className="flex items-center justify-between gap-2">
              <h3 className="inline-flex items-center gap-2 text-base font-bold text-stone-900">
                <History className="h-5 w-5 text-accent" />
                Tiểu sử
              </h3>
            </div>
            <div className="mt-2 text-left">
              <p className="text-sm text-stone-500">Ghi lại lịch sử bản thân qua các mốc thời gian (Timeline).</p>
              <Button sliding size="sm" variant="default" className="mt-4 w-full sm:w-auto">
                <Link href="/dashboard/settings/bio">Quản lý Tiểu sử</Link>
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Avatar Zoom Overlay */}
      {zoomOpen && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-stone-900/80 p-4 backdrop-blur-md animate-in fade-in duration-300"
          onClick={() => setZoomOpen(false)}
        >
          <div
            className="relative aspect-square w-full max-w-lg overflow-hidden rounded-3xl border-4 border-white/20 shadow-2xl animate-in zoom-in-95 duration-500"
            onClick={(e) => e.stopPropagation()}
          >
            <Image
              src={avatarSrc}
              alt={user?.fullname || "Avatar"}
              fill
              className="object-cover"
              unoptimized={isRemoteOrBlobAvatarSrc(avatarSrc)}
            />
            <button
              className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full bg-black/50 text-white backdrop-blur-md transition-colors hover:bg-black/70"
              onClick={() => setZoomOpen(false)}
            >
              <X className="h-6 w-6" />
            </button>
          </div>
        </div>
      )}
    </AppLayout>
  );
}
