import { getStoredUser } from "@/lib/auth/session";
import {
  buildTreeDetail,
  demoDelay,
  getDemoStore,
  mutateDemoStore,
  nextId,
} from "@/lib/demo/store";
import type {
  CreateInvitationPayload,
  CreateMemberBiographyPayload,
  CreateMemberPayload,
  CreateMembershipPayload,
  CreateRelationshipPayload,
  CreateTreePayload,
  GenealogyInvitation,
  GenealogyMember,
  GenealogyMembership,
  GenealogyRelationship,
  GenealogyTree,
  GenealogyTreeListItem,
  MemberBiography,
  MemberDetail,
  MemberProfileSyncDetail,
  PaginationParams,
  RunMemberProfileSyncPayload,
  TreeBlockchainSyncResult,
  UpdateMemberBiographyPayload,
  UpdateMemberPayload,
  UpdateMemberProfileSyncPayload,
  UpdateMembershipPayload,
  UpdateRelationshipPayload,
  UpdateTreePayload,
} from "@/lib/types/genealogy";

function currentUserId(): number {
  const u = getStoredUser();
  const id = Number(u?.id);
  return Number.isFinite(id) ? id : 1;
}

function roleForUser(treeId: number): NonNullable<GenealogyTree["user_role"]> {
  const uid = currentUserId();
  const m = getDemoStore().memberships.find(
    (x) => x.tree_id === treeId && x.user_id === uid && x.status === "ACTIVE"
  );
  return (m?.role as NonNullable<GenealogyTree["user_role"]>) ?? "VIEWER";
}

export async function demoListTrees(
  _params?: PaginationParams
): Promise<{ count: number; rows: GenealogyTreeListItem[] }> {
  await demoDelay();
  const uid = currentUserId();
  const store = getDemoStore();
  const rows = store.memberships
    .filter((m) => m.user_id === uid && m.status === "ACTIVE")
    .map((m) => {
      const tree = store.trees.find((t) => t.id === m.tree_id);
      if (!tree) return null;
      return {
        ...m,
        role: m.role,
        user_role: m.role,
        tree: { ...tree, user_role: m.role },
      };
    })
    .filter(Boolean) as GenealogyTreeListItem[];
  return { count: rows.length, rows };
}

export async function demoCreateTree(payload: CreateTreePayload): Promise<GenealogyTree> {
  await demoDelay();
  const id = nextId("tree");
  const memId = nextId("mem");
  const uid = currentUserId();
  const now = new Date().toISOString();
  const tree: GenealogyTree = {
    id,
    code: `TREE-${id}`,
    name: payload.name,
    description: payload.description,
    owner_user_id: uid,
    status: "ACTIVE",
    created_by: uid,
    created_at: now,
    updated_at: now,
    user_role: "OWNER",
  };
  mutateDemoStore((s) => {
    s.trees.push(tree);
    s.memberships.push({
      id: memId,
      tree_id: id,
      user_id: uid,
      member_id: null,
      role: "OWNER",
      status: "ACTIVE",
      joined_at: now,
      created_by: uid,
      updated_by: uid,
      created_at: now,
      updated_at: now,
      user: { id: uid, email: getStoredUser()?.email ?? "demo@dongtoc.com" },
      member: null,
      tree,
    });
  });
  return tree;
}

export async function demoUpdateTree(
  id: number | string,
  payload: UpdateTreePayload
): Promise<GenealogyTree> {
  await demoDelay();
  let updated: GenealogyTree | null = null;
  mutateDemoStore((s) => {
    const t = s.trees.find((x) => x.id === Number(id));
    if (!t) throw new Error("Không tìm thấy gia phả.");
    Object.assign(t, payload, { updated_at: new Date().toISOString() });
    updated = { ...t, user_role: roleForUser(t.id) };
  });
  return updated!;
}

export async function demoDeleteTree(id: number | string): Promise<void> {
  await demoDelay();
  mutateDemoStore((s) => {
    const t = s.trees.find((x) => x.id === Number(id));
    if (!t) throw new Error("Không tìm thấy gia phả.");
    t.status = "DELETED";
  });
}

