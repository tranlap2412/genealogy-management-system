import { ApiUserAddress } from "@/lib/types/auth";
import {
  Gender, GenealogyInvitationStatus,
  GenealogyMembershipStatus, GenealogyMemberStatus,
  GenealogyRelationshipStatus, GenealogyRole, GenealogyTreeStatus, LifeStatus, RelationshipType
} from "@/lib/types/master";

export interface PaginationParams {
  page?: number;
  limit?: number;
  keyword?: string;
  status?: string;
}

/** GENEALOGY TREE */
export interface GenealogyTree {
  id: number;
  code: string;
  name: string;
  description: string;
  owner_user_id: number;
  status: GenealogyTreeStatus;
  created_by: number;
  created_at?: string;
  updated_at?: string;
  user_role?: GenealogyRole;
  statistical?: Record<string, unknown>;
}

/** Row from list API: either a tree, or a membership wrapper with nested `tree`. */
export type GenealogyTreeListItem = GenealogyTree | {
  id: number | string;
  tree?: GenealogyTree;
  role?: string;
  user_role?: string;
};

export interface CreateTreePayload {
  name: string;
  description: string;
}

export interface UpdateTreePayload extends Partial<CreateTreePayload> {
  status?: GenealogyTreeStatus;
}

/** GENEALOGY MEMBER */
export interface GenealogyMember {
  id: number;
  tree_id: number;
  linked_user_id: number | null;
  fullname: string;
  phone: string | null;
  avatar: string | null;
  date_of_birth: string | null;
  gender: Gender;
  occupation: string | null;
  life_status: LifeStatus;
  date_of_death: string | null;
  hometown_address_id: number | null;
  current_address_id: number | null;
  grave_address_id: number | null;
  metadata: Record<string, unknown> | null;
  level?: number;
  status: GenealogyMemberStatus;
  created_by: number;
  updated_by: number;
  created_at: string;
  updated_at: string;
  linked_user?: {
    id: number;
    email: string;
  } | null;
  hometown_address?: ApiUserAddress | null;
  current_address?: ApiUserAddress | null;
  grave_address?: ApiUserAddress | null;
}

export interface MemberDetail {
  member: GenealogyMember & { biographies: MemberBiography[] };
  relationships: GenealogyRelationship[];
  parents: GenealogyMember[];
  spouses: GenealogyMember[];
  children: GenealogyMember[];
}

export interface CreateMemberPayload {
  tree_id: number;
  linked_user_id?: number | null;
  fullname: string;
  phone?: string | null;
  avatar?: string | null;
  date_of_birth?: string | null;
  gender: Gender;
  occupation?: string | null;
  life_status?: LifeStatus;
  date_of_death?: string | null;
  metadata?: Record<string, unknown> | null;
  hometown_address?: AddressPayload | null;
  current_address?: AddressPayload | null;
  grave_address?: AddressPayload | null;
}

export interface AddressPayload {
  province_id: number | null;
  communes_id: number | null;
  street: string | null;
  latitude?: string | null;
  longitude?: string | null;
}

export interface UpdateMemberPayload extends Partial<Omit<CreateMemberPayload, 'tree_id'>> {
  status?: GenealogyMemberStatus;
}

/** GENEALOGY RELATIONSHIP */
export interface GenealogyRelationship {
  id: number;
  tree_id: number;
  source_member_id: number;
  target_member_id: number;
  type: RelationshipType;
  status: GenealogyRelationshipStatus;
  metadata: Record<string, unknown> | null;
  created_by: number;
  updated_by: number;
  created_at: string;
  updated_at: string;
  source_member?: {
    id: number;
    fullname: string;
  };
  target_member?: {
    id: number;
    fullname: string;
  };
}

export interface CreateRelationshipPayload {
  tree_id: number;
  source_member_id: number;
  target_member_id: number;
  type: RelationshipType;
  metadata?: Record<string, unknown> | null;
}

export interface UpdateRelationshipPayload {
  type?: RelationshipType;
  metadata?: Record<string, unknown> | null;
  status?: GenealogyRelationshipStatus;
}

/** MEMBER BIOGRAPHY */
export interface MemberBiography {
  id: number;
  tree_id: number;
  member_id: number;
  time: string;
  title: string;
  description: string;
  created_by: number;
  updated_by: number;
  created_at: string;
  updated_at: string;
}

export interface CreateMemberBiographyPayload {
  member_id: number;
  time: string;
  title: string;
  description: string;
}

export type UpdateMemberBiographyPayload = Partial<CreateMemberBiographyPayload>;

/** INVITATION */
export interface GenealogyInvitation {
  id: number;
  tree_id: number;
  code: string;
  role: GenealogyRole;
  member_id: number | null;
  invited_email: string | null;
  invited_phone: string | null;
  max_uses: number;
  used_count: number;
  expired_at: string;
  status: GenealogyInvitationStatus;
  created_by: number;
  updated_by: number;
  created_at: string;
  updated_at: string;
  invite_url?: string;
  tree?: GenealogyTree;
  member?: {
    id: number;
    fullname: string;
    avatar: string | null;
  } | null;
  creator?: {
    id: number;
    email: string;
  };
}

export interface CreateInvitationPayload {
  tree_id: number;
  role: GenealogyRole;
  member_id?: number | null;
  invited_email?: string | null;
  invited_phone?: string | null;
  max_uses?: number;
  expired_at: string;
}

/** MEMBERSHIP */
export interface GenealogyMembership {
  id: number;
  tree_id: number;
  user_id: number;
  member_id: number | null;
  role: GenealogyRole;
  status: GenealogyMembershipStatus;
  joined_at: string;
  created_by: number;
  updated_by: number;
  created_at: string;
  updated_at: string;
  user?: {
    id: number;
    email: string;
    avatar?: string | null;
  };
  member?: {
    id: number;
    fullname: string;
    avatar: string | null;
    gender: Gender;
    date_of_birth: string | null;
  } | null;
  tree?: GenealogyTree;
}

export interface CreateMembershipPayload {
  tree_id: number;
  target_user_id: number;
  member_id?: number | null;
  role: GenealogyRole;
}

export interface UpdateMembershipPayload {
  member_id?: number | null;
  role: GenealogyRole;
}

/** TREE DETAIL VIEW (for visualization) */
export interface GenealogyTreeDetail {
  tree: GenealogyTree;
  nodes: (GenealogyMember & { level: number })[];
  edges: {
    id: number;
    from: number;
    to: number;
    type: RelationshipType;
    status: GenealogyRelationshipStatus;
  }[];
  levels: Record<string, GenealogyMember[]>;
  roots: GenealogyMember[];
  statistical?: Record<string, unknown>;
}

export interface TreeBlockchainSyncResult {
  chainVersion: number;
  chainContentHash: string;
  txHash: string;
  lastSyncedAt: string;
}

export type MemberProfileSyncMode = "OFF" | "MANUAL" | "AUTO";

export type MemberProfileSyncField =
  | "fullname"
  | "phone"
  | "avatar"
  | "date_of_birth"
  | "gender"
  | "occupation"
  | "hometown_address"
  | "current_address";

export interface MemberProfileSyncDetail {
  sync_mode: MemberProfileSyncMode;
  allowed_fields: MemberProfileSyncField[];
  sync_biography: boolean;
  last_synced_at: string | null;
}

export interface UpdateMemberProfileSyncPayload {
  sync_mode: MemberProfileSyncMode;
  allowed_fields: MemberProfileSyncField[];
  sync_biography: boolean;
}

export interface RunMemberProfileSyncPayload {
  fields?: MemberProfileSyncField[];
  sync_biography?: boolean;
}
