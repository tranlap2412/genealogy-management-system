import type { MasterLocalItem, MasterStatusData } from "@/lib/types/common";
import {
  ADDRESS_TYPE,
  GENDER,
  GENEALOGY_INVITATION_STATUS,
  GENEALOGY_MEMBER_STATUS,
  GENEALOGY_MEMBERSHIP_STATUS,
  GENEALOGY_RELATIONSHIP_STATUS,
  GENEALOGY_ROLE,
  GENEALOGY_TREE_STATUS,
  KYC_STATUS,
  LIFE_STATUS,
  RELATIONSHIP_TYPE,
  USER_STATUS,
} from "@/lib/types/master";

export const DEMO_PROVINCES: MasterLocalItem[] = [
  { id: 1, code: "01", name: "Hà Nội" },
  { id: 31, code: "31", name: "Hải Phòng" },
  { id: 46, code: "46", name: "Thừa Thiên Huế" },
  { id: 48, code: "48", name: "Đà Nẵng" },
  { id: 79, code: "79", name: "TP. Hồ Chí Minh" },
  { id: 92, code: "92", name: "Cần Thơ" },
];

export const DEMO_COMMUNES: MasterLocalItem[] = [
  { id: 101, code: "00001", province_code: "01", name: "Phường Ba Đình", parent_id: 1 },
  { id: 102, code: "00002", province_code: "01", name: "Xã Đông Anh", parent_id: 1 },
  { id: 103, code: "00003", province_code: "01", name: "Phường Cầu Giấy", parent_id: 1 },
  { id: 3101, code: "31001", province_code: "31", name: "Phường Hồng Bàng", parent_id: 31 },
  { id: 4601, code: "46001", province_code: "46", name: "Phường Thuận Hóa", parent_id: 46 },
  { id: 4801, code: "48001", province_code: "48", name: "Phường Hải Châu", parent_id: 48 },
  { id: 7901, code: "76001", province_code: "79", name: "Phường Bến Nghé", parent_id: 79 },
  { id: 7902, code: "76002", province_code: "79", name: "Phường Đa Kao", parent_id: 79 },
  { id: 9201, code: "92001", province_code: "92", name: "Phường Ninh Kiều", parent_id: 92 },
];

function categoryFromConst(map: Record<string, string>): { map: Record<string, string>; options: { label: string; value: string }[] } {
  const options = Object.entries(map).map(([value, label]) => ({ value, label: String(label) }));
  return { map, options };
}

const ALL_PERMS_TRUE = {
  can_view_tree: true,
  can_update_tree: true,
  can_delete_tree: true,
  can_manage_member: true,
  can_manage_relationship: true,
  can_manage_member_biography: true,
  can_manage_membership: true,
  can_grant_admin: true,
  can_grant_editor: true,
  can_grant_contributor: true,
  can_grant_viewer: true,
  can_grant_member: true,
  can_invite_user: true,
  can_revoke_invitation: true,
  can_approve_request: true,
  can_create_change_request: true,
  can_publish_snapshot: true,
  can_manage_blockchain_owner: true,
  can_manage_blockchain_admin: true,
  can_sync_own_profile: true,
} as const;

const EDITOR_PERMS = {
  ...ALL_PERMS_TRUE,
  can_delete_tree: false,
  can_grant_admin: false,
  can_manage_blockchain_owner: false,
} as const;

const VIEWER_PERMS = {
  can_view_tree: true,
  can_update_tree: false,
  can_delete_tree: false,
  can_manage_member: false,
  can_manage_relationship: false,
  can_manage_member_biography: false,
  can_manage_membership: false,
  can_grant_admin: false,
  can_grant_editor: false,
  can_grant_contributor: false,
  can_grant_viewer: false,
  can_grant_member: false,
  can_invite_user: false,
  can_revoke_invitation: false,
  can_approve_request: false,
  can_create_change_request: false,
  can_publish_snapshot: false,
  can_manage_blockchain_owner: false,
  can_manage_blockchain_admin: false,
  can_sync_own_profile: true,
} as const;

