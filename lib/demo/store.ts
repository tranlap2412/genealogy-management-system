import type { BioItem } from "@/lib/types/bio";
import type {
  GenealogyInvitation,
  GenealogyMember,
  GenealogyMembership,
  GenealogyRelationship,
  GenealogyTree,
  MemberBiography,
  MemberProfileSyncDetail,
} from "@/lib/types/genealogy";
import { GENDER, GENEALOGY_ROLE, LIFE_STATUS, RELATIONSHIP_TYPE } from "@/lib/types/master";
import { DEMO_COMMUNES, DEMO_PROVINCES } from "@/lib/demo/master-local";

/** Bump version khi đổi seed — client sẽ nhận cây demo mới. */
const STORAGE_KEY = "dongtoc_demo_store_v2";

export type DemoStore = {
  seq: { tree: number; member: number; edge: number; bio: number; inv: number; mem: number; userBio: number };
  trees: GenealogyTree[];
  members: GenealogyMember[];
  relationships: GenealogyRelationship[];
  biographies: MemberBiography[];
  invitations: GenealogyInvitation[];
  memberships: GenealogyMembership[];
  userBios: BioItem[];
  profileSync: Record<string, MemberProfileSyncDetail>;
};

function addr(provinceId: number, communeId: number, street: string) {
  const province = DEMO_PROVINCES.find((p) => p.id === provinceId);
  const communes = DEMO_COMMUNES.find((c) => c.id === communeId);
  return {
    id: communeId,
    province_id: provinceId,
    communes_id: communeId,
    street,
    province: province
      ? { id: Number(province.id), code: String(province.code), name: String(province.name) }
      : null,
    communes: communes
      ? {
          id: Number(communes.id),
          code: String(communes.code),
          province_code: String(communes.province_code),
          name: String(communes.name),
        }
      : null,
  };
}

function nowIso() {
  return new Date().toISOString();
}

