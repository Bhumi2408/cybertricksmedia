import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import path from "node:path";
import { Readable } from "node:stream";
import { MIME, uploadRoot } from "@/server/uploads";

export const dynamic = "force-dynamic";

/* Serves files uploaded from the admin panel: /uploads/2026-12/photo-ab12cd34.webp */
export async function GET(request, { params }) {
  const { path: parts } = await params;
  const root = path.resolve(uploadRoot());
  const file = path.resolve(root, ...parts);
  if (!file.startsWith(root + path.sep)) return new Response("Not found", { status: 404 });

  const type = MIME[path.extname(file).toLowerCase()];
  if (!type) return new Response("Not found", { status: 404 });

  let info;
  try {
    info = await stat(file);
    if (!info.isFile()) throw new Error();
  } catch {
    return new Response("Not found", { status: 404 });
  }

  const headers = {
    "Content-Type": type,
    "Accept-Ranges": "bytes",
    "Cache-Control": "public, max-age=31536000, immutable",
    "X-Content-Type-Options": "nosniff",
  };

  // Byte ranges — needed for video seeking (Safari/iPhone require it)
  const range = request.headers.get("range");
  const m = range && /^bytes=(\d*)-(\d*)$/.exec(range);
  if (m && (m[1] || m[2])) {
    let start = m[1] ? Number(m[1]) : info.size - Number(m[2]);
    let end = m[1] && m[2] ? Number(m[2]) : info.size - 1;
    start = Math.max(0, start);
    end = Math.min(end, info.size - 1);
    if (start > end) {
      return new Response(null, { status: 416, headers: { "Content-Range": `bytes */${info.size}` } });
    }
    return new Response(Readable.toWeb(createReadStream(file, { start, end })), {
      status: 206,
      headers: { ...headers, "Content-Length": String(end - start + 1), "Content-Range": `bytes ${start}-${end}/${info.size}` },
    });
  }

  return new Response(Readable.toWeb(createReadStream(file)), {
    headers: { ...headers, "Content-Length": String(info.size) },
  });
}