/** Master RBAC — thiếu mục này thì nút Thêm/Sửa bị disable. */
const DEMO_ROLE_PERMISSIONS = {
  OWNER: {
    label: "Chủ sở hữu",
    description: "Toàn quyền trên cây gia phả",
    permissions: { ...ALL_PERMS_TRUE },
  },
  ADMIN: {
    label: "Quản trị",
    description: "Quản lý thành viên và cộng tác",
    permissions: { ...ALL_PERMS_TRUE, can_delete_tree: false, can_manage_blockchain_owner: false },
  },
  EDITOR: {
    label: "Biên tập",
    description: "Thêm/sửa thành viên và quan hệ",
    permissions: { ...EDITOR_PERMS },
  },
  CONTRIBUTOR: {
    label: "Cộng tác",
    description: "Đóng góp dữ liệu có giới hạn",
    permissions: {
      ...VIEWER_PERMS,
      can_manage_member: true,
      can_manage_relationship: true,
      can_manage_member_biography: true,
      can_create_change_request: true,
    },
  },
  VIEWER: {
    label: "Người xem",
    description: "Chỉ xem",
    permissions: { ...VIEWER_PERMS },
  },
  MEMBER: {
    label: "Thành viên",
    description: "Xem và đồng bộ hồ sơ cá nhân",
    permissions: { ...VIEWER_PERMS },
  },
};

export function demoMasterStatus(): MasterStatusData {
  return {
    user_status: categoryFromConst(USER_STATUS as unknown as Record<string, string>),
    kyc_status: categoryFromConst(KYC_STATUS as unknown as Record<string, string>),
    genealogy_tree_status: categoryFromConst(GENEALOGY_TREE_STATUS as unknown as Record<string, string>),
    genealogy_member_status: categoryFromConst(GENEALOGY_MEMBER_STATUS as unknown as Record<string, string>),
    genealogy_relationship_status: categoryFromConst(GENEALOGY_RELATIONSHIP_STATUS as unknown as Record<string, string>),
    genealogy_membership_status: categoryFromConst(GENEALOGY_MEMBERSHIP_STATUS as unknown as Record<string, string>),
    genealogy_invitation_status: categoryFromConst(GENEALOGY_INVITATION_STATUS as unknown as Record<string, string>),
    genealogy_role: categoryFromConst(GENEALOGY_ROLE as unknown as Record<string, string>),
    relationship_type: categoryFromConst(RELATIONSHIP_TYPE as unknown as Record<string, string>),
    gender: categoryFromConst(GENDER as unknown as Record<string, string>),
    address_type: categoryFromConst(ADDRESS_TYPE as unknown as Record<string, string>),
    life_status: categoryFromConst(LIFE_STATUS as unknown as Record<string, string>),
    // Shape khác MasterCategory — backend trả object role → permissions
    genealogy_role_permission: DEMO_ROLE_PERMISSIONS as unknown as MasterStatusData[string],
  };
}

export function demoMasterLocal(params: {
  type: string;
  parent_id?: number | string;
  keyword?: string;
}): MasterLocalItem[] {
  const kw = params.keyword?.trim().toLowerCase() ?? "";
  const filterKw = (rows: MasterLocalItem[]) =>
    kw ? rows.filter((r) => String(r.name ?? "").toLowerCase().includes(kw)) : rows;

  if (params.type === "province" || params.type === "provinces") {
    return filterKw(DEMO_PROVINCES);
  }

  if (params.type === "commune" || params.type === "communes" || params.type === "ward") {
    const pid = params.parent_id != null ? Number(params.parent_id) : null;
    const rows =
      pid != null && Number.isFinite(pid)
        ? DEMO_COMMUNES.filter((c) => Number(c.parent_id) === pid)
        : DEMO_COMMUNES;
    return filterKw(rows);
  }

  return [];
}
