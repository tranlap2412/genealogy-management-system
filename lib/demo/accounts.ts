import type { User } from "@/lib/auth/session";

export type DemoAccount = {
  email: string;
  password: string;
  label: string;
  roleHint: string;
  user: User;
};

/** Tài khoản demo — mật khẩu chung: Demo@123 */
export const DEMO_PASSWORD = "Demo@123";

export const DEMO_ACCOUNTS: DemoAccount[] = [
  {
    email: "admin@dongtoc.com",
    password: DEMO_PASSWORD,
    label: "Chủ gia phả (Owner)",
    roleHint: "Toàn quyền quản lý cây Họ Nguyễn",
    user: {
      id: "1",
      fullname: "Nguyễn Văn An",
      name: "Nguyễn Văn An",
      email: "admin@dongtoc.com",
      avatar: null,
      phone: "0901234567",
      date_of_birth: "1985-03-15",
      gender: "male",
      occupation: "Kỹ sư phần mềm",
      mfa: false,
      kyc: true,
      kyc_record: { status: "APPROVE" },
      status: "ACTIVE",
      province_id: 1,
      communes_id: 101,
      street: "12 Nguyễn Trãi",
      address: {
        province_id: 1,
        communes_id: 101,
        street: "12 Nguyễn Trãi",
        province: { id: 1, code: "01", name: "Hà Nội" },
        communes: { id: 101, code: "00001", province_code: "01", name: "Phường Ba Đình" },
      },
      current_address: {
        province_id: 1,
        communes_id: 101,
        street: "12 Nguyễn Trãi",
        province: { id: 1, code: "01", name: "Hà Nội" },
        communes: { id: 101, code: "00001", province_code: "01", name: "Phường Ba Đình" },
      },
      hometown_address: {
        province_id: 1,
        communes_id: 102,
        street: "Thôn Đông",
        province: { id: 1, code: "01", name: "Hà Nội" },
        communes: { id: 102, code: "00002", province_code: "01", name: "Xã Đông Anh" },
      },
    },
  },
  {
    email: "editor@dongtoc.com",
    password: DEMO_PASSWORD,
    label: "Biên tập (Editor)",
    roleHint: "Thêm/sửa thành viên, không xóa cây",
    user: {
      id: "2",
      fullname: "Nguyễn Thị Bình",
      name: "Nguyễn Thị Bình",
      email: "editor@dongtoc.com",
      avatar: null,
      phone: "0912345678",
      date_of_birth: "1990-07-22",
      gender: "female",
      occupation: "Giáo viên",
      mfa: false,
      kyc: true,
      kyc_record: { status: "APPROVE" },
      status: "ACTIVE",
      province_id: 79,
      communes_id: 7901,
      street: "45 Lê Lợi",
      address: {
        province_id: 79,
        communes_id: 7901,
        street: "45 Lê Lợi",
        province: { id: 79, code: "79", name: "TP. Hồ Chí Minh" },
        communes: { id: 7901, code: "76001", province_code: "79", name: "Phường Bến Nghé" },
      },
    },
  },
  {
    email: "viewer@dongtoc.com",
    password: DEMO_PASSWORD,
    label: "Người xem (Viewer)",
    roleHint: "Chỉ xem gia phả",
    user: {
      id: "3",
      fullname: "Trần Minh Châu",
      name: "Trần Minh Châu",
      email: "viewer@dongtoc.com",
      avatar: null,
      phone: "0923456789",
      date_of_birth: "1995-11-08",
      gender: "female",
      occupation: "Sinh viên",
      mfa: false,
      kyc: false,
      kyc_record: null,
      status: "ACTIVE",
    },
  },
];

export function findDemoAccount(email: string, password: string): DemoAccount | null {
  const e = email.trim().toLowerCase();
  return (
    DEMO_ACCOUNTS.find((a) => a.email.toLowerCase() === e && a.password === password) ?? null
  );
}

export function findDemoUserById(id: string | number): User | null {
  const sid = String(id);
  return DEMO_ACCOUNTS.find((a) => a.user.id === sid)?.user ?? null;
}

export function findDemoUserByEmail(email: string): User | null {
  const e = email.trim().toLowerCase();
  return DEMO_ACCOUNTS.find((a) => a.email.toLowerCase() === e)?.user ?? null;
}
