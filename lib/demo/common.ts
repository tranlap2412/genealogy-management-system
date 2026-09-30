import { demoMasterLocal, demoMasterStatus } from "@/lib/demo/master-local";
import { demoDelay } from "@/lib/demo/store";
import type { MasterLocalItem, MasterStatusData } from "@/lib/types/common";

export async function demoSingleUpload(file: File): Promise<string> {
  await demoDelay(300);
  const safe = file.name.replace(/[^\w.\-]+/g, "_") || "upload.png";
  return `demo-${Date.now()}-${safe}`;
}

export async function demoMasterLocalFn(params: {
  type: string;
  parent_id?: number | string;
  keyword?: string;
}): Promise<MasterLocalItem[]> {
  await demoDelay(100);
  return demoMasterLocal(params);
}

export async function demoMasterStatusFn(): Promise<MasterStatusData> {
  await demoDelay(80);
  return demoMasterStatus();
}
