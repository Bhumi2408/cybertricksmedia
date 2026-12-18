import crypto from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import { adminRoute, json } from "@/server/api";
import { IMAGE_EXT, MAX_IMAGE_MB, MAX_VIDEO_MB, VIDEO_EXT, uploadRoot } from "@/server/uploads";

export const dynamic = "force-dynamic";

const cleanName = (name) =>
  path
    .basename(name, path.extname(name))
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40) || "file";

/* POST multipart/form-data { file } → { url } */
export const POST = adminRoute(async (request) => {
  const form = await request.formData();
  const file = form.get("file");
  if (!file || typeof file === "string") return json({ error: "No file received" }, 400);

  const ext = path.extname(file.name || "").toLowerCase();
  const isImage = IMAGE_EXT.includes(ext);
  const isVideo = VIDEO_EXT.includes(ext);
  if (!isImage && !isVideo) {
    return json({ error: `Only images (${IMAGE_EXT.join(", ")}) and videos (${VIDEO_EXT.join(", ")}) can be uploaded` }, 400);
  }
  const maxMb = isImage ? MAX_IMAGE_MB : MAX_VIDEO_MB;
  if (file.size > maxMb * 1024 * 1024) return json({ error: `File is too big (max ${maxMb} MB)` }, 400);

  const now = new Date();
  const folder = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
  const dir = path.join(uploadRoot(), folder);
  await mkdir(dir, { recursive: true });

  let buffer = Buffer.from(await file.arrayBuffer());
  let outExt = ext;

  // Photos are converted to WebP (smaller, faster) — GIFs stay as they are
  if (isImage && ext !== ".gif") {
    try {
      buffer = await sharp(buffer).rotate().resize({ width: 2400, height: 2400, fit: "inside", withoutEnlargement: true }).webp({ quality: 82 }).toBuffer();
      outExt = ".webp";
    } catch {
      return json({ error: "This image file could not be read" }, 400);
    }
  }

  const name = `${cleanName(file.name)}-${crypto.randomBytes(4).toString("hex")}${outExt}`;
  await writeFile(path.join(dir, name), buffer);
  return json({ ok: true, url: `/uploads/${folder}/${name}`, type: isVideo ? "video" : "image" });
});