function createSeed(): DemoStore {
  const created = nowIso();
  const tree: GenealogyTree = {
    id: 1,
    code: "NGUYEN-BAC-01",
    name: "Họ Nguyễn — Chi Bắc",
    description:
      "Gia phả họ Nguyễn chi Bắc Bộ. Dữ liệu demo trên dongtoc.com — định danh và truy xuất nguồn gốc dòng tộc.",
    owner_user_id: 1,
    status: "ACTIVE",
    created_by: 1,
    created_at: created,
    updated_at: created,
    user_role: "OWNER",
  };

  /** 1 thủy tổ (root) + nhiều con/cháu — không có node cha thứ hai */
  const mk = (
    partial: Omit<GenealogyMember, "tree_id" | "status" | "created_by" | "updated_by" | "created_at" | "updated_at" | "metadata"> & {
      metadata?: GenealogyMember["metadata"];
    }
  ): GenealogyMember => ({
    tree_id: 1,
    status: "ACTIVE",
    created_by: 1,
    updated_by: 1,
    created_at: created,
    updated_at: created,
    metadata: partial.metadata ?? null,
    ...partial,
  });

  const members: GenealogyMember[] = [
    mk({
      id: 1,
      linked_user_id: null,
      fullname: "Nguyễn Văn Tổ",
      phone: null,
      avatar: null,
      date_of_birth: "1920-01-10",
      gender: GENDER.MALE,
      occupation: "Thủy tổ",
      life_status: LIFE_STATUS.DECEASED,
      date_of_death: "1998-05-20",
      hometown_address_id: 102,
      current_address_id: null,
      grave_address_id: 102,
      level: 0,
      hometown_address: addr(1, 102, "Thôn Đông"),
      grave_address: addr(1, 102, "Nghĩa trang thôn Đông"),
    }),
    // —— Các nhánh con trực hệ ——
    mk({
      id: 2,
      linked_user_id: null,
      fullname: "Nguyễn Văn Đức",
      phone: "0987654321",
      avatar: null,
      date_of_birth: "1950-04-18",
      gender: GENDER.MALE,
      occupation: "Thầy giáo",
      life_status: LIFE_STATUS.ALIVE,
      date_of_death: null,
      hometown_address_id: 102,
      current_address_id: 101,
      grave_address_id: null,
      level: 1,
      hometown_address: addr(1, 102, "Thôn Đông"),
      current_address: addr(1, 101, "88 Hoàng Hoa Thám"),
    }),
    mk({
      id: 3,
      linked_user_id: null,
      fullname: "Nguyễn Văn Thành",
      phone: "0981111222",
      avatar: null,
      date_of_birth: "1953-08-02",
      gender: GENDER.MALE,
      occupation: "Thương nhân",
      life_status: LIFE_STATUS.ALIVE,
      date_of_death: null,
      hometown_address_id: 102,
      current_address_id: 103,
      grave_address_id: null,
      level: 1,
      hometown_address: addr(1, 102, "Thôn Đông"),
      current_address: addr(1, 103, "15 Cầu Giấy"),
    }),
    mk({
      id: 4,
      linked_user_id: null,
      fullname: "Nguyễn Thị Lan",
      phone: "0976543210",
      avatar: null,
      date_of_birth: "1956-11-20",
      gender: GENDER.FEMALE,
      occupation: "Y tá",
      life_status: LIFE_STATUS.ALIVE,
      date_of_death: null,
      hometown_address_id: 102,
      current_address_id: 3101,
      grave_address_id: null,
      level: 1,
      hometown_address: addr(1, 102, "Thôn Đông"),
      current_address: addr(31, 3101, "Hải Phòng"),
    }),
    mk({
      id: 5,
      linked_user_id: 1,
      fullname: "Nguyễn Văn An",
      phone: "0901234567",
      avatar: null,
      date_of_birth: "1985-03-15",
      gender: GENDER.MALE,
      occupation: "Kỹ sư phần mềm",
      life_status: LIFE_STATUS.ALIVE,
      date_of_death: null,
      hometown_address_id: 102,
      current_address_id: 101,
      grave_address_id: null,
      level: 1,
      linked_user: { id: 1, email: "admin@dongtoc.com" },
      hometown_address: addr(1, 102, "Thôn Đông"),
      current_address: addr(1, 101, "12 Nguyễn Trãi"),
    }),
    mk({
      id: 6,
      linked_user_id: 2,
      fullname: "Nguyễn Thị Bình",
      phone: "0912345678",
      avatar: null,
      date_of_birth: "1988-07-22",
      gender: GENDER.FEMALE,
      occupation: "Giáo viên",
      life_status: LIFE_STATUS.ALIVE,
      date_of_death: null,
      hometown_address_id: 102,
      current_address_id: 7901,
      grave_address_id: null,
      level: 1,
      linked_user: { id: 2, email: "editor@dongtoc.com" },
      hometown_address: addr(1, 102, "Thôn Đông"),
      current_address: addr(79, 7901, "45 Lê Lợi"),
    }),
    mk({
      id: 7,
      linked_user_id: null,
      fullname: "Nguyễn Văn Phong",
      phone: "0933333444",
      avatar: null,
      date_of_birth: "1960-01-05",
      gender: GENDER.MALE,
      occupation: "Kỹ sư xây dựng",
      life_status: LIFE_STATUS.ALIVE,
      date_of_death: null,
      hometown_address_id: 102,
      current_address_id: 4801,
      grave_address_id: null,
      level: 1,
      hometown_address: addr(1, 102, "Thôn Đông"),
      current_address: addr(48, 4801, "Đà Nẵng"),
    }),
    mk({
      id: 8,
      linked_user_id: null,
      fullname: "Nguyễn Thị Mai",
      phone: "0944444555",
      avatar: null,
      date_of_birth: "1965-09-12",
      gender: GENDER.FEMALE,
      occupation: "Kế toán",
      life_status: LIFE_STATUS.ALIVE,
      date_of_death: null,
      hometown_address_id: 102,
      current_address_id: 9201,
      grave_address_id: null,
      level: 1,
      hometown_address: addr(1, 102, "Thôn Đông"),
      current_address: addr(92, 9201, "Cần Thơ"),
    }),
    // —— Cháu (nhánh dưới An & Đức) ——
    mk({
      id: 9,
      linked_user_id: null,
      fullname: "Nguyễn Minh Khoa",
      phone: null,
      avatar: null,
      date_of_birth: "2015-02-14",
      gender: GENDER.MALE,
      occupation: "Học sinh",
      life_status: LIFE_STATUS.ALIVE,
      date_of_death: null,
      hometown_address_id: 102,
      current_address_id: 101,
      grave_address_id: null,
      level: 2,
      hometown_address: addr(1, 102, "Thôn Đông"),
      current_address: addr(1, 101, "12 Nguyễn Trãi"),
    }),
    mk({
      id: 10,
      linked_user_id: null,
      fullname: "Nguyễn Gia Hân",
      phone: null,
      avatar: null,
      date_of_birth: "2018-06-30",
      gender: GENDER.FEMALE,
      occupation: "Học sinh",
      life_status: LIFE_STATUS.ALIVE,
      date_of_death: null,
      hometown_address_id: 102,
      current_address_id: 101,
      grave_address_id: null,
      level: 2,
      hometown_address: addr(1, 102, "Thôn Đông"),
      current_address: addr(1, 101, "12 Nguyễn Trãi"),
    }),
    mk({
      id: 11,
      linked_user_id: null,
      fullname: "Nguyễn Đức Huy",
      phone: null,
      avatar: null,
      date_of_birth: "1980-03-08",
      gender: GENDER.MALE,
      occupation: "Bác sĩ",
      life_status: LIFE_STATUS.ALIVE,
      date_of_death: null,
      hometown_address_id: 102,
      current_address_id: 101,
      grave_address_id: null,
      level: 2,
      hometown_address: addr(1, 102, "Thôn Đông"),
      current_address: addr(1, 101, "88 Hoàng Hoa Thám"),
    }),
    mk({
      id: 12,
      linked_user_id: null,
      fullname: "Nguyễn Đức Linh",
      phone: null,
      avatar: null,
      date_of_birth: "1983-12-01",
      gender: GENDER.FEMALE,
      occupation: "Dược sĩ",
      life_status: LIFE_STATUS.ALIVE,
      date_of_death: null,
      hometown_address_id: 102,
      current_address_id: 101,
      grave_address_id: null,
      level: 2,
      hometown_address: addr(1, 102, "Thôn Đông"),
      current_address: addr(1, 101, "88 Hoàng Hoa Thám"),
    }),
  ];

  const rel = (
    id: number,
    source: number,
    target: number,
    type: (typeof RELATIONSHIP_TYPE)[keyof typeof RELATIONSHIP_TYPE]
  ): GenealogyRelationship => ({
    id,
    tree_id: 1,
    source_member_id: source,
    target_member_id: target,
    type,
    status: "ACTIVE",
    metadata: null,
    created_by: 1,
    updated_by: 1,
    created_at: created,
    updated_at: created,
    source_member: { id: source, fullname: members.find((m) => m.id === source)!.fullname },
    target_member: { id: target, fullname: members.find((m) => m.id === target)!.fullname },
  });

  const relationships: GenealogyRelationship[] = [
    // Thủy tổ → 7 nhánh con
    rel(1, 1, 2, RELATIONSHIP_TYPE.FATHER_OF),
    rel(2, 1, 3, RELATIONSHIP_TYPE.FATHER_OF),
    rel(3, 1, 4, RELATIONSHIP_TYPE.FATHER_OF),
    rel(4, 1, 5, RELATIONSHIP_TYPE.FATHER_OF),
    rel(5, 1, 6, RELATIONSHIP_TYPE.FATHER_OF),
    rel(6, 1, 7, RELATIONSHIP_TYPE.FATHER_OF),
    rel(7, 1, 8, RELATIONSHIP_TYPE.FATHER_OF),
    // An → 2 cháu
    rel(8, 5, 9, RELATIONSHIP_TYPE.FATHER_OF),
    rel(9, 5, 10, RELATIONSHIP_TYPE.FATHER_OF),
    // Đức → 2 cháu
    rel(10, 2, 11, RELATIONSHIP_TYPE.FATHER_OF),
    rel(11, 2, 12, RELATIONSHIP_TYPE.FATHER_OF),
  ];

  const biographies: MemberBiography[] = [
    {
      id: 1,
      tree_id: 1,
      member_id: 1,
      time: "1945",
      title: "Tham gia kháng chiến",
      description: "Tham gia dân quân thôn Đông trong thời kỳ kháng chiến.",
      created_by: 1,
      updated_by: 1,
      created_at: created,
      updated_at: created,
    },
    {
      id: 2,
      tree_id: 1,
      member_id: 5,
      time: "2007",
      title: "Tốt nghiệp đại học",
      description: "Tốt nghiệp ngành Công nghệ thông tin tại Hà Nội.",
      created_by: 1,
      updated_by: 1,
      created_at: created,
      updated_at: created,
    },
    {
      id: 3,
      tree_id: 1,
      member_id: 5,
      time: "2012",
      title: "Lập gia đình",
      description: "Kết hôn và xây dựng tổ ấm tại Hà Nội.",
      created_by: 1,
      updated_by: 1,
      created_at: created,
      updated_at: created,
    },
  ];

  const memberships: GenealogyMembership[] = [
    {
      id: 1,
      tree_id: 1,
      user_id: 1,
      member_id: 5,
      role: GENEALOGY_ROLE.OWNER,
      status: "ACTIVE",
      joined_at: created,
      created_by: 1,
      updated_by: 1,
      created_at: created,
      updated_at: created,
      user: { id: 1, email: "admin@dongtoc.com", avatar: null },
      member: {
        id: 5,
        fullname: "Nguyễn Văn An",
        avatar: null,
        gender: GENDER.MALE,
        date_of_birth: "1985-03-15",
      },
      tree,
    },
    {
      id: 2,
      tree_id: 1,
      user_id: 2,
      member_id: 6,
      role: GENEALOGY_ROLE.EDITOR,
      status: "ACTIVE",
      joined_at: created,
      created_by: 1,
      updated_by: 1,
      created_at: created,
      updated_at: created,
      user: { id: 2, email: "editor@dongtoc.com", avatar: null },
      member: {
        id: 6,
        fullname: "Nguyễn Thị Bình",
        avatar: null,
        gender: GENDER.FEMALE,
        date_of_birth: "1988-07-22",
      },
      tree,
    },
    {
      id: 3,
      tree_id: 1,
      user_id: 3,
      member_id: null,
      role: GENEALOGY_ROLE.VIEWER,
      status: "ACTIVE",
      joined_at: created,
      created_by: 1,
      updated_by: 1,
      created_at: created,
      updated_at: created,
      user: { id: 3, email: "viewer@dongtoc.com", avatar: null },
      member: null,
      tree,
    },
  ];

  const invitations: GenealogyInvitation[] = [
    {
      id: 1,
      tree_id: 1,
      code: "DEMO-JOIN-2026",
      role: GENEALOGY_ROLE.CONTRIBUTOR,
      member_id: null,
      invited_email: "moi.them@dongtoc.com",
      invited_phone: null,
      max_uses: 5,
      used_count: 0,
      expired_at: new Date(Date.now() + 30 * 864e5).toISOString(),
      status: "ACTIVE",
      created_by: 1,
      updated_by: 1,
      created_at: created,
      updated_at: created,
      invite_url: "/dashboard/genealogy?join=DEMO-JOIN-2026",
      tree,
      creator: { id: 1, email: "admin@dongtoc.com" },
    },
  ];

  const userBios: BioItem[] = [
    {
      id: 1,
      user_id: 1,
      time: "2010",
      title: "Bắt đầu sự nghiệp IT",
      description: "Gia nhập đội ngũ phát triển phần mềm tại Hà Nội.",
      created_at: created,
      updated_at: created,
    },
  ];

  return {
    seq: { tree: 2, member: 13, edge: 12, bio: 4, inv: 2, mem: 4, userBio: 2 },
    trees: [tree],
    members,
    relationships,
    biographies,
    invitations,
    memberships,
    userBios,
    profileSync: {
      "5": {
        sync_mode: "MANUAL",
        allowed_fields: ["fullname", "phone", "avatar", "date_of_birth", "gender", "occupation"],
        sync_biography: true,
        last_synced_at: created,
      },
    },
  };
}