export async function demoGetTreeDetail(id: number | string) {
  await demoDelay();
  const detail = buildTreeDetail(id);
  detail.tree.user_role = roleForUser(detail.tree.id) ?? "VIEWER";
  return detail;
}

export async function demoCreateMember(payload: CreateMemberPayload): Promise<GenealogyMember> {
  await demoDelay();
  const id = nextId("member");
  const uid = currentUserId();
  const now = new Date().toISOString();
  const member: GenealogyMember = {
    id,
    tree_id: payload.tree_id,
    linked_user_id: payload.linked_user_id ?? null,
    fullname: payload.fullname,
    phone: payload.phone ?? null,
    avatar: payload.avatar ?? null,
    date_of_birth: payload.date_of_birth ?? null,
    gender: payload.gender,
    occupation: payload.occupation ?? null,
    life_status: payload.life_status ?? "ALIVE",
    date_of_death: payload.date_of_death ?? null,
    hometown_address_id: payload.hometown_address?.communes_id ?? null,
    current_address_id: payload.current_address?.communes_id ?? null,
    grave_address_id: payload.grave_address?.communes_id ?? null,
    metadata: payload.metadata ?? null,
    level: 0,
    status: "ACTIVE",
    created_by: uid,
    updated_by: uid,
    created_at: now,
    updated_at: now,
    hometown_address: payload.hometown_address
      ? {
          province_id: payload.hometown_address.province_id ?? undefined,
          communes_id: payload.hometown_address.communes_id ?? undefined,
          street: payload.hometown_address.street,
        }
      : null,
    current_address: payload.current_address
      ? {
          province_id: payload.current_address.province_id ?? undefined,
          communes_id: payload.current_address.communes_id ?? undefined,
          street: payload.current_address.street,
        }
      : null,
    grave_address: payload.grave_address
      ? {
          province_id: payload.grave_address.province_id ?? undefined,
          communes_id: payload.grave_address.communes_id ?? undefined,
          street: payload.grave_address.street,
        }
      : null,
  };
  mutateDemoStore((s) => {
    s.members.push(member);
  });
  return member;
}

export async function demoListMembers(
  treeId: number | string
): Promise<{ count: number; rows: GenealogyMember[] }> {
  await demoDelay();
  const rows = getDemoStore().members.filter(
    (m) => m.tree_id === Number(treeId) && m.status !== "DELETED"
  );
  return { count: rows.length, rows };
}

export async function demoUpdateMember(
  id: number | string,
  payload: UpdateMemberPayload
): Promise<GenealogyMember> {
  await demoDelay();
  let updated: GenealogyMember | null = null;
  mutateDemoStore((s) => {
    const m = s.members.find((x) => x.id === Number(id));
    if (!m) throw new Error("Không tìm thấy thành viên.");
    Object.assign(m, {
      ...payload,
      updated_at: new Date().toISOString(),
      updated_by: currentUserId(),
    });
    updated = { ...m };
  });
  return updated!;
}

export async function demoDeleteMember(id: number | string): Promise<void> {
  await demoDelay();
  mutateDemoStore((s) => {
    const m = s.members.find((x) => x.id === Number(id));
    if (!m) throw new Error("Không tìm thấy thành viên.");
    m.status = "DELETED";
  });
}

