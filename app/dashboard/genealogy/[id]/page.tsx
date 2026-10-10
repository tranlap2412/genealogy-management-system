"use client";

import { GenealogyCollaboration } from "@/components/genealogy/GenealogyCollaboration";
import { GenealogyMemberTable } from "@/components/genealogy/GenealogyMemberTable";
import { GenealogyModalsContainer } from "@/components/genealogy/GenealogyModalsContainer";
import { GenealogyOverview } from "@/components/genealogy/GenealogyOverview";
import { GenealogyProfileSyncView } from "@/components/genealogy/GenealogyProfileSyncView";
import { type GenealogyView } from "@/components/genealogy/GenealogySubNav";
import { GenealogyTreeSettings } from "@/components/genealogy/GenealogyTreeSettings";
import { MemberDetailSidebar } from "@/components/genealogy/MemberDetailSidebar";
import AppLayout from "@/components/layout/AppLayout";
import { useGenealogyPermissions } from "@/lib/hooks/use-genealogy-permissions";
import {
  useGenealogyTree,
  useMemberDetail
} from "@/lib/hooks/use-genealogy";
import { useGenealogyModals } from "@/lib/state/useGenealogyModals";
import {
  GenealogyMember
} from "@/lib/types/genealogy";
import { cn } from "@/lib/utils";
import { useAuth } from "@/lib/state/AuthContext";
import { useRouter, useSearchParams } from "next/navigation";
import { use, useEffect, useMemo, useTransition } from "react";

import { GenealogyDetailHeader } from "@/components/genealogy/GenealogyDetailHeader";
import { GenealogyTreeView } from "@/components/genealogy/GenealogyTreeView";
import { GenealogyMapView } from "@/components/genealogy/map/GenealogyMapView";

