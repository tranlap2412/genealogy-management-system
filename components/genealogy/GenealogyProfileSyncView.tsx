"use client";

import { MemberProfileSyncCard } from "@/components/genealogy/member-detail/MemberProfileSyncCard";

export function GenealogyProfileSyncView({ memberId }: { memberId: number }) {
  return (
    <div className="max-w-3xl mx-auto animate-in fade-in slide-in-from-bottom-2 duration-300">
      <MemberProfileSyncCard memberId={memberId} />
    </div>
  );
}
