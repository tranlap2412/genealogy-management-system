import { GenealogyMember, MemberBiography } from "@/lib/types/genealogy";
import { RelationshipType } from "@/lib/types/master";
import { useQuery, useQueryClient } from "@tanstack/react-query";

export type ModalState = {
    memberModal: {
        open: boolean;
        editee: GenealogyMember | null;
        relationContext?: { type: RelationshipType; sourceId: number; sourceName: string } | null;
        tab?: "info" | "address";
    };
    deleteModal: {
        open: boolean;
        type: 'member' | 'biography' | 'membership' | 'invitation';
        id: number | null;
        name: string;
        memberId?: number | null;
    };
    inviteModal: {
        open: boolean;
        memberId: number | null;
        memberName: string;
    };
    bioModal: {
        open: boolean;
        memberId: number | null;
        editee: MemberBiography | null;
    };
    relationModal: {
        open: boolean;
        sourceMemberId: number | null;
        sourceMemberName: string;
    };
    quickAddModal: {
        open: boolean;
        referenceMemberId: number | null;
        referenceMemberName: string;
        relType: RelationshipType;
    };
};

const initialState: ModalState = {
    memberModal: { open: false, editee: null, relationContext: null, tab: "info" },
    deleteModal: { open: false, type: 'member', id: null, name: "" },
    inviteModal: { open: false, memberId: null, memberName: "" },
    bioModal: { open: false, memberId: null, editee: null },
    relationModal: { open: false, sourceMemberId: null, sourceMemberName: "" },
    quickAddModal: { open: false, referenceMemberId: null, referenceMemberName: "", relType: "CHILD_OF" }
};

const MODALS_QUERY_KEY = ["genealogy-modals-state"];

export function useGenealogyModals() {
    const queryClient = useQueryClient();

    const { data } = useQuery<ModalState>({
        queryKey: MODALS_QUERY_KEY,
        queryFn: () => queryClient.getQueryData(MODALS_QUERY_KEY) || initialState,
        initialData: initialState,
        staleTime: Infinity,
    });

    const setModalState = (updater: (draft: ModalState) => ModalState | Partial<ModalState>) => {
        queryClient.setQueryData(MODALS_QUERY_KEY, (oldData: ModalState | undefined) => {
            const safeOldData = oldData || initialState;
            const updates = updater(safeOldData);
            return { ...safeOldData, ...updates };
        });
    };

    return {
        state: data,
        setModalState,
    };
}