export async function demoGetMemberDetail(id: number | string): Promise<MemberDetail> {
  await demoDelay();
  const store = getDemoStore();
  const member = store.members.find((m) => m.id === Number(id));
  if (!member) throw new Error("Không tìm thấy thành viên.");
  const bios = store.biographies.filter((b) => b.member_id === member.id);
  const rels = store.relationships.filter(
    (r) =>
      (r.source_member_id === member.id || r.target_member_id === member.id) &&
      r.status === "ACTIVE"
  );
  const byId = (mid: number) => store.members.find((m) => m.id === mid)!;
  const parents = rels
    .filter(
      (r) =>
        r.target_member_id === member.id &&
        (r.type === "FATHER_OF" || r.type === "MOTHER_OF")
    )
    .map((r) => byId(r.source_member_id))
    .filter(Boolean);
  const spouses = rels
    .filter((r) => r.type === "SPOUSE_OF")
    .map((r) =>
      r.source_member_id === member.id ? byId(r.target_member_id) : byId(r.source_member_id)
    )
    .filter(Boolean);
  const children = rels
    .filter(
      (r) =>
        r.source_member_id === member.id &&
        (r.type === "FATHER_OF" || r.type === "MOTHER_OF")
    )
    .map((r) => byId(r.target_member_id))
    .filter(Boolean);

  return {
    member: { ...member, biographies: bios },
    relationships: rels,
    parents,
    spouses,
    children,
  };
}

export async function demoGetMemberProfileSync(
  memberId: number | string
): Promise<MemberProfileSyncDetail> {
  await demoDelay();
  return (
    getDemoStore().profileSync[String(memberId)] ?? {
      sync_mode: "OFF",
      allowed_fields: [],
      sync_biography: false,
      last_synced_at: null,
    }
  );
}

export async function demoUpdateMemberProfileSync(
  memberId: number | string,
  payload: UpdateMemberProfileSyncPayload
): Promise<MemberProfileSyncDetail> {
  await demoDelay();
  const next: MemberProfileSyncDetail = {
    ...payload,
    last_synced_at: getDemoStore().profileSync[String(memberId)]?.last_synced_at ?? null,
  };
  mutateDemoStore((s) => {
    s.profileSync[String(memberId)] = next;
  });
  return next;
}

export async function demoRunMemberProfileSync(
  memberId: number | string,
  _payload?: RunMemberProfileSyncPayload
): Promise<MemberProfileSyncDetail> {
  await demoDelay(400);
  const next: MemberProfileSyncDetail = {
    ...(getDemoStore().profileSync[String(memberId)] ?? {
      sync_mode: "MANUAL",
      allowed_fields: ["fullname", "phone", "avatar"],
      sync_biography: false,
    }),
    last_synced_at: new Date().toISOString(),
  };
  mutateDemoStore((s) => {
    s.profileSync[String(memberId)] = next;
  });
  return next;
}

export async function demoCreateBiography(
  payload: CreateMemberBiographyPayload
): Promise<MemberBiography> {
  await demoDelay();
  const store = getDemoStore();
  const member = store.members.find((m) => m.id === payload.member_id);
  if (!member) throw new Error("Không tìm thấy thành viên.");
  const id = nextId("bio");
  const uid = currentUserId();
  const now = new Date().toISOString();
  const row: MemberBiography = {
    id,
    tree_id: member.tree_id,
    member_id: payload.member_id,
    time: payload.time,
    title: payload.title,
    description: payload.description,
    created_by: uid,
    updated_by: uid,
    created_at: now,
    updated_at: now,
  };
  mutateDemoStore((s) => {
    s.biographies.push(row);
  });
  return row;
}

export async function demoListBiographies(
  memberId: number | string
): Promise<{ count: number; rows: MemberBiography[] }> {
  await demoDelay();
  const rows = getDemoStore().biographies.filter((b) => b.member_id === Number(memberId));
  return { count: rows.length, rows };
}

export async function demoUpdateBiography(
  id: number | string,
  payload: UpdateMemberBiographyPayload
): Promise<MemberBiography> {
  await demoDelay();
  let updated: MemberBiography | null = null;
  mutateDemoStore((s) => {
    const b = s.biographies.find((x) => x.id === Number(id));
    if (!b) throw new Error("Không tìm thấy tiểu sử.");
    Object.assign(b, payload, { updated_at: new Date().toISOString() });
    updated = { ...b };
  });
  return updated!;
}

export async function demoDeleteBiography(id: number | string): Promise<void> {
  await demoDelay();
  mutateDemoStore((s) => {
    s.biographies = s.biographies.filter((b) => b.id !== Number(id));
  });
}

