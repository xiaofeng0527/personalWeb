import { revalidatePath, revalidateTag } from "next/cache";
import { prisma } from "@/lib/db";
import {
  ok,
  err,
  requireAdmin,
  readJson,
  writeAudit,
  slugify,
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

type Ctx = { params: { id: string } };

/** GET /api/v1/admin/works/[id] — 单条详情 */
export async function GET(_req: Request, { params }: Ctx) {
  const guard = await requireAdmin();
  if (guard.response) return guard.response;

  try {
    const row = await prisma.work.findFirst({
      where: { id: params.id, deletedAt: null },
    });
    if (!row) return err(40401, "项目不存在", 404);
    return ok(toWorkDTO(row));
  } catch (e) {
    console.error("[admin/works/:id][GET]", e);
    return err(50001, "服务器内部错误", 500);
  }
}

/**
 * PUT /api/v1/admin/works/[id] — 局部更新。
 * 只更新请求体中出现的字段, 因此同一个接口既服务完整表单保存,
 * 也服务列表页的「可见开关 / 排序」快捷改动。
 */
export async function PUT(req: Request, { params }: Ctx) {
  const guard = await requireAdmin();
  if (guard.response) return guard.response;

  const parsed = await readJson(req);
  if (!parsed.ok) return parsed.response;
  const body = parsed.body as Record<string, unknown>;

  try {
    const before = await prisma.work.findFirst({
      where: { id: params.id, deletedAt: null },
    });
    if (!before) return err(40401, "项目不存在", 404);

    const data: Record<string, unknown> = {};
    const has = (k: string) => Object.prototype.hasOwnProperty.call(body, k);

    if (has("title")) {
      const v = str(body.title);
      if (!v) return err(40001, "字段 title 不能为空", 400);
      data.title = v;
    }
    if (has("description")) {
      const v = str(body.description);
      if (!v) return err(40001, "字段 description 不能为空", 400);
      data.description = v;
    }
    if (has("role")) {
      const v = str(body.role);
      if (!v) return err(40001, "字段 role 不能为空", 400);
      data.role = v;
    }
    if (has("slug")) {
      const next =
        optStr(body.slug) ?? slugify(str(body.title) || before.title);
      const slug = next || before.slug;
      if (slug !== before.slug) {
        const dup = await prisma.work.findUnique({ where: { slug } });
        if (dup) return err(40002, `slug "${slug}" 已被占用`, 400);
        data.slug = slug;
      }
    }
    if (has("status")) data.status = enumOf(body.status, STATUS, before.status as typeof STATUS[number]);
    if (has("type")) data.type = enumOf(body.type, TYPE, before.type as typeof TYPE[number]);
    if (has("tech")) data.tech = toJson(strArray(body.tech));
    if (has("cover")) data.cover = optStr(body.cover);
    if (has("url")) data.url = optStr(body.url);
    if (has("repo")) data.repo = optStr(body.repo);
    if (has("sortOrder")) data.sortOrder = num(body.sortOrder, before.sortOrder);
    if (has("visible")) data.visible = bool(body.visible, before.visible);
    if (has("case") || has("caseJson")) {
      data.caseJson = toJson(body.case ?? body.caseJson);
    }
    if (has("gallery")) data.galleryJson = toJson(strArray(body.gallery));
    if (has("galleryInterval")) data.galleryInterval = num(body.galleryInterval, before.galleryInterval);

    if (Object.keys(data).length === 0) {
      return err(40001, "没有需要更新的字段", 400);
    }

    const updated = await prisma.work.update({
      where: { id: params.id },
      data,
    });

    await writeAudit({
      adminId: guard.session!.user!.id as string,
      action: "update",
      target: `Work:${params.id}`,
      before,
      after: updated,
    });

    revalidatePath("/");
    revalidatePath(`/works/${before.slug}`);
    revalidateTag("works");
    return ok(toWorkDTO(updated), "保存成功");
  } catch (e) {
    console.error("[admin/works/:id][PUT]", e);
    return err(50001, "服务器内部错误", 500);
  }
}

/** DELETE /api/v1/admin/works/[id] — 软删除(设计 §5.1: 保留数据可恢复) */
export async function DELETE(_req: Request, { params }: Ctx) {
  const guard = await requireAdmin();
  if (guard.response) return guard.response;

  try {
    const before = await prisma.work.findFirst({
      where: { id: params.id, deletedAt: null },
    });
    if (!before) return err(40401, "项目不存在", 404);

    await prisma.work.update({
      where: { id: params.id },
      data: { deletedAt: new Date() },
    });

    await writeAudit({
      adminId: guard.session!.user!.id as string,
      action: "delete",
      target: `Work:${params.id}`,
      before,
    });

    revalidatePath("/");
    revalidatePath(`/works/${before.slug}`);
    revalidateTag("works");
    return ok(null, "已删除");
  } catch (e) {
    console.error("[admin/works/:id][DELETE]", e);
    return err(50001, "服务器内部错误", 500);
  }
}
