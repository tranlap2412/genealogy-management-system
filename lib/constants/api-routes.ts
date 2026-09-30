export const ApiRoutes = {
  auth: {
    me: { method: "GET", path: "/api/v1/user/profile/info" },
    login: { method: "POST", path: "/api/v1/user/auth/sign-in" },
    verifyLogin2FA: { method: "POST", path: "/api/v1/user/auth/verify-mfa" },
    setup2FA: { method: "POST", path: "/api/v1/user/mfa/create" },
    enable2FA: { method: "POST", path: "/api/v1/user/mfa/on" },
    disable2FA: { method: "POST", path: "/api/v1/user/mfa/off" },
    register: { method: "POST", path: "/api/v1/user/auth/sign-up" },
    forgot: { method: "POST", path: "/api/v1/user/auth/forgot-password" },
    verifyOtp: { method: "POST", path: "/api/v1/user/auth/verify-email" },
    resendEmail: { method: "POST", path: "/api/v1/user/auth/resend-email" },
    resetPassword: { method: "POST", path: "/api/v1/user/auth/confirm-forgot-password" },
  },
  user: {
    profileUpdate: { method: "PUT", path: "/api/v1/user/profile/update" },
    profileKyc: { method: "POST", path: "/api/v1/user/profile/kyc" },
    changePassword: { method: "PUT", path: "/api/v1/user/profile/change-password" },
    bio: {
      list: { method: "GET", path: "/api/v1/user/bio/list" },
      create: { method: "POST", path: "/api/v1/user/bio/create" },
      update: (id: number) => ({ method: "PUT", path: `/api/v1/user/bio/update/${id}` }),
      delete: (id: number) => ({ method: "DELETE", path: `/api/v1/user/bio/delete/${id}` }),
    },
  },
  /** Gia phả — Core Genealogy features. */
  genealogy: {
    tree: {
      create: { method: "POST", path: "/api/v1/user/genealogy/create" },
      list: { method: "GET", path: "/api/v1/user/genealogy/list" },
      update: (id: number | string) => ({ method: "PUT", path: `/api/v1/user/genealogy/update/${id}` }),
      delete: (id: number | string) => ({ method: "DELETE", path: `/api/v1/user/genealogy/delete/${id}` }),
      detail: (id: number | string) => ({ method: "GET", path: `/api/v1/user/genealogy/detail/${id}` }),
      blockchainSync: (treeId: string) => ({
        method: "POST",
        path: `/api/v1/genealogy/trees/${encodeURIComponent(treeId)}/blockchain/sync`
      }),
    },
    member: {
      list: { method: "GET", path: "/api/v1/user/genealogy/member/list" },
      create: { method: "POST", path: "/api/v1/user/genealogy/member/create" },
      update: (id: number | string) => ({ method: "PUT", path: `/api/v1/user/genealogy/member/update/${id}` }),
      delete: (id: number | string) => ({ method: "DELETE", path: `/api/v1/user/genealogy/member/delete/${id}` }),
      detail: (id: number | string) => ({ method: "GET", path: `/api/v1/user/genealogy/member/detail/${id}` }),
      profileSync: {
        detail: (memberId: number | string) => ({
          method: "GET",
          path: `/api/v1/user/genealogy/member/profile-sync/detail/${memberId}`
        }),
        update: (memberId: number | string) => ({
          method: "PUT",
          path: `/api/v1/user/genealogy/member/profile-sync/update/${memberId}`
        }),
        sync: (memberId: number | string) => ({
          method: "POST",
          path: `/api/v1/user/genealogy/member/profile-sync/sync/${memberId}`
        }),
      },
      biography: {
        list: { method: "GET", path: "/api/v1/user/genealogy/member/biography/list" },
        create: { method: "POST", path: "/api/v1/user/genealogy/member/biography/create" },
        update: (id: number | string) => ({ method: "PUT", path: `/api/v1/user/genealogy/member/biography/update/${id}` }),
        delete: (id: number | string) => ({ method: "DELETE", path: `/api/v1/user/genealogy/member/biography/delete/${id}` }),
      }
    },
    relationship: {
      list: { method: "GET", path: "/api/v1/user/genealogy/relationship/list" },
      create: { method: "POST", path: "/api/v1/user/genealogy/relationship/create" },
      update: (id: number | string) => ({ method: "PUT", path: `/api/v1/user/genealogy/relationship/update/${id}` }),
      delete: (id: number | string) => ({ method: "DELETE", path: `/api/v1/user/genealogy/relationship/delete/${id}` }),
    },
    invitation: {
      list: { method: "GET", path: "/api/v1/user/genealogy/invitation/list" },
      create: { method: "POST", path: "/api/v1/user/genealogy/invitation/create" },
      detail: { method: "GET", path: "/api/v1/user/genealogy/invitation/detail" },
      accept: { method: "POST", path: "/api/v1/user/genealogy/invitation/accept" },
      revoke: (id: number | string) => ({ method: "PUT", path: `/api/v1/user/genealogy/invitation/revoke/${id}` }),
    },
    membership: {
      list: { method: "GET", path: "/api/v1/user/genealogy/membership/list" },
      create: { method: "POST", path: "/api/v1/user/genealogy/membership/create" },
      update: (id: number | string) => ({ method: "PUT", path: `/api/v1/user/genealogy/membership/update/${id}` }),
      delete: (id: number | string) => ({ method: "DELETE", path: `/api/v1/user/genealogy/membership/delete/${id}` }),
    }
  },
  common: {
    singleUpload: { method: "POST", path: "/api/v1/common/file/single-upload" },
    masterLocal: { method: "GET", path: "/api/v1/common/master/local" },
    masterStatus: { method: "GET", path: "/api/v1/common/master/status" },
  },
} as const;
