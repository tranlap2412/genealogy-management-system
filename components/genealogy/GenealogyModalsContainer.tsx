"use client";

import { ConfirmModal } from "@/components/common/ConfirmModal";
import { GenealogyQuickAddDialog } from "@/components/genealogy/GenealogyQuickAddDialog";
import { MemberBiographyModal } from "@/components/genealogy/MemberBiographyModal";
import { MemberFormModal } from "@/components/genealogy/MemberFormModal";
import { MemberInvitationModal } from "@/components/genealogy/MemberInvitationModal";
import { MemberRelationshipModal } from "@/components/genealogy/MemberRelationshipModal";
import {
    GENEALOGY_KEYS, useCreateBiographyMutation, useDeleteBiographyMutation, useDeleteMemberMutation, useGenealogyTree, useUpdateBiographyMutation
} from "@/lib/hooks/use-genealogy";
import { useGenealogyModals } from "@/lib/state/useGenealogyModals";
import { CreateMemberBiographyPayload, GenealogyRelationship } from "@/lib/types/genealogy";
import { useQueryClient } from "@tanstack/react-query";

export function GenealogyModalsContainer({ treeId, selectedMemberId, selectedMemberRelations }: { treeId: number, selectedMemberId: number | null, selectedMemberRelations: GenealogyRelationship[] }) {
    const { state, setModalState } = useGenealogyModals();
    const queryClient = useQueryClient();
    const needsTreeData =
        state.relationModal.open ||
        state.quickAddModal.open ||
        state.inviteModal.open;

    // Fetch modal data only when a modal actually needs it.
    const { data: treeData } = useGenealogyTree(treeId.toString(), { enabled: needsTreeData });

    const deleteMutation = useDeleteMemberMutation();
    const deleteBioMutation = useDeleteBiographyMutation();
    const createBio = useCreateBiographyMutation();
    const updateBio = useUpdateBiographyMutation();

    const handleDelete = () => {
        if (!state.deleteModal.id) return;

        if (state.deleteModal.type === 'member') {
            deleteMutation.mutate(state.deleteModal.id, {
                onSuccess: () => {
                    setModalState(s => ({ ...s, deleteModal: { ...s.deleteModal, open: false, id: null } }));
                    queryClient.invalidateQueries({ queryKey: GENEALOGY_KEYS.tree(treeId.toString()) });
                    // To handle the member deselection we might have to rely on page parameters
                    // Next routing is handled at the page level. So we just refresh query cache.
                }
            });
        } else if (state.deleteModal.type === 'biography' && state.deleteModal.memberId) {
            deleteBioMutation.mutate({ id: state.deleteModal.id, memberId: state.deleteModal.memberId }, {
                onSuccess: () => {
                    setModalState(s => ({ ...s, deleteModal: { ...s.deleteModal, open: false, id: null } }));
                }
            });
        }
    };

    const handleBioSubmit = (payload: CreateMemberBiographyPayload) => {
        if (state.bioModal.editee) {
            updateBio.mutate({ id: state.bioModal.editee.id, payload }, {
                onSuccess: () => {
                    setModalState(s => ({ ...s, bioModal: { ...s.bioModal, open: false, memberId: null, editee: null } }));
                }
            });
        } else {
            createBio.mutate(payload, {
                onSuccess: () => {
                    setModalState(s => ({ ...s, bioModal: { ...s.bioModal, open: false, memberId: null, editee: null } }));
                }
            });
        }
    };

    return (
        <>
            {state.memberModal.open ? (
                <MemberFormModal
                    open={state.memberModal.open}
                    treeId={treeId}
                    editingMember={state.memberModal.editee}
                    initialTab={state.memberModal.tab || "info"}
                    relationContext={state.memberModal.relationContext}
                    onClose={() => setModalState(s => ({ ...s, memberModal: { ...s.memberModal, open: false, editee: null, relationContext: null } }))}
                    onSuccess={() => {
                        queryClient.invalidateQueries({ queryKey: GENEALOGY_KEYS.tree(treeId.toString()) });
                        if (selectedMemberId) {
                            queryClient.invalidateQueries({ queryKey: GENEALOGY_KEYS.member(selectedMemberId) });
                        }
                        setModalState(s => ({ ...s, memberModal: { ...s.memberModal, open: false, editee: null, relationContext: null } }));
                    }}
                    onDelete={(id) => {
                        const name = state.memberModal.editee?.fullname || "";
                        setModalState(s => ({
                            ...s,
                            deleteModal: { open: true, type: 'member', id, name },
                            memberModal: { ...s.memberModal, open: false, editee: null, relationContext: null }
                        }));
                    }}
                />
            ) : null}

            {state.bioModal.open ? (
                <MemberBiographyModal
                    open={state.bioModal.open}
                    memberId={state.bioModal.memberId || 0}
                    initialData={state.bioModal.editee}
                    loading={false}
                    onClose={() => setModalState(s => ({ ...s, bioModal: { ...s.bioModal, open: false, memberId: null, editee: null } }))}
                    onSubmit={handleBioSubmit}
                />
            ) : null}

            {state.inviteModal.open ? (
                <MemberInvitationModal
                    open={state.inviteModal.open}
                    treeId={treeId}
                    memberId={state.inviteModal.memberId || 0}
                    memberName={state.inviteModal.memberName}
                    userRole={treeData?.tree?.user_role}
                    onClose={() => setModalState(s => ({ ...s, inviteModal: { ...s.inviteModal, open: false } }))}
                />
            ) : null}

            {state.deleteModal.open ? (
                <ConfirmModal
                    open={state.deleteModal.open}
                    title={`Xóa ${state.deleteModal.type === 'member' ? 'thành viên' : 'tiểu sử'}`}
                    message={`Bạn có chắc chắn muốn xóa ${state.deleteModal.name}? Thao tác này không thể khôi phục.`}
                    confirmText="Xác nhận xóa"
                    variant="danger"
                    loading={deleteMutation.isPending || deleteBioMutation.isPending}
                    onConfirm={handleDelete}
                    onClose={() => setModalState(s => ({ ...s, deleteModal: { ...s.deleteModal, open: false, id: null } }))}
                />
            ) : null}

            {state.relationModal.open ? (
                <MemberRelationshipModal
                    open={state.relationModal.open}
                    treeId={treeId}
                    sourceMemberId={state.relationModal.sourceMemberId || 0}
                    sourceMemberName={state.relationModal.sourceMemberName}
                    members={treeData?.nodes || []}
                    existingRelationships={selectedMemberRelations}
                    onClose={() => setModalState(s => ({ ...s, relationModal: { ...s.relationModal, open: false } }))}
                    onSuccess={() => {
                        queryClient.invalidateQueries({ queryKey: GENEALOGY_KEYS.tree(treeId.toString()) });
                        if (selectedMemberId) {
                            queryClient.invalidateQueries({ queryKey: GENEALOGY_KEYS.member(selectedMemberId) });
                        }
                    }}
                />
            ) : null}

            {state.quickAddModal.open ? (
                <GenealogyQuickAddDialog
                    open={state.quickAddModal.open}
                    onClose={() => setModalState(s => ({ ...s, quickAddModal: { ...s.quickAddModal, open: false } }))}
                    treeData={treeData ?? null}
                    setMemberModal={(modalData) => setModalState(s => ({ ...s, memberModal: { ...s.memberModal, ...modalData } }))}
                />
            ) : null}
        </>
    );
}
