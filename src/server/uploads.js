import path from "node:path";

/* Folder where admin uploads are stored — UPLOAD_DIR in .env (default: <project>/uploads) */
export function uploadRoot() {
  const dir = process.env.UPLOAD_DIR || "uploads";
  return path.isAbsolute(dir) ? dir : path.join(/*turbopackIgnore: true*/ process.cwd(), dir);
}

export const MIME = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".avif": "image/avif",
  ".gif": "image/gif",
  ".mp4": "video/mp4",
  ".webm": "video/webm",
  ".mov": "video/quicktime",
  ".pdf": "application/pdf",
};

export const IMAGE_EXT = [".jpg", ".jpeg", ".png", ".webp", ".avif", ".gif"];
export const VIDEO_EXT = [".mp4", ".webm", ".mov"];
export const MAX_IMAGE_MB = 15;
export const MAX_VIDEO_MB = 200;
