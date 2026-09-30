import { api } from "@/lib/axios";
import { ApiRoutes } from "@/lib/constants";
import * as DemoGenealogy from "@/lib/demo/genealogy";
import { DEMO_MODE } from "@/lib/public-env";
import { getApiErrorMessage } from "@/lib/services/error-handler";
import type { ApiEnvelope } from "@/lib/types/api";
import { unwrapEnvelope } from "@/lib/types/api";
import { CreateInvitationPayload, CreateMemberBiographyPayload, CreateMemberPayload, CreateMembershipPayload, CreateRelationshipPayload, CreateTreePayload, GenealogyInvitation, GenealogyMember, GenealogyMembership, GenealogyRelationship, GenealogyTree, GenealogyTreeDetail, GenealogyTreeListItem, MemberBiography, MemberDetail, MemberProfileSyncDetail, PaginationParams, RunMemberProfileSyncPayload, TreeBlockchainSyncResult, UpdateMemberBiographyPayload, UpdateMemberPayload, UpdateMembershipPayload, UpdateMemberProfileSyncPayload, UpdateRelationshipPayload, UpdateTreePayload } from "../types/genealogy";

export const GenealogyService = {
  createTree: async (payload: CreateTreePayload): Promise<GenealogyTree> => {
    if (DEMO_MODE) return DemoGenealogy.demoCreateTree(payload);
    try {
      const { data } = await api.post<ApiEnvelope<GenealogyTree>>(ApiRoutes.genealogy.tree.create.path, payload);
      return unwrapEnvelope(data, "Tạo gia phả thất bại.");
    } catch (err) {
      throw new Error(getApiErrorMessage(err, "Tạo gia phả thất bại."));
    }
  },

  listTrees: async (params?: PaginationParams): Promise<{ count: number; rows: GenealogyTreeListItem[] }> => {
    if (DEMO_MODE) return DemoGenealogy.demoListTrees(params);
    try {
      const { data } = await api.get<ApiEnvelope<{ count: number; rows: GenealogyTreeListItem[] }>>(
        ApiRoutes.genealogy.tree.list.path,
        { params }
      );
      return unwrapEnvelope(data, "Lấy danh sách gia phả thất bại.");
    } catch (err) {
      throw new Error(getApiErrorMessage(err, "Lấy danh sách gia phả thất bại."));
    }
  },

  updateTree: async (id: number | string, payload: UpdateTreePayload): Promise<GenealogyTree> => {
    if (DEMO_MODE) return DemoGenealogy.demoUpdateTree(id, payload);
    try {
      const route = ApiRoutes.genealogy.tree.update(id);
      const { data } = await api.put<ApiEnvelope<GenealogyTree>>(route.path, payload);
      return unwrapEnvelope(data, "Cập nhật gia phả thất bại.");
    } catch (err) {
      throw new Error(getApiErrorMessage(err, "Cập nhật gia phả thất bại."));
    }
  },

  deleteTree: async (id: number | string): Promise<void> => {
    if (DEMO_MODE) return DemoGenealogy.demoDeleteTree(id);
    try {
      const route = ApiRoutes.genealogy.tree.delete(id);
      const { data } = await api.delete<ApiEnvelope<null>>(route.path);
      unwrapEnvelope(data, "Xóa gia phả thất bại.", { allowNullData: true });
    } catch (err) {
      throw new Error(getApiErrorMessage(err, "Xóa gia phả thất bại."));
    }
  },

  getTreeDetail: async (id: number | string): Promise<GenealogyTreeDetail> => {
    if (DEMO_MODE) return DemoGenealogy.demoGetTreeDetail(id);
    try {
      const route = ApiRoutes.genealogy.tree.detail(id);
      const { data } = await api.get<ApiEnvelope<GenealogyTreeDetail>>(route.path);
      return unwrapEnvelope(data, "Lấy chi tiết gia phả thất bại.");
    } catch (err) {
      throw new Error(getApiErrorMessage(err, "Lấy chi tiết gia phả thất bại."));
    }
  },

  createMember: async (payload: CreateMemberPayload): Promise<GenealogyMember> => {
    if (DEMO_MODE) return DemoGenealogy.demoCreateMember(payload);
    try {
      const { data } = await api.post<ApiEnvelope<GenealogyMember>>(ApiRoutes.genealogy.member.create.path, payload);
      return unwrapEnvelope(data, "Thêm thành viên thất bại.");
    } catch (err) {
      throw new Error(getApiErrorMessage(err, "Thêm thành viên thất bại."));
    }
  },

  listMembers: async (treeId: number | string): Promise<{ count: number; rows: GenealogyMember[] }> => {
    if (DEMO_MODE) return DemoGenealogy.demoListMembers(treeId);
    try {
      const { data } = await api.get<ApiEnvelope<{ count: number; rows: GenealogyMember[] }>>(ApiRoutes.genealogy.member.list.path, {
        params: { tree_id: treeId }
      });
      return unwrapEnvelope(data, "Lấy danh sách thành viên thất bại.");
    } catch (err) {
      throw new Error(getApiErrorMessage(err, "Lấy danh sách thành viên thất bại."));
    }
  },

  updateMember: async (id: number | string, payload: UpdateMemberPayload): Promise<GenealogyMember> => {
    if (DEMO_MODE) return DemoGenealogy.demoUpdateMember(id, payload);
    try {
      const route = ApiRoutes.genealogy.member.update(id);
      const { data } = await api.put<ApiEnvelope<GenealogyMember>>(route.path, payload);
      return unwrapEnvelope(data, "Cập nhật thành viên thất bại.");
    } catch (err) {
      throw new Error(getApiErrorMessage(err, "Cập nhật thành viên thất bại."));
    }
  },

  deleteMember: async (id: number | string): Promise<void> => {
    if (DEMO_MODE) return DemoGenealogy.demoDeleteMember(id);
    try {
      const route = ApiRoutes.genealogy.member.delete(id);
      const { data } = await api.delete<ApiEnvelope<null>>(route.path);
      unwrapEnvelope(data, "Xóa thành viên thất bại.", { allowNullData: true });
    } catch (err) {
      throw new Error(getApiErrorMessage(err, "Xóa thành viên thất bại."));
    }
  },

  getMemberDetail: async (id: number | string): Promise<MemberDetail> => {
    if (DEMO_MODE) return DemoGenealogy.demoGetMemberDetail(id);
    try {
      const route = ApiRoutes.genealogy.member.detail(id);
      const { data } = await api.get<ApiEnvelope<MemberDetail>>(route.path);
      return unwrapEnvelope(data, "Lấy chi tiết thành viên thất bại.");
    } catch (err) {
      throw new Error(getApiErrorMessage(err, "Lấy chi tiết thành viên thất bại."));
    }
  },

  getMemberProfileSyncDetail: async (memberId: number | string): Promise<MemberProfileSyncDetail> => {
    if (DEMO_MODE) return DemoGenealogy.demoGetMemberProfileSync(memberId);
    try {
      const route = ApiRoutes.genealogy.member.profileSync.detail(memberId);
      const { data } = await api.get<ApiEnvelope<MemberProfileSyncDetail>>(route.path);
      return unwrapEnvelope(data, "Lấy cấu hình đồng bộ hồ sơ thất bại.");
    } catch (err) {
      throw new Error(getApiErrorMessage(err, "Lấy cấu hình đồng bộ hồ sơ thất bại."));
    }
  },

  updateMemberProfileSync: async (
    memberId: number | string,
    payload: UpdateMemberProfileSyncPayload
  ): Promise<MemberProfileSyncDetail> => {
    if (DEMO_MODE) return DemoGenealogy.demoUpdateMemberProfileSync(memberId, payload);
    try {
      const route = ApiRoutes.genealogy.member.profileSync.update(memberId);
      const { data } = await api.put<ApiEnvelope<MemberProfileSyncDetail>>(route.path, payload);
      return unwrapEnvelope(data, "Lưu cấu hình đồng bộ hồ sơ thất bại.");
    } catch (err) {
      throw new Error(getApiErrorMessage(err, "Lưu cấu hình đồng bộ hồ sơ thất bại."));
    }
  },

  runMemberProfileSync: async (
    memberId: number | string,
    payload: RunMemberProfileSyncPayload = {}
  ): Promise<MemberProfileSyncDetail> => {
    if (DEMO_MODE) return DemoGenealogy.demoRunMemberProfileSync(memberId, payload);
    try {
      const route = ApiRoutes.genealogy.member.profileSync.sync(memberId);
      const { data } = await api.post<ApiEnvelope<MemberProfileSyncDetail>>(route.path, payload);
      return unwrapEnvelope(data, "Đồng bộ hồ sơ thất bại.");
    } catch (err) {
      throw new Error(getApiErrorMessage(err, "Đồng bộ hồ sơ thất bại."));
    }
  },

  createBiography: async (payload: CreateMemberBiographyPayload): Promise<MemberBiography> => {
    if (DEMO_MODE) return DemoGenealogy.demoCreateBiography(payload);
    try {
      const { data } = await api.post<ApiEnvelope<MemberBiography>>(ApiRoutes.genealogy.member.biography.create.path, payload);
      return unwrapEnvelope(data, "Thêm tiểu sử thất bại.");
    } catch (err) {
      throw new Error(getApiErrorMessage(err, "Thêm tiểu sử thất bại."));
    }
  },

  listBiographies: async (memberId: number | string, params?: { page?: number; limit?: number }): Promise<{ count: number; rows: MemberBiography[] }> => {
    if (DEMO_MODE) return DemoGenealogy.demoListBiographies(memberId);
    try {
      const { data } = await api.get<ApiEnvelope<{ count: number; rows: MemberBiography[] }>>(ApiRoutes.genealogy.member.biography.list.path, {
        params: { ...params, member_id: memberId }
      });
      return unwrapEnvelope(data, "Lấy danh sách tiểu sử thất bại.");
    } catch (err) {
      throw new Error(getApiErrorMessage(err, "Lấy danh sách tiểu sử thất bại."));
    }
  },

  updateBiography: async (id: number | string, payload: UpdateMemberBiographyPayload): Promise<MemberBiography> => {
    if (DEMO_MODE) return DemoGenealogy.demoUpdateBiography(id, payload);
    try {
      const route = ApiRoutes.genealogy.member.biography.update(id);
      const { data } = await api.put<ApiEnvelope<MemberBiography>>(route.path, payload);
      return unwrapEnvelope(data, "Cập nhật tiểu sử thất bại.");
    } catch (err) {
      throw new Error(getApiErrorMessage(err, "Cập nhật tiểu sử thất bại."));
    }
  },

  deleteBiography: async (id: number | string): Promise<void> => {
    if (DEMO_MODE) return DemoGenealogy.demoDeleteBiography(id);
    try {
      const route = ApiRoutes.genealogy.member.biography.delete(id);
      const { data } = await api.delete<ApiEnvelope<null>>(route.path);
      unwrapEnvelope(data, "Xóa tiểu sử thất bại.", { allowNullData: true });
    } catch (err) {
      throw new Error(getApiErrorMessage(err, "Xóa tiểu sử thất bại."));
    }
  },

  createRelationship: async (payload: CreateRelationshipPayload): Promise<GenealogyRelationship> => {
    if (DEMO_MODE) return DemoGenealogy.demoCreateRelationship(payload);
    try {
      const { data } = await api.post<ApiEnvelope<GenealogyRelationship>>(ApiRoutes.genealogy.relationship.create.path, payload);
      return unwrapEnvelope(data, "Thêm quan hệ thất bại.");
    } catch (err) {
      throw new Error(getApiErrorMessage(err, "Thêm quan hệ thất bại."));
    }
  },

  listRelationships: async (treeId: number | string): Promise<{ count: number; rows: GenealogyRelationship[] }> => {
    if (DEMO_MODE) return DemoGenealogy.demoListRelationships(treeId);
    try {
      const { data } = await api.get<ApiEnvelope<{ count: number; rows: GenealogyRelationship[] }>>(ApiRoutes.genealogy.relationship.list.path, {
        params: { tree_id: treeId }
      });
      return unwrapEnvelope(data, "Lấy danh sách quan hệ thất bại.");
    } catch (err) {
      throw new Error(getApiErrorMessage(err, "Lấy danh sách quan hệ thất bại."));
    }
  },

  updateRelationship: async (id: number | string, payload: UpdateRelationshipPayload): Promise<GenealogyRelationship> => {
    if (DEMO_MODE) return DemoGenealogy.demoUpdateRelationship(id, payload);
    try {
      const route = ApiRoutes.genealogy.relationship.update(id);
      const { data } = await api.put<ApiEnvelope<GenealogyRelationship>>(route.path, payload);
      return unwrapEnvelope(data, "Cập nhật quan hệ thất bại.");
    } catch (err) {
      throw new Error(getApiErrorMessage(err, "Cập nhật quan hệ thất bại."));
    }
  },

  deleteRelationship: async (id: number | string): Promise<void> => {
    if (DEMO_MODE) return DemoGenealogy.demoDeleteRelationship(id);
    try {
      const route = ApiRoutes.genealogy.relationship.delete(id);
      const { data } = await api.delete<ApiEnvelope<null>>(route.path);
      unwrapEnvelope(data, "Xóa quan hệ thất bại.", { allowNullData: true });
    } catch (err) {
      throw new Error(getApiErrorMessage(err, "Xóa quan hệ thất bại."));
    }
  },

  createInvitation: async (payload: CreateInvitationPayload): Promise<GenealogyInvitation> => {
    if (DEMO_MODE) return DemoGenealogy.demoCreateInvitation(payload);
    try {
      const { data } = await api.post<ApiEnvelope<GenealogyInvitation>>(ApiRoutes.genealogy.invitation.create.path, payload);
      return unwrapEnvelope(data, "Tạo lời mời thất bại.");
    } catch (err) {
      throw new Error(getApiErrorMessage(err, "Tạo lời mời thất bại."));
    }
  },

  listInvitations: async (treeId: number | string, params?: { page?: number; limit?: number; status?: string }): Promise<{ count: number; rows: GenealogyInvitation[] }> => {
    if (DEMO_MODE) return DemoGenealogy.demoListInvitations(treeId);
    try {
      const { data } = await api.get<ApiEnvelope<{ count: number; rows: GenealogyInvitation[] }>>(ApiRoutes.genealogy.invitation.list.path, {
        params: { ...params, tree_id: treeId }
      });
      return unwrapEnvelope(data, "Lấy danh sách lời mời thất bại.");
    } catch (err) {
      throw new Error(getApiErrorMessage(err, "Lấy danh sách lời mời thất bại."));
    }
  },

  getInvitationDetail: async (code: string): Promise<GenealogyInvitation> => {
    if (DEMO_MODE) return DemoGenealogy.demoGetInvitationDetail(code);
    try {
      const { data } = await api.get<ApiEnvelope<GenealogyInvitation>>(ApiRoutes.genealogy.invitation.detail.path, {
        params: { code }
      });
      return unwrapEnvelope(data, "Lấy chi tiết lời mời thất bại.");
    } catch (err) {
      throw new Error(getApiErrorMessage(err, "Lấy chi tiết lời mời thất bại."));
    }
  },

  acceptInvitation: async (code: string): Promise<void> => {
    if (DEMO_MODE) return DemoGenealogy.demoAcceptInvitation(code);
    try {
      const { data } = await api.post<ApiEnvelope<null>>(ApiRoutes.genealogy.invitation.accept.path, { code });
      unwrapEnvelope(data, "Chấp nhận lời mời thất bại.", { allowNullData: true });
    } catch (err) {
      throw new Error(getApiErrorMessage(err, "Chấp nhận lời mời thất bại."));
    }
  },

  revokeInvitation: async (id: number | string): Promise<void> => {
    if (DEMO_MODE) return DemoGenealogy.demoRevokeInvitation(id);
    try {
      const route = ApiRoutes.genealogy.invitation.revoke(id);
      const { data } = await api.put<ApiEnvelope<null>>(route.path);
      unwrapEnvelope(data, "Hủy lời mời thất bại.", { allowNullData: true });
    } catch (err) {
      throw new Error(getApiErrorMessage(err, "Hủy lời mời thất bại."));
    }
  },

  createMembership: async (payload: CreateMembershipPayload): Promise<GenealogyMembership> => {
    if (DEMO_MODE) return DemoGenealogy.demoCreateMembership(payload);
    try {
      const { data } = await api.post<ApiEnvelope<GenealogyMembership>>(ApiRoutes.genealogy.membership.create.path, payload);
      return unwrapEnvelope(data, "Thêm thành viên vào cây thất bại.");
    } catch (err) {
      throw new Error(getApiErrorMessage(err, "Thêm thành viên vào cây thất bại."));
    }
  },

  listMemberships: async (treeId: number | string): Promise<{ count: number; rows: GenealogyMembership[] }> => {
    if (DEMO_MODE) return DemoGenealogy.demoListMemberships(treeId);
    try {
      const { data } = await api.get<ApiEnvelope<{ count: number; rows: GenealogyMembership[] }>>(ApiRoutes.genealogy.membership.list.path, {
        params: { tree_id: treeId }
      });
      return unwrapEnvelope(data, "Lấy danh sách quản trị viên thất bại.");
    } catch (err) {
      throw new Error(getApiErrorMessage(err, "Lấy danh sách quản trị viên thất bại."));
    }
  },

  updateMembership: async (id: number | string, payload: UpdateMembershipPayload): Promise<GenealogyMembership> => {
    if (DEMO_MODE) return DemoGenealogy.demoUpdateMembership(id, payload);
    try {
      const route = ApiRoutes.genealogy.membership.update(id);
      const { data } = await api.put<ApiEnvelope<GenealogyMembership>>(route.path, payload);
      return unwrapEnvelope(data, "Cập nhật vai trò thất bại.");
    } catch (err) {
      throw new Error(getApiErrorMessage(err, "Cập nhật vai trò thất bại."));
    }
  },

  deleteMembership: async (id: number | string): Promise<void> => {
    if (DEMO_MODE) return DemoGenealogy.demoDeleteMembership(id);
    try {
      const route = ApiRoutes.genealogy.membership.delete(id);
      const { data } = await api.delete<ApiEnvelope<null>>(route.path);
      unwrapEnvelope(data, "Xóa quản trị viên thất bại.", { allowNullData: true });
    } catch (err) {
      throw new Error(getApiErrorMessage(err, "Xóa quản trị viên thất bại."));
    }
  },

  syncToBlockchain: async (treeId: number | string): Promise<TreeBlockchainSyncResult> => {
    if (DEMO_MODE) return DemoGenealogy.demoSyncToBlockchain(treeId);
    try {
      const { data } = await api.post<ApiEnvelope<TreeBlockchainSyncResult>>(ApiRoutes.genealogy.tree.blockchainSync(String(treeId)).path, {});
      return unwrapEnvelope(data, "Đồng bộ blockchain thất bại.");
    } catch (err) {
      throw new Error(getApiErrorMessage(err, "Đồng bộ blockchain thất bại."));
    }
  },
} as const;
