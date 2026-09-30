import { getApiErrorMessage } from "@/lib/services/error-handler";
import { GenealogyService } from "@/lib/services/genealogy";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import type {
  CreateInvitationPayload, CreateMemberBiographyPayload, CreateMemberPayload, CreateMembershipPayload, CreateRelationshipPayload,
  CreateTreePayload, PaginationParams, RunMemberProfileSyncPayload, UpdateMemberBiographyPayload, UpdateMemberPayload, UpdateMemberProfileSyncPayload, UpdateRelationshipPayload, UpdateTreePayload
} from "../types/genealogy";

export const GENEALOGY_KEYS = {
  list: (params?: PaginationParams) => ["genealogy", "list", params] as const,
  tree: (treeId: number | string) => ["genealogy", "tree", treeId] as const,
  member: (memberId: number | string) => ["genealogy", "member", memberId] as const,
  memberships: (treeId: number | string) => ["genealogy", "memberships", treeId] as const,
  invitations: (treeId: number | string) => ["genealogy", "invitations", treeId] as const,
  biographies: (memberId: number | string) => ["genealogy", "biographies", memberId] as const,
  profileSync: (memberId: number | string) => ["genealogy", "profile-sync", memberId] as const,
};


export function useGenealogyList(params?: PaginationParams) {
  return useQuery({
    queryKey: GENEALOGY_KEYS.list(params),
    queryFn: () => GenealogyService.listTrees(params),
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
}

export function useGenealogyTree(
  treeId: number | string,
  options?: { enabled?: boolean }
) {
  return useQuery({
    queryKey: GENEALOGY_KEYS.tree(treeId),
    queryFn: () => GenealogyService.getTreeDetail(treeId),
    enabled: !!treeId && (options?.enabled ?? true),
    staleTime: 1000 * 60 * 2, // 2 minutes
  });
}

export function useMemberDetail(memberId: number | string | null) {
  return useQuery({
    queryKey: GENEALOGY_KEYS.member(memberId || ""),
    queryFn: () => GenealogyService.getMemberDetail(memberId!),
    enabled: !!memberId,
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
}

export function useMemberships(treeId: number | string) {
  return useQuery({
    queryKey: GENEALOGY_KEYS.memberships(treeId),
    queryFn: () => GenealogyService.listMemberships(treeId),
    enabled: !!treeId,
  });
}

export function useInvitations(treeId: number | string) {
  return useQuery({
    queryKey: GENEALOGY_KEYS.invitations(treeId),
    queryFn: () => GenealogyService.listInvitations(treeId),
    enabled: !!treeId,
  });
}

export function useRelationships(treeId: number | string) {
  return useQuery({
    queryKey: ["genealogy", "relationships", treeId],
    queryFn: () => GenealogyService.listRelationships(treeId),
    enabled: !!treeId,
  });
}

export function useBiographies(memberId: number | string | null) {
  return useQuery({
    queryKey: GENEALOGY_KEYS.biographies(memberId || ""),
    queryFn: () => GenealogyService.listBiographies(memberId!),
    enabled: !!memberId,
  });
}

export function useMemberProfileSync(memberId: number | string | null, options?: { enabled?: boolean }) {
  return useQuery({
    queryKey: GENEALOGY_KEYS.profileSync(memberId || ""),
    queryFn: () => GenealogyService.getMemberProfileSyncDetail(memberId!),
    enabled: !!memberId && (options?.enabled ?? true),
  });
}


export function useCreateTreeMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateTreePayload) => GenealogyService.createTree(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["genealogy", "list"] });
    },
  });
}

export function useDeleteTreeMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number | string) => GenealogyService.deleteTree(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["genealogy", "list"] });
    },
  });
}

export function useUpdateTreeMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: number | string; payload: UpdateTreePayload }) =>
      GenealogyService.updateTree(id, payload),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["genealogy"] });
      toast.success("Cập nhật thông tin gia phả thành công!");
    },
    onError: (err: unknown) => {
      toast.error(getApiErrorMessage(err, "Cập nhật thất bại."));
    },
  });
}

export function useCreateMemberMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateMemberPayload) => GenealogyService.createMember(payload),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["genealogy"] });
      toast.success(`Đã thêm thành viên "${data.fullname}" thành công!`);
    },
    onError: (err: unknown) => {
      toast.error(getApiErrorMessage(err, "Thêm thành viên thất bại."));
    },
  });
}

export function useUpdateMemberMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: number | string; payload: UpdateMemberPayload }) =>
      GenealogyService.updateMember(id, payload),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["genealogy"] });
      toast.success("Cập nhật thông tin thành công.");
    },
  });
}

export function useDeleteMemberMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number | string) => GenealogyService.deleteMember(id),
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: ["genealogy", "tree"] });
      queryClient.removeQueries({ queryKey: ["genealogy", "member", String(id)] });
      toast.success("Đã xóa thành viên vĩnh viễn.");
    },
    onError: (err: unknown) => {
      toast.error(getApiErrorMessage(err, "Xóa thành viên thất bại."));
    },
  });
}

