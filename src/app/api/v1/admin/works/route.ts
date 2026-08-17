import { revalidatePath, revalidateTag } from "next/cache";
import { prisma } from "@/lib/db";
import {
  ok,
  err,
  requireAdmin,
  readJson,
  writeAudit,
  slugify,
  requireFields,
} from "@/lib/api";
import {
  str,
  optStr,
  num,
  bool,
  strArray,
  enumOf,
  toJson,
} from "@/lib/payload";
import { toWorkDTO } from "@/lib/serialize";

export const dynamic = "force-dynamic";

const STATUS = ["live", "development", "concept"] as const;
const TYPE = ["website", "app", "design", "other"] as const;

/** GET /api/v1/admin/works — 列表(含隐藏项, 不含软删) */
export async function GET() {
  const guard = await requireAdmin();
  if (guard.response) return guard.response;

  try {
    const rows = await prisma.work.findMany({
      where: { deletedAt: null },
      orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
    });
    return ok(rows.map(toWorkDTO));
  } catch (e) {
    console.error("[admin/works][GET]", e);
    return err(50001, "服务器内部错误", 500);
  }
}

/** POST /api/v1/admin/works — 新建项目 */
export async function POST(req: Request) {
  const guard = await requireAdmin();
  if (guard.response) return guard.response;

  const parsed = await readJson(req);
  if (!parsed.ok) return parsed.response;
  const body = parsed.body as Record<string, unknown>;

  const missing = requireFields(body, ["title", "description", "role"]);
  if (missing) return err(40001, missing, 400);

  const title = str(body.title);
  // slug: 用户填了就用, 否则由标题生成; 中文标题生成为空时用时间戳兜底
  const base = optStr(body.slug) ?? slugify(title);
  const slug = base || `work-${Date.now()}`;

  try {
    const dup = await prisma.work.findUnique({ where: { slug } });
    if (dup) return err(40002, `slug "${slug}" 已被占用`, 400);

    const created = await prisma.work.create({
      data: {
        title,
        slug,
        description: str(body.description),
        role: str(body.role),
        status: enumOf(body.status, STATUS, "live"),
        type: enumOf(body.type, TYPE, "website"),
        tech: toJson(strArray(body.tech)),
        cover: optStr(body.cover),
        url: optStr(body.url),
        repo: optStr(body.repo),
        sortOrder: num(body.sortOrder, 0),
        visible: bool(body.visible, true),
        caseJson: toJson(body.case ?? body.caseJson),
        galleryJson: toJson(strArray(body.gallery)),
        galleryInterval: num(body.galleryInterval, 4),
      },
    });

    await writeAudit({
      adminId: guard.session!.user!.id as string,
      action: "create",
      target: `Work:${created.id}`,
      after: created,
    });

    revalidatePath("/");
    revalidatePath(`/works/${slug}`);
    revalidateTag("works");
    return ok(toWorkDTO(created), "创建成功");
  } catch (e) {
    console.error("[admin/works][POST]", e);
    return err(50001, "服务器内部错误", 500);
  }
}
