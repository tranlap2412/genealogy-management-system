/**
 * Master data constants for the Genealogy Registry system.
 * Based on the /api/v1/common/master/status endpoint response.
 */

export const USER_STATUS = {
  VERIFY: "VERIFY",
  ACTIVE: "ACTIVE",
  LOCKED: "LOCKED",
} as const;

export const KYC_STATUS = {
  WAITING: "WAITING",
  APPROVE: "APPROVE",
  REJECT: "REJECT",
  SUCCESS: "SUCCESS",
} as const;

export const GENEALOGY_TREE_STATUS = {
  ACTIVE: "ACTIVE",
  ARCHIVED: "ARCHIVED",
  DELETED: "DELETED",
} as const;

export const GENEALOGY_MEMBER_STATUS = {
  ACTIVE: "ACTIVE",
  ARCHIVED: "ARCHIVED",
  DELETED: "DELETED",
} as const;

export const GENEALOGY_RELATIONSHIP_STATUS = {
  ACTIVE: "ACTIVE",
  ARCHIVED: "ARCHIVED",
  DELETED: "DELETED",
} as const;

export const GENEALOGY_MEMBERSHIP_STATUS = {
  ACTIVE: "ACTIVE",
  INACTIVE: "INACTIVE",
  REMOVED: "REMOVED",
} as const;

export const GENEALOGY_INVITATION_STATUS = {
  ACTIVE: "ACTIVE",
  USED: "USED",
  EXPIRED: "EXPIRED",
  REVOKED: "REVOKED",
} as const;

export const GENEALOGY_ROLE = {
  OWNER: "OWNER",
  ADMIN: "ADMIN",
  EDITOR: "EDITOR",
  CONTRIBUTOR: "CONTRIBUTOR",
  VIEWER: "VIEWER",
  MEMBER: "MEMBER",
} as const;

export const RELATIONSHIP_TYPE = {
  FATHER_OF: "FATHER_OF",
  MOTHER_OF: "MOTHER_OF",
  CHILD_OF: "CHILD_OF",
  SPOUSE_OF: "SPOUSE_OF",
  ADOPTIVE_FATHER_OF: "ADOPTIVE_FATHER_OF",
  ADOPTIVE_MOTHER_OF: "ADOPTIVE_MOTHER_OF",
  ADOPTED_CHILD_OF: "ADOPTED_CHILD_OF",
  STEP_FATHER_OF: "STEP_FATHER_OF",
  STEP_MOTHER_OF: "STEP_MOTHER_OF",
  STEP_CHILD_OF: "STEP_CHILD_OF",
  GUARDIAN_OF: "GUARDIAN_OF",
} as const;

export const GENDER = {
  MALE: "male",
  FEMALE: "female",
  OTHER: "other",
} as const;

export const ADDRESS_TYPE = {
  HOMETOWN: "hometown_address",
  CURRENT: "current_address",
  GRAVE: "grave_address",
} as const;

export const LIFE_STATUS = {
  ALIVE: "ALIVE",
  DECEASED: "DECEASED",
  UNKNOWN: "UNKNOWN",
} as const;

export type UserStatus = keyof typeof USER_STATUS;
export type KycStatus = keyof typeof KYC_STATUS;
export type GenealogyTreeStatus = keyof typeof GENEALOGY_TREE_STATUS;
export type GenealogyMemberStatus = keyof typeof GENEALOGY_MEMBER_STATUS;
export type GenealogyRelationshipStatus = keyof typeof GENEALOGY_RELATIONSHIP_STATUS;
export type GenealogyMembershipStatus = keyof typeof GENEALOGY_MEMBERSHIP_STATUS;
export type GenealogyInvitationStatus = keyof typeof GENEALOGY_INVITATION_STATUS;
export type GenealogyRole = keyof typeof GENEALOGY_ROLE;
export type RelationshipType = keyof typeof RELATIONSHIP_TYPE;
export type Gender = typeof GENDER[keyof typeof GENDER];
export type AddressType = typeof ADDRESS_TYPE[keyof typeof ADDRESS_TYPE];
export type LifeStatus = keyof typeof LIFE_STATUS;