export function useCreateRelationshipMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateRelationshipPayload) => GenealogyService.createRelationship(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["genealogy", "tree"] });
      queryClient.invalidateQueries({ queryKey: ["genealogy", "relationships"] });
      queryClient.invalidateQueries({ queryKey: ["genealogy", "member"] });
    },
  });
}

export function useUpdateRelationshipMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: number | string; payload: UpdateRelationshipPayload }) =>
      GenealogyService.updateRelationship(id, payload),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["genealogy", "tree"] });
      queryClient.invalidateQueries({ queryKey: ["genealogy", "relationships"] });
      queryClient.invalidateQueries({ queryKey: ["genealogy", "member"] });
    },
  });
}

export function useDeleteRelationshipMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number | string) => GenealogyService.deleteRelationship(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["genealogy", "tree"] });
      queryClient.invalidateQueries({ queryKey: ["genealogy", "relationships"] });
      queryClient.invalidateQueries({ queryKey: ["genealogy", "member"] });
    },
  });
}

export function useCreateInvitationMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateInvitationPayload) => GenealogyService.createInvitation(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["genealogy", "invitations"] });
      toast.success("Đã tạo lời mời thành công!");
    },
  });
}

export function useRevokeInvitationMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => GenealogyService.revokeInvitation(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["genealogy", "invitations"] });
      toast.success("Đã hủy lời mời.");
    },
  });
}

export function useCreateMembershipMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateMembershipPayload) => GenealogyService.createMembership(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["genealogy"] });
      toast.success("Đã thêm thành viên quản trị thành công!");
    },
    onError: (err: unknown) => {
      toast.error(getApiErrorMessage(err, "Thêm thành viên thất bại."));
    },
  });
}

export function useDeleteMembershipMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => GenealogyService.deleteMembership(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["genealogy", "memberships"] });
      toast.success("Đã thu hồi quyền truy cập.");
    },
  });
}

export function useSyncBlockchainMutation() {
  return useMutation({
    mutationFn: (treeId: string | number) => GenealogyService.syncToBlockchain(treeId),
    onSuccess: () => {
      toast.success("Hợp đồng thông minh đã được neo dữ liệu thành công!");
    },
    onError: () => {
      toast.error("Đồng bộ Blockchain thất bại.");
    }
  });
}

export function useCreateBiographyMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateMemberBiographyPayload) => GenealogyService.createBiography(payload),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: GENEALOGY_KEYS.biographies(data.member_id) });
      queryClient.invalidateQueries({ queryKey: GENEALOGY_KEYS.member(data.member_id) });
      toast.success("Đã thêm tiểu sử thành công!");
    },
  });
}

export function useUpdateBiographyMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: number | string; payload: UpdateMemberBiographyPayload }) =>
      GenealogyService.updateBiography(id, payload),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: GENEALOGY_KEYS.biographies(data.member_id) });
      queryClient.invalidateQueries({ queryKey: GENEALOGY_KEYS.member(data.member_id) });
      toast.success("Đã cập nhật tiểu sử.");
    },
  });
}

export function useDeleteBiographyMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, memberId }: { id: number | string; memberId: number | string }) =>
      GenealogyService.deleteBiography(id),
    onSuccess: (_, { memberId }) => {
      queryClient.invalidateQueries({ queryKey: GENEALOGY_KEYS.biographies(memberId) });
      queryClient.invalidateQueries({ queryKey: GENEALOGY_KEYS.member(memberId) });
      toast.success("Đã xóa tiểu sử.");
    },
  });
}

export function useUpdateMemberProfileSyncMutation(memberId: number | string | null) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: UpdateMemberProfileSyncPayload) =>
      GenealogyService.updateMemberProfileSync(memberId!, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: GENEALOGY_KEYS.profileSync(memberId || "") });
      toast.success("Đã lưu cấu hình đồng bộ hồ sơ.");
    },
    onError: (err: unknown) => {
      toast.error(getApiErrorMessage(err, "Lưu cấu hình đồng bộ thất bại."));
    },
  });
}

export function useRunMemberProfileSyncMutation(memberId: number | string | null) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload?: RunMemberProfileSyncPayload) =>
      GenealogyService.runMemberProfileSync(memberId!, payload ?? {}),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: GENEALOGY_KEYS.profileSync(memberId || "") });
      queryClient.invalidateQueries({ queryKey: ["genealogy", "member", memberId || ""] });
      queryClient.invalidateQueries({ queryKey: ["genealogy", "tree"] });
      toast.success("Đã đồng bộ hồ sơ vào thành viên.");
    },
    onError: (err: unknown) => {
      toast.error(getApiErrorMessage(err, "Đồng bộ hồ sơ thất bại."));
    },
  });
}
