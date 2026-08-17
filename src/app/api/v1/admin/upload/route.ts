import { promises as fs } from "fs";
import path from "path";
import { randomUUID } from "crypto";
import { ok, err, requireAdmin } from "@/lib/api";

export const dynamic = "force-dynamic";

const MAX_SIZE = 5 * 1024 * 1024; // 5MB
const ALLOWED = ["image/png", "image/jpeg", "image/webp", "image/gif", "image/svg+xml"];
const EXT: Record<string, string> = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/webp": "webp",
  "image/gif": "gif",
  "image/svg+xml": "svg",
};

/**
 * POST /api/v1/admin/upload — 作品图集文件上传。
 * 接收 multipart/form-data 的 file 字段, 落盘到 public/uploads, 返回可访问 URL。
 *
 * 注: 当前落本地 public/uploads, 开发/自托管可用; 部署到 Vercel 等无状态平台时
 * 临时文件系统不持久, 需把本路由改为写入对象存储(如 Vercel Blob / Cloudinary),
 * 仅替换写入与返回 URL 两处即可, 调用方无需改动。
 */
export async function POST(req: Request) {
  const guard = await requireAdmin();
  if (guard.response) return guard.response;

  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return err(40001, "请求格式应为 multipart/form-data", 400);
  }

  const file = form.get("file");
  if (!(file instanceof File)) return err(40002, "缺少文件字段 file", 400);
  if (!ALLOWED.includes(file.type)) {
    return err(40003, "仅支持 png / jpeg / webp / gif / svg", 400);
  }
  if (file.size > MAX_SIZE) return err(40004, "图片不能超过 5MB", 400);

  const ext = EXT[file.type] || "bin";
  const name = `${randomUUID()}.${ext}`;
  const dir = path.join(process.cwd(), "public", "uploads");
  await fs.mkdir(dir, { recursive: true });

  const buf = Buffer.from(await file.arrayBuffer());
  await fs.writeFile(path.join(dir, name), buf);

  return ok({ url: `/uploads/${name}` }, "上传成功");
}
