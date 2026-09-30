export type GenealogyRolePill = {
  label: string;
  className: string;
};

export function getGenealogyRoleLabel(role?: string): string {
  switch (role) {
    case "OWNER":
      return "Chủ sở hữu";
    case "ADMIN":
      return "Quản trị viên";
    case "EDITOR":
      return "Người chỉnh sửa";
    case "MEMBER":
      return "Thành viên";
    case "VIEWER":
    case "CONTRIBUTOR":
    default:
      return "Người xem";
  }
}

export function getGenealogyRolePill(role?: string): GenealogyRolePill {
  const label = getGenealogyRoleLabel(role);
  switch (role) {
    case "OWNER":
      return { label, className: "bg-accent/10 text-accent border-accent/20" };
    case "ADMIN":
      return { label, className: "bg-stone-800 text-white border-stone-900" };
    case "EDITOR":
      return { label, className: "bg-blue-100 text-blue-700 border-blue-200" };
    default:
      return { label, className: "bg-stone-100 text-stone-500 border-stone-200" };
  }
}

export function getGenealogyRolePillCompact(role?: string): GenealogyRolePill {
  const label = getGenealogyRoleLabel(role);
  switch (role) {
    case "OWNER":
      return { label, className: "bg-accent/10 text-accent" };
    case "ADMIN":
      return { label, className: "bg-stone-800 text-white" };
    case "EDITOR":
      return { label, className: "bg-blue-100 text-blue-800" };
    default:
      return { label, className: "bg-stone-100 text-stone-600" };
  }
}
