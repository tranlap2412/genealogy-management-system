"use client";

import { ConfirmModal } from "@/components/common/ConfirmModal";
import { CollaborationInvitationForm } from "@/components/genealogy/CollaborationInvitationForm";
import { CollaborationInvitationsTable } from "@/components/genealogy/CollaborationInvitationsTable";
import { CollaborationMembersTable } from "@/components/genealogy/CollaborationMembersTable";
import { useGenealogyPermissions } from "@/lib/hooks/use-genealogy-permissions";
import { useMasterStatus } from "@/lib/hooks/use-common";
import {
    useCreateInvitationMutation,
    useCreateMembershipMutation, useDeleteMembershipMutation, useInvitations, useMemberships, useRevokeInvitationMutation
} from "@/lib/hooks/use-genealogy";
import { getGenealogyRoleLabel } from "@/lib/mappers/role";
import { type GenealogyTreeDetail } from "@/lib/types/genealogy";
import { type GenealogyRole } from "@/lib/types/master";
import { cn } from "@/lib/utils/index";
import { useCallback, useMemo, useState } from "react";
import { toast } from "sonner";

interface GenealogyCollaborationProps {
    treeId: string;
    treeData: GenealogyTreeDetail | null;
}

export function GenealogyCollaboration({ treeId, treeData }: GenealogyCollaborationProps) {
    // Queries
    const { data: membershipsData, isLoading: membershipsLoading } = useMemberships(treeId);
    const { data: invitationsData, isLoading: invitationsLoading } = useInvitations(treeId);

    const memberships = useMemo(() => membershipsData?.rows ?? [], [membershipsData?.rows]);
    const invitations = useMemo(() => invitationsData?.rows ?? [], [invitationsData?.rows]);
    const isLoading = membershipsLoading || invitationsLoading;

    // Mutations
    const createInviteMutation = useCreateInvitationMutation();
    const createMembershipMutation = useCreateMembershipMutation();
    const revokeInviteMutation = useRevokeInvitationMutation();
    const deleteMembershipMutation = useDeleteMembershipMutation();
    const { data: masterData, isLoading: masterLoading } = useMasterStatus();
    const {
        canInviteUser,
        canManageMembership,
        canRevokeInvitation,
        canGrantRole,
        getDeniedReason,
    } = useGenealogyPermissions(treeData?.tree?.user_role);
    const roleOptions = useMemo(() => (
        (masterData?.genealogy_role?.options || [])
            .filter((opt) => {
                const role = opt.value as GenealogyRole;
                if (role === "OWNER" || role === "CONTRIBUTOR") return false;
                return canGrantRole(role);
            })
            .map((opt) => ({
                ...opt,
                label: getGenealogyRoleLabel(opt.value),
            }))
    ), [masterData?.genealogy_role?.options, canGrantRole]);

    const activeInvitationCount = useMemo(
        () => invitations.filter((i) => i.status === "ACTIVE").length,
        [invitations]
    );

    const linkedUserByMemberId = useMemo(() => {
        const map = new Map<number, number>();
        for (const node of treeData?.nodes || []) {
            if (node.linked_user_id) map.set(node.id, node.linked_user_id);
        }
        return map;
    }, [treeData?.nodes]);

    const [activeTab, setActiveTab] = useState<'members' | 'invitations' | 'form'>('invitations');
    const [copiedCode, setCopiedCode] = useState<string | null>(null);
    const [deleteModal, setDeleteModal] = useState<{ open: boolean; target: { id: number; type: 'membership' | 'invitation' } | null }>({
        open: false,
        target: null
    });

    // Invitation Form
    const [inviteForm, setInviteForm] = useState({
        role: "MEMBER" as GenealogyRole,
        member_id: "" as string,
        max_uses: 1,
    });

    const handleCreateInvitation = useCallback((mode: 'CODE' | 'DIRECT') => {
        if (mode === "CODE" && !canInviteUser) {
            toast.error(getDeniedReason("can_invite_user"));
            return;
        }
        if (mode === "DIRECT" && !canManageMembership) {
            toast.error(getDeniedReason("can_manage_membership"));
            return;
        }
        if (mode === 'CODE') {
            createInviteMutation.mutate({
                tree_id: Number(treeId),
                role: inviteForm.role,
                member_id: inviteForm.member_id ? Number(inviteForm.member_id) : undefined,
                max_uses: inviteForm.max_uses,
                expired_at: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(), // 7 days
            }, {
                onSuccess: () => {
                    setInviteForm({ role: "EDITOR", member_id: "", max_uses: 1 });
                    setActiveTab('invitations');
                }
            });
        } else {
            // Direct Membership
            const selectedMemberId = inviteForm.member_id ? Number(inviteForm.member_id) : undefined;
            const targetUser = selectedMemberId ? linkedUserByMemberId.get(selectedMemberId) : undefined;

            if (!targetUser && selectedMemberId) {
                toast.error("Thành viên này chưa liên kết tài khoản.");
                return;
            }

            if (!targetUser && !selectedMemberId) {
                toast.error("Vui lòng chọn thành viên hoặc nhập thông tin định danh.");
                return;
            }

            createMembershipMutation.mutate({
                tree_id: Number(treeId),
                target_user_id: targetUser!,
                member_id: selectedMemberId,
                role: inviteForm.role,
            }, {
                onSuccess: () => {
                    setInviteForm({ role: "EDITOR", member_id: "", max_uses: 1 });
                    setActiveTab('members');
                }
            });
        }
    }, [
        canInviteUser,
        canManageMembership,
        getDeniedReason,
        inviteForm.role,
        inviteForm.member_id,
        inviteForm.max_uses,
        treeId,
        createInviteMutation,
        createMembershipMutation,
        linkedUserByMemberId,
    ]);

    const handleCopy = useCallback((code: string) => {
        navigator.clipboard.writeText(code);
        setCopiedCode(code);
        toast.success("Đã sao chép mã mời!");
        setTimeout(() => setCopiedCode(null), 2000);
    }, []);

    const handleRevoke = useCallback(() => {
        if (!deleteModal.target) return;
        if (deleteModal.target.type === "membership" && !canManageMembership) {
            toast.error(getDeniedReason("can_manage_membership"));
            return;
        }
        if (deleteModal.target.type === "invitation" && !canRevokeInvitation) {
            toast.error(getDeniedReason("can_revoke_invitation"));
            return;
        }
        const { id, type } = deleteModal.target;

        if (type === 'membership') {
            deleteMembershipMutation.mutate(id, {
                onSuccess: () => {
                    setDeleteModal({ open: false, target: null });
                }
            });
        } else {
            revokeInviteMutation.mutate(id, {
                onSuccess: () => {
                    setDeleteModal({ open: false, target: null });
                }
            });
        }
    }, [deleteModal.target, canManageMembership, canRevokeInvitation, getDeniedReason, deleteMembershipMutation, revokeInviteMutation]);

    const openDeleteModal = useCallback((id: number, type: 'membership' | 'invitation') => {
        setDeleteModal({ open: true, target: { id, type } });
    }, []);

    return (
        <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="grid gap-8 lg:grid-cols-12">
                <div className="lg:col-span-8 space-y-8 min-w-0">
                    <div className="flex items-center gap-1 p-1 rounded-2xl bg-stone-100/80 w-full border border-stone-200/50 backdrop-blur-sm shadow-inner group">
                        <button
                            onClick={() => setActiveTab('members')}
                            className={cn(
                                "flex-1 px-4 sm:px-6 py-2 sm:py-2.5 rounded-xl text-[10px] sm:text-[12px] font-black uppercase tracking-widest transition-all whitespace-nowrap",
                                activeTab === 'members' ? "bg-white text-stone-900 shadow-sm ring-1 ring-stone-200/50" : "text-stone-500 hover:text-stone-700"
                            )}
                        >
                            <span className="hidden sm:inline">Thành viên ({memberships.length})</span>
                            <span className="sm:hidden">Sổ bộ ({memberships.length})</span>
                        </button>
                        <button
                            onClick={() => setActiveTab('invitations')}
                            className={cn(
                                "flex-1 px-4 sm:px-6 py-2 sm:py-2.5 rounded-xl text-[10px] sm:text-[12px] font-black uppercase tracking-widest transition-all whitespace-nowrap",
                                activeTab === 'invitations' ? "bg-white text-stone-900 shadow-sm ring-1 ring-stone-200/50" : "text-stone-500 hover:text-stone-700"
                            )}
                        >
                            <span className="hidden sm:inline">Mã mời ({activeInvitationCount})</span>
                            <span className="sm:hidden">Mã mời ({activeInvitationCount})</span>
                        </button>
                        <button
                            onClick={() => setActiveTab('form')}
                            className={cn(
                                "flex-1 lg:hidden px-4 sm:px-6 py-2 sm:py-2.5 rounded-xl text-[10px] sm:text-[12px] font-black uppercase tracking-widest transition-all whitespace-nowrap",
                                activeTab === 'form' ? "bg-white text-stone-900 shadow-sm ring-1 ring-stone-200/50" : "text-stone-500 hover:text-stone-700"
                            )}
                        >
                            Mời mới
                        </button>
                    </div>

                    <div className="min-h-[400px] w-full overflow-x-auto">
                        {activeTab === 'members' ? (
                            <CollaborationMembersTable
                                isLoading={isLoading}
                                memberships={memberships}
                                onDeleteRequest={openDeleteModal}
                                canManageMembership={canManageMembership}
                                deniedReason={getDeniedReason("can_manage_membership")}
                            />
                        ) : activeTab === 'invitations' ? (
                            <CollaborationInvitationsTable
                                isLoading={isLoading}
                                invitations={invitations}
                                treeData={treeData}
                                copiedCode={copiedCode}
                                onCopy={handleCopy}
                                onDeleteRequest={openDeleteModal}
                                canRevokeInvitation={canRevokeInvitation}
                            />
                        ) : (
                            <div className="lg:hidden animate-in fade-in slide-in-from-right-4 duration-300">
                                <CollaborationInvitationForm
                                    inviteForm={inviteForm}
                                    setInviteForm={setInviteForm}
                                    treeData={treeData || undefined}
                                    roleOptions={roleOptions}
                                    masterLoading={masterLoading}
                                    createInvitePending={createInviteMutation.isPending}
                                    createMembershipPending={createMembershipMutation.isPending}
                                    onCreateInvitation={handleCreateInvitation}
                                    canInviteUser={canInviteUser}
                                    canManageMembership={canManageMembership}
                                    inviteDeniedReason={getDeniedReason("can_invite_user")}
                                    membershipDeniedReason={getDeniedReason("can_manage_membership")}
                                />
                            </div>
                        )}
                    </div>
                </div>

                <div className="hidden lg:block lg:col-span-4 space-y-6">
                    <CollaborationInvitationForm
                        inviteForm={inviteForm}
                        setInviteForm={setInviteForm}
                        treeData={treeData || undefined}
                        roleOptions={roleOptions}
                        masterLoading={masterLoading}
                        createInvitePending={createInviteMutation.isPending}
                        createMembershipPending={createMembershipMutation.isPending}
                        onCreateInvitation={handleCreateInvitation}
                        canInviteUser={canInviteUser}
                        canManageMembership={canManageMembership}
                        inviteDeniedReason={getDeniedReason("can_invite_user")}
                        membershipDeniedReason={getDeniedReason("can_manage_membership")}
                    />
                </div>
            </div>

            <ConfirmModal
                open={deleteModal.open}
                onClose={() => setDeleteModal({ open: false, target: null })}
                onConfirm={handleRevoke}
                loading={deleteMembershipMutation.isPending || revokeInviteMutation.isPending}
                title={deleteModal.target?.type === 'membership' ? "Gỡ quyền truy cập" : "Hủy lời mời"}
                message={deleteModal.target?.type === 'membership'
                    ? "Bạn có chắc chắn muốn gỡ quyền quản trị của thành viên này khỏi gia phả? Họ sẽ không còn khả năng chỉnh sửa dữ liệu trừ khi được mời lại."
                    : "Bạn có chắc chắn muốn hủy lời mời gia nhập gia phả này? Email của người nhận sẽ không còn khả năng chấp nhận lời mời."
                }
                confirmText={deleteModal.target?.type === 'membership' ? "Gỡ quyền" : "Hủy mời"}
            />
        </div>
    );
}
