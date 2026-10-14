/**
 * Tạo public/og-1200x630.png (đúng 1200×630) từ public/hero-book.png — crop cover, căn giữa.
 * Chạy: yarn og:image
 */
import sharp from "sharp";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, "..");
const src = join(root, "public/hero-book.png");
const out = join(root, "public/og-1200x630.jpeg");

await sharp(src)
  .resize(1200, 630, { fit: "cover", position: "centre" })
  .jpeg({ quality: 80 })
  .toFile(out);

console.log("Đã tạo", out, "(1200×630)");
