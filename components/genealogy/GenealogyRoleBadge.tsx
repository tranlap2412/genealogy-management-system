"use client";

import { Crown, Edit3, Eye, Shield } from "lucide-react";

/**
 * Collaboration page style: uppercase compact badge with icon.
 */
export function GenealogyRoleBadge({ role }: { role: string }) {
  switch (role) {
    case "OWNER":
      return (
        <span className="flex items-center gap-1 rounded-full bg-amber-500 px-2 py-0.5 text-[12px] font-black text-white">
          <Crown className="h-3 w-3" /> CHỦ SỞ HỮU
        </span>
      );
    case "ADMIN":
      return (
        <span className="flex items-center gap-1 rounded-full bg-accent px-2 py-0.5 text-[12px] font-black text-white">
          <Shield className="h-3 w-3" /> QUẢN TRỊ
        </span>
      );
    case "EDITOR":
      return (
        <span className="flex items-center gap-1 rounded-full bg-blue-600 px-2 py-0.5 text-[12px] font-black text-white">
          <Edit3 className="h-3 w-3" /> CHỈNH SỬA
        </span>
      );
    default:
      return (
        <span className="flex items-center gap-1 rounded-full bg-stone-100 px-2 py-0.5 text-[12px] font-black text-stone-500">
          <Eye className="h-3 w-3" /> NGƯỜI XEM
        </span>
      );
  }
}