export async function demoCreateRelationship(
  payload: CreateRelationshipPayload
): Promise<GenealogyRelationship> {
  await demoDelay();
  const id = nextId("edge");
  const uid = currentUserId();
  const now = new Date().toISOString();
  const store = getDemoStore();
  const row: GenealogyRelationship = {
    id,
    tree_id: payload.tree_id,
    source_member_id: payload.source_member_id,
    target_member_id: payload.target_member_id,
    type: payload.type,
    status: "ACTIVE",
    metadata: payload.metadata ?? null,
    created_by: uid,
    updated_by: uid,
    created_at: now,
    updated_at: now,
    source_member: {
      id: payload.source_member_id,
      fullname: store.members.find((m) => m.id === payload.source_member_id)?.fullname ?? "",
    },
    target_member: {
      id: payload.target_member_id,
      fullname: store.members.find((m) => m.id === payload.target_member_id)?.fullname ?? "",
    },
  };
  mutateDemoStore((s) => {
    s.relationships.push(row);
  });
  return row;
}

export async function demoListRelationships(
  treeId: number | string
): Promise<{ count: number; rows: GenealogyRelationship[] }> {
  await demoDelay();
  const rows = getDemoStore().relationships.filter(
    (r) => r.tree_id === Number(treeId) && r.status === "ACTIVE"
  );
  return { count: rows.length, rows };
}

export async function demoUpdateRelationship(
  id: number | string,
  payload: UpdateRelationshipPayload
): Promise<GenealogyRelationship> {
  await demoDelay();
  let updated: GenealogyRelationship | null = null;
  mutateDemoStore((s) => {
    const r = s.relationships.find((x) => x.id === Number(id));
    if (!r) throw new Error("Không tìm thấy quan hệ.");
    Object.assign(r, payload, { updated_at: new Date().toISOString() });
    updated = { ...r };
  });
  return updated!;
}

export async function demoDeleteRelationship(id: number | string): Promise<void> {
  await demoDelay();
  mutateDemoStore((s) => {
    const r = s.relationships.find((x) => x.id === Number(id));
    if (!r) throw new Error("Không tìm thấy quan hệ.");
    r.status = "DELETED";
  });
}

export async function demoCreateInvitation(
  payload: CreateInvitationPayload
): Promise<GenealogyInvitation> {
  await demoDelay();
  const id = nextId("inv");
  const uid = currentUserId();
  const now = new Date().toISOString();
  const code = `INV-${id}-${Math.random().toString(36).slice(2, 7).toUpperCase()}`;
  const tree = getDemoStore().trees.find((t) => t.id === payload.tree_id);
  const row: GenealogyInvitation = {
    id,
    tree_id: payload.tree_id,
    code,
    role: payload.role,
    member_id: payload.member_id ?? null,
    invited_email: payload.invited_email ?? null,
    invited_phone: payload.invited_phone ?? null,
    max_uses: payload.max_uses ?? 1,
    used_count: 0,
    expired_at: payload.expired_at,
    status: "ACTIVE",
    created_by: uid,
    updated_by: uid,
    created_at: now,
    updated_at: now,
    invite_url: `/dashboard/genealogy?join=${code}`,
    tree,
    creator: { id: uid, email: getStoredUser()?.email ?? "demo@dongtoc.com" },
  };
  mutateDemoStore((s) => {
    s.invitations.push(row);
  });
  return row;
}

export async function demoListInvitations(
  treeId: number | string
): Promise<{ count: number; rows: GenealogyInvitation[] }> {
  await demoDelay();
  const rows = getDemoStore().invitations.filter((i) => i.tree_id === Number(treeId));
  return { count: rows.length, rows };
}

export async function demoGetInvitationDetail(code: string): Promise<GenealogyInvitation> {
  await demoDelay();
  const row = getDemoStore().invitations.find((i) => i.code === code);
  if (!row) throw new Error("Không tìm thấy lời mời.");
  return row;
}

