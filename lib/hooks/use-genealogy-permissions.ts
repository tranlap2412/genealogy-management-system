"use client";

import { useMemo } from "react";

import { useMasterStatus } from "@/lib/hooks/use-common";
import { type GenealogyRole } from "@/lib/types/master";

/** Khóa quyền đồng bộ với backend / master `permissions`. */
export type GenealogyPermissionKey =
    | "can_view_tree"
    | "can_update_tree"
    | "can_delete_tree"
    | "can_manage_member"
    | "can_manage_relationship"
    | "can_manage_member_biography"
    | "can_manage_membership"
    | "can_grant_admin"
    | "can_grant_editor"
    | "can_grant_contributor"
    | "can_grant_viewer"
    | "can_grant_member"
    | "can_invite_user"
    | "can_revoke_invitation"
    | "can_approve_request"
    | "can_create_change_request"
    | "can_publish_snapshot"
    | "can_manage_blockchain_owner"
    | "can_manage_blockchain_admin"
    | "can_sync_own_profile";

const PERMISSION_DENIED_REASON_VI: Record<GenealogyPermissionKey, string> = {
    can_view_tree: "Bạn không có quyền xem cây gia phả.",
    can_update_tree: "Bạn không có quyền cập nhật thông tin cây.",
    can_delete_tree: "Bạn không có quyền xóa cây gia phả.",
    can_manage_member: "Bạn không có quyền quản lý thành viên.",
    can_manage_relationship: "Bạn không có quyền quản lý quan hệ.",
    can_manage_member_biography: "Bạn không có quyền quản lý tiểu sử thành viên.",
    can_manage_membership: "Bạn không có quyền quản lý phân quyền thành viên.",
    can_grant_admin: "Bạn không có quyền cấp vai trò Quản trị viên.",
    can_grant_editor: "Bạn không có quyền cấp vai trò Người chỉnh sửa.",
    can_grant_contributor: "Bạn không có quyền cấp vai trò Cộng tác viên.",
    can_grant_viewer: "Bạn không có quyền cấp vai trò Người xem.",
    can_grant_member: "Bạn không có quyền cấp vai trò Thành viên.",
    can_invite_user: "Bạn không có quyền mời người dùng.",
    can_revoke_invitation: "Bạn không có quyền thu hồi lời mời.",
    can_approve_request: "Bạn không có quyền duyệt yêu cầu thay đổi.",
    can_create_change_request: "Bạn không có quyền tạo yêu cầu thay đổi.",
    can_publish_snapshot: "Bạn không có quyền công bố snapshot.",
    can_manage_blockchain_owner: "Bạn không có quyền quản lý Owner on-chain.",
    can_manage_blockchain_admin: "Bạn không có quyền quản lý Admin on-chain.",
    can_sync_own_profile: "Bạn không có quyền đồng bộ hồ sơ cá nhân.",
};

const GRANT_ROLE_PERMISSION_MAP: Partial<Record<GenealogyRole, GenealogyPermissionKey>> = {
    ADMIN: "can_grant_admin",
    EDITOR: "can_grant_editor",
    VIEWER: "can_grant_viewer",
    MEMBER: "can_grant_member",
};

type RolePermissionConfig = {
    label?: string;
    description?: string;
    permissions?: Partial<Record<GenealogyPermissionKey, boolean>>;
};

type RolePermissionMap = Partial<Record<GenealogyRole | string, RolePermissionConfig>>;

/**
 * Quyền trên một cây gia phả theo `user_role` + master `genealogy_role_permission`.
 * Trả về `can` + helper nền tảng; các capability OR/AND được định nghĩa ở `lib/genealogy/rbac.ts`.
 */
export function useGenealogyPermissions(role: string | undefined | null) {
    const { data: masterData, isLoading: permissionsLoading } = useMasterStatus();

    const rolePermissionMap = (masterData?.genealogy_role_permission ?? {}) as RolePermissionMap;
    const activeRoleConfig = role ? rolePermissionMap[role] : undefined;

    const can = useMemo(
        () => (key: GenealogyPermissionKey): boolean => Boolean(activeRoleConfig?.permissions?.[key]),
        [activeRoleConfig]
    );

    const getDeniedReason = useMemo(
        () => (key: GenealogyPermissionKey): string => PERMISSION_DENIED_REASON_VI[key],
        []
    );

    const canGrantRole = useMemo(
        () => (targetRole: GenealogyRole): boolean => {
            const permissionKey = GRANT_ROLE_PERMISSION_MAP[targetRole];
            if (!permissionKey) return false;
            return can(permissionKey);
        },
        [can]
    );

    const canUpdateTree = can("can_update_tree");
    const canDeleteTree = can("can_delete_tree");
    const canAccessSettings = canUpdateTree || canDeleteTree;

    const canInviteUser = can("can_invite_user");
    const canManageMembership = can("can_manage_membership");
    const canRevokeInvitation = can("can_revoke_invitation");
    const canApproveRequest = can("can_approve_request");
    const canAccessCollaboration =
        canInviteUser || canManageMembership || canRevokeInvitation || canApproveRequest;

    const canManageMember = can("can_manage_member");
    const canManageBiography = can("can_manage_member_biography");
    const canManageRelationship = can("can_manage_relationship");
    const canPublishSnapshot = can("can_publish_snapshot");

    return {
        permissionsLoading,
        can,
        canUpdateTree,
        canDeleteTree,
        canAccessSettings,
        canInviteUser,
        canManageMembership,
        canRevokeInvitation,
        canApproveRequest,
        canAccessCollaboration,
        canManageMember,
        canManageBiography,
        canManageRelationship,
        canPublishSnapshot,
        canGrantRole,
        getDeniedReason,
        activeRoleLabel: activeRoleConfig?.label,
    };
}
