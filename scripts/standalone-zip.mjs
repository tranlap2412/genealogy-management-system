#!/usr/bin/env node
/**
 * Sau `next build` (standalone): copy static/public vào bundle, tăng ver theo ngày, nén zip.
 * Tên file: standalone_web_dongtoc_ver{N}_{DDMM}.zip — N reset về 1 mỗi ngày (theo máy local).
 */
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, "..");
const statePath = path.join(__dirname, ".standalone-build-count.json");

function todayYmd() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function todayDdmm() {
  const d = new Date();
  const DD = String(d.getDate()).padStart(2, "0");
  const MM = String(d.getMonth() + 1).padStart(2, "0");
  return `${DD}${MM}`;
}

function nextVer() {
  let day = "";
  let count = 0;
  try {
    const raw = fs.readFileSync(statePath, "utf8");
    const j = JSON.parse(raw);
    if (typeof j.day === "string" && typeof j.count === "number") {
      day = j.day;
      count = j.count;
    }
  } catch {
    /* first run */
  }
  const ymd = todayYmd();
  if (day !== ymd) {
    count = 1;
    day = ymd;
  } else {
    count += 1;
  }
  fs.mkdirSync(path.dirname(statePath), { recursive: true });
  fs.writeFileSync(statePath, JSON.stringify({ day, count }, null, 2), "utf8");
  return count;
}

function copyIfExists(from, to) {
  if (!fs.existsSync(from)) return;
  fs.mkdirSync(path.dirname(to), { recursive: true });
  fs.cpSync(from, to, { recursive: true });
}

const standaloneRoot = path.join(root, ".next", "standalone");
if (!fs.existsSync(path.join(standaloneRoot, "server.js"))) {
  console.error("Không thấy .next/standalone (đã chạy `next build` với output standalone chưa?)");
  process.exit(1);
}

const staticSrc = path.join(root, ".next", "static");
const staticDest = path.join(standaloneRoot, ".next", "static");
copyIfExists(staticSrc, staticDest);

const publicSrc = path.join(root, "public");
const publicDest = path.join(standaloneRoot, "public");
copyIfExists(publicSrc, publicDest);

const ver = nextVer();
const ddmm = todayDdmm();
const baseName = `standalone_web_dongtoc_ver${ver}_${ddmm}`;
const distDir = path.join(root, "dist");
const stageDir = path.join(distDir, "_stage", baseName);
const zipPath = path.join(distDir, `${baseName}.zip`);

fs.mkdirSync(path.dirname(stageDir), { recursive: true });
if (fs.existsSync(stageDir)) fs.rmSync(stageDir, { recursive: true });
fs.cpSync(standaloneRoot, stageDir, { recursive: true });

fs.mkdirSync(distDir, { recursive: true });
if (fs.existsSync(zipPath)) fs.rmSync(zipPath);

execFileSync("zip", ["-r", zipPath, baseName], {
  cwd: path.join(distDir, "_stage"),
  stdio: "inherit",
});

fs.rmSync(path.join(distDir, "_stage"), { recursive: true });

console.log(`Đã tạo: ${zipPath}`);