let memory: DemoStore | null = null;

function load(): DemoStore {
  if (memory) return memory;
  if (typeof window !== "undefined") {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        memory = JSON.parse(raw) as DemoStore;
        return memory;
      }
    } catch {
      /* ignore */
    }
  }
  memory = createSeed();
  return memory;
}

function save(store: DemoStore) {
  memory = store;
  if (typeof window !== "undefined") {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
    } catch {
      /* ignore */
    }
  }
}

export function getDemoStore(): DemoStore {
  return load();
}

export function mutateDemoStore(fn: (store: DemoStore) => void): DemoStore {
  const store = load();
  fn(store);
  save(store);
  return store;
}

export function resetDemoStore(): DemoStore {
  memory = createSeed();
  save(memory);
  return memory;
}

export function nextId(kind: keyof DemoStore["seq"]): number {
  const store = load();
  const id = store.seq[kind];
  store.seq[kind] = id + 1;
  save(store);
  return id;
}

export function demoDelay(ms = 180): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export function buildTreeDetail(treeId: number | string) {
  const store = getDemoStore();
  const tid = Number(treeId);
  const tree = store.trees.find((t) => t.id === tid);
  if (!tree) throw new Error("Không tìm thấy gia phả.");

  const nodes = store.members
    .filter((m) => m.tree_id === tid && m.status !== "DELETED")
    .map((m) => ({ ...m, level: m.level ?? 0 }));

  const edges = store.relationships
    .filter((r) => r.tree_id === tid && r.status === "ACTIVE")
    .map((r) => ({
      id: r.id,
      from: r.source_member_id,
      to: r.target_member_id,
      type: r.type,
      status: r.status,
    }));

  const levels: Record<string, GenealogyMember[]> = {};
  for (const n of nodes) {
    const key = String(n.level ?? 0);
    if (!levels[key]) levels[key] = [];
    levels[key].push(n);
  }

  const childIds = new Set(
    store.relationships
      .filter(
        (r) =>
          r.tree_id === tid &&
          (r.type === "FATHER_OF" || r.type === "MOTHER_OF") &&
          r.status === "ACTIVE"
      )
      .map((r) => r.target_member_id)
  );
  const roots = nodes.filter((n) => !childIds.has(n.id));

  return {
    tree: { ...tree, user_role: tree.user_role ?? "OWNER" },
    nodes,
    edges,
    levels,
    roots,
    statistical: {
      member_count: nodes.length,
      living_count: nodes.filter((n) => n.life_status === "ALIVE").length,
      deceased_count: nodes.filter((n) => n.life_status === "DECEASED").length,
    },
  };
}