export default function GenealogyDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id: treeId } = use(params);
  const router = useRouter();
  const searchParams = useSearchParams();
  const [, startTransition] = useTransition();
  const activeView = (searchParams.get("view") as GenealogyView) || 'overview';
  const { user } = useAuth();
  const { setModalState } = useGenealogyModals();

  const setView = (view: GenealogyView) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set("view", view);
    startTransition(() => {
      router.push(`?${params.toString()}`, { scroll: false });
    });
  };

  const selectedMemberId = searchParams.get("memberId") ? Number(searchParams.get("memberId")) : null;

  const setMemberId = (id: number | null) => {
    const params = new URLSearchParams(searchParams.toString());
    if (id) {
      params.set("memberId", id.toString());
      if (!params.has("tab")) params.set("tab", "OVERVIEW");
    } else {
      params.delete("memberId");
      params.delete("tab");
    }
    startTransition(() => {
      router.push(`?${params.toString()}`, { scroll: false });
    });
  };

  const { data: treeData, isLoading: treeLoading, refetch: refetchTree } = useGenealogyTree(treeId);
  const { data: selectedMember, isLoading: detailLoading } = useMemberDetail(selectedMemberId || 0);
  const normalizedTreeData = treeData ?? null;
  const userRole = normalizedTreeData?.tree?.user_role ?? null;
  const { can, canAccessSettings, canAccessCollaboration, permissionsLoading } = useGenealogyPermissions(userRole);
  const ownLinkedMember = useMemo(() => {
    if (!normalizedTreeData || !user?.id) return null;
    const userId = Number(user.id);
    if (!Number.isFinite(userId)) return null;
    return normalizedTreeData.nodes.find((node) => node.linked_user_id === userId) ?? null;
  }, [normalizedTreeData, user?.id]);
  const hasProfileSyncAccess = can("can_sync_own_profile") && !!ownLinkedMember;

  useEffect(() => {
    if (permissionsLoading || treeLoading || !normalizedTreeData?.tree) return;
    if (userRole == null) return;
    let fallback: GenealogyView | null = null;
    if (activeView === "settings" && !canAccessSettings) fallback = "overview";
    if (activeView === "collaboration" && !canAccessCollaboration) fallback = "overview";
    if (activeView === "profile-sync" && !hasProfileSyncAccess) fallback = "overview";
    if (!fallback) return;
    const next = new URLSearchParams(searchParams.toString());
    next.set("view", fallback);
    startTransition(() => {
      router.push(`?${next.toString()}`, { scroll: false });
    });
  }, [activeView, permissionsLoading, treeLoading, normalizedTreeData?.tree, userRole, canAccessSettings, canAccessCollaboration, hasProfileSyncAccess, router, searchParams]);

  const rbacStrict =
    !treeLoading && !permissionsLoading && normalizedTreeData != null;

  const handleEditMember = (member: GenealogyMember, tab: "info" | "address" = "info") => {
    setModalState(s => ({ ...s, memberModal: { ...s.memberModal, open: true, editee: member, tab } }));
  };

  return (
    <AppLayout>
      <div className={cn("flex flex-col min-h-0 overflow-hidden", activeView !== 'map' ? "max-w-[1600px] mx-auto" : "w-full")}>
        <GenealogyDetailHeader
          treeLoading={treeLoading}
          treeData={normalizedTreeData}
          activeView={activeView}
          setView={setView}
          userRole={userRole}
          showProfileSyncTab={hasProfileSyncAccess}
        />

        <div className={cn("pt-4")}>
          {activeView === 'tree' && (
            <div className="tree-view-container">
              <GenealogyTreeView
                treeLoading={treeLoading}
                treeData={normalizedTreeData}
                setMemberId={setMemberId}
                selectedMemberId={selectedMemberId}
              />
            </div>
          )}

          {activeView === 'table' && (
            <GenealogyMemberTable
              nodes={treeData?.nodes || []}
              onSelectMember={(id) => setMemberId(id)}
              onInvite={(id, name) => setModalState(s => ({ ...s, inviteModal: { open: true, memberId: id, memberName: name } }))}
            />
          )}

          {activeView === 'map' && (
            <GenealogyMapView
              data={treeData}
              isLoading={treeLoading}
              onSelectMember={(id) => setMemberId(id)}
            />
          )}

          {activeView === 'overview' && (
            <GenealogyOverview
              data={treeData || null}
              isLoading={treeLoading}
              onSync={() => refetchTree()}
            />
          )}

          {activeView === 'profile-sync' && ownLinkedMember && (
            <GenealogyProfileSyncView memberId={ownLinkedMember.id} />
          )}

          {activeView === 'collaboration' && (
            <GenealogyCollaboration
              treeId={treeId}
              treeData={treeData || null}
            />
          )}

          {activeView === 'settings' && (
            <GenealogyTreeSettings
              treeId={treeId}
              treeData={treeData || null}
            />
          )}
        </div>
      </div>

      <MemberDetailSidebar
        rbacStrict={rbacStrict}
        userRole={userRole}
        loading={detailLoading}
        member={selectedMember || null}
        onClose={() => setMemberId(null)}
        onSelectMember={(id) => setMemberId(id)}
        onEdit={(tab?: "info" | "address") => selectedMember && handleEditMember(selectedMember.member, tab)}
        onAddBiography={() => setModalState(s => ({ ...s, bioModal: { open: true, memberId: selectedMemberId, editee: null } }))}
        onEditBiography={(bio) => setModalState(s => ({ ...s, bioModal: { open: true, memberId: selectedMemberId, editee: bio } }))}
        onDeleteBiography={(id) => setModalState(s => ({ ...s, deleteModal: { open: true, type: 'biography', id, name: "tiểu sử này", memberId: selectedMemberId } }))}
        onDelete={() => setModalState(s => ({ ...s, deleteModal: { open: true, type: 'member', id: selectedMemberId, name: selectedMember?.member.fullname || "thành viên này" } }))}
        onInvite={() => setModalState(s => ({ ...s, inviteModal: { open: true, memberId: selectedMemberId, memberName: selectedMember?.member.fullname || "" } }))}
        onManageRelationships={() => selectedMember && setModalState(s => ({ ...s, relationModal: { open: true, sourceMemberId: selectedMemberId, sourceMemberName: selectedMember.member.fullname } }))}
        onQuickAddRelation={(type) => {
          setModalState(s => ({
            ...s,
            memberModal: {
              ...s.memberModal,
              open: true,
              editee: null,
              relationContext: {
                type,
                sourceId: selectedMemberId!,
                sourceName: selectedMember?.member.fullname || ""
              }
            }
          }));
          setMemberId(null);
        }}
      />

      <GenealogyModalsContainer
        treeId={Number(treeId)}
        selectedMemberId={selectedMemberId}
        selectedMemberRelations={selectedMember?.relationships || []}
      />

    </AppLayout>
  );
}