export async function demoAcceptInvitation(code: string): Promise<void> {
  await demoDelay();
  const uid = currentUserId();
  const memId = nextId("mem");
  mutateDemoStore((s) => {
    const inv = s.invitations.find((i) => i.code === code);
    if (!inv || inv.status !== "ACTIVE") throw new Error("Lời mời không hợp lệ.");
    inv.used_count += 1;
    if (inv.used_count >= inv.max_uses) inv.status = "USED";
    const exists = s.memberships.some(
      (m) => m.tree_id === inv.tree_id && m.user_id === uid && m.status === "ACTIVE"
    );
    if (!exists) {
      const tree = s.trees.find((t) => t.id === inv.tree_id);
      const now = new Date().toISOString();
      s.memberships.push({
        id: memId,
        tree_id: inv.tree_id,
        user_id: uid,
        member_id: inv.member_id,
        role: inv.role,
        status: "ACTIVE",
        joined_at: now,
        created_by: uid,
        updated_by: uid,
        created_at: now,
        updated_at: now,
        user: { id: uid, email: getStoredUser()?.email ?? "demo@dongtoc.com" },
        member: null,
        tree,
      });
    }
  });
}

export async function demoRevokeInvitation(id: number | string): Promise<void> {
  await demoDelay();
  mutateDemoStore((s) => {
    const inv = s.invitations.find((i) => i.id === Number(id));
    if (!inv) throw new Error("Không tìm thấy lời mời.");
    inv.status = "REVOKED";
  });
}

export async function demoCreateMembership(
  payload: CreateMembershipPayload
): Promise<GenealogyMembership> {
  await demoDelay();
  const id = nextId("mem");
  const uid = currentUserId();
  const now = new Date().toISOString();
  const tree = getDemoStore().trees.find((t) => t.id === payload.tree_id);
  const row: GenealogyMembership = {
    id,
    tree_id: payload.tree_id,
    user_id: payload.target_user_id,
    member_id: payload.member_id ?? null,
    role: payload.role,
    status: "ACTIVE",
    joined_at: now,
    created_by: uid,
    updated_by: uid,
    created_at: now,
    updated_at: now,
    user: { id: payload.target_user_id, email: `user${payload.target_user_id}@dongtoc.com` },
    member: null,
    tree,
  };
  mutateDemoStore((s) => {
    s.memberships.push(row);
  });
  return row;
}

export async function demoListMemberships(
  treeId: number | string
): Promise<{ count: number; rows: GenealogyMembership[] }> {
  await demoDelay();
  const rows = getDemoStore().memberships.filter(
    (m) => m.tree_id === Number(treeId) && m.status === "ACTIVE"
  );
  return { count: rows.length, rows };
}

export async function demoUpdateMembership(
  id: number | string,
  payload: UpdateMembershipPayload
): Promise<GenealogyMembership> {
  await demoDelay();
  let updated: GenealogyMembership | null = null;
  mutateDemoStore((s) => {
    const m = s.memberships.find((x) => x.id === Number(id));
    if (!m) throw new Error("Không tìm thấy thành viên quản trị.");
    Object.assign(m, payload, { updated_at: new Date().toISOString() });
    updated = { ...m };
  });
  return updated!;
}

export async function demoDeleteMembership(id: number | string): Promise<void> {
  await demoDelay();
  mutateDemoStore((s) => {
    const m = s.memberships.find((x) => x.id === Number(id));
    if (!m) throw new Error("Không tìm thấy thành viên quản trị.");
    m.status = "REMOVED";
  });
}

export async function demoSyncToBlockchain(
  _treeId: number | string
): Promise<TreeBlockchainSyncResult> {
  await demoDelay(600);
  return {
    chainVersion: Math.floor(Math.random() * 10) + 1,
    chainContentHash: `0xdemo${Date.now().toString(16)}`,
    txHash: `0xtx${Math.random().toString(16).slice(2, 18)}`,
    lastSyncedAt: new Date().toISOString(),
  };
}
