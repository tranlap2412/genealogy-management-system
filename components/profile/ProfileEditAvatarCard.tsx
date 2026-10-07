"use client";

import { isRemoteOrBlobAvatarSrc } from "@/lib/client/user-avatar";
import { cn } from "@/lib/utils/index";
import { Camera } from "lucide-react";
import Image from "next/image";
import type { RefObject } from "react";

type ProfileEditAvatarCardProps = {
  avatarDisplaySrc: string;
  displayName: string;
  fileInputRef: RefObject<HTMLInputElement | null>;
  uploadingAvatar?: boolean;
  onPickAvatarClick: () => void;
  onAvatarFileChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
};

export function ProfileEditAvatarCard({
  avatarDisplaySrc,
  displayName,
  fileInputRef,
  uploadingAvatar = false,
  onPickAvatarClick,
  onAvatarFileChange,
}: ProfileEditAvatarCardProps) {
  return (
    <div className="overflow-hidden rounded-[2.5rem] border border-stone-200 bg-white p-8 shadow-sm">
      <div className="flex flex-col items-center">
        <div
          className={cn(
            "group/avatar relative cursor-pointer",
            uploadingAvatar && "pointer-events-none opacity-70"
          )}
          onClick={onPickAvatarClick}
        >
          <div className="relative h-32 w-32 shrink-0 overflow-hidden rounded-full border-4 border-stone-100 bg-stone-50 shadow-inner transition-all duration-300 group-hover/avatar:border-accent/30">
            <Image
              src={avatarDisplaySrc}
              alt=""
              fill
              className="object-cover"
              unoptimized={isRemoteOrBlobAvatarSrc(avatarDisplaySrc)}
            />
            <div className="absolute inset-0 flex items-center justify-center bg-accent/40 opacity-0 transition-opacity group-hover/avatar:opacity-100">
              <Camera className="h-8 w-8 text-white" />
            </div>
          </div>
          <div className="absolute -bottom-1 -right-1 flex h-10 w-10 items-center justify-center rounded-full border-2 border-white bg-accent text-white shadow-lg">
            <Camera className="h-5 w-5" />
          </div>
        </div>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif"
          className="hidden"
          onChange={onAvatarFileChange}
        />
        <h3 className="mt-4 text-center text-lg leading-tight font-bold text-stone-900">{displayName || "Thành viên"}</h3>
        <p className="mt-1 text-center text-[13px] font-medium uppercase tracking-widest text-stone-500">Ảnh đại diện</p>
        <p className="mt-4 text-center text-[12px] text-stone-500 italic">JPG, PNG, WebP</p>
      </div>
    </div>
  );
}
