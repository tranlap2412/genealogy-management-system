import { getStoredUser } from "@/lib/auth/session";
import { demoDelay, getDemoStore, mutateDemoStore, nextId } from "@/lib/demo/store";
import type {
  BioActionResponse,
  BioListResponse,
  CreateBioPayload,
  UpdateBioPayload,
} from "@/lib/types/bio";

function uid(): number {
  const id = Number(getStoredUser()?.id);
  return Number.isFinite(id) ? id : 1;
}

export async function demoBioList(): Promise<BioListResponse> {
  await demoDelay();
  const userId = uid();
  const rows = getDemoStore().userBios.filter((b) => b.user_id === userId);
  return { count: rows.length, rows };
}

export async function demoBioCreate(payload: CreateBioPayload): Promise<BioActionResponse> {
  await demoDelay();
  const now = new Date().toISOString();
  const row = {
    id: nextId("userBio"),
    user_id: uid(),
    time: payload.time,
    title: payload.title,
    description: payload.description,
    created_at: now,
    updated_at: now,
  };
  mutateDemoStore((s) => {
    s.userBios.push(row);
  });
  return { message: "Đã tạo tiểu sử (demo).", data: row };
}

export async function demoBioUpdate(
  id: number,
  payload: UpdateBioPayload
): Promise<BioActionResponse> {
  await demoDelay();
  let data = getDemoStore().userBios.find((b) => b.id === id);
  if (!data) throw new Error("Không tìm thấy tiểu sử.");
  mutateDemoStore((s) => {
    const b = s.userBios.find((x) => x.id === id);
    if (!b) return;
    Object.assign(b, payload, { updated_at: new Date().toISOString() });
    data = { ...b };
  });
  return { message: "Đã cập nhật tiểu sử (demo).", data: data! };
}

export async function demoBioDelete(id: number): Promise<{ message: string }> {
  await demoDelay();
  mutateDemoStore((s) => {
    s.userBios = s.userBios.filter((b) => b.id !== id);
  });
  return { message: "Đã xóa tiểu sử (demo)." };
}
