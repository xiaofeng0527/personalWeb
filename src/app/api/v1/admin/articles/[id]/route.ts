import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { ok, err, requireAdmin, readJson, writeAudit } from "@/lib/api";
import { str, optStr, bool, enumOf } from "@/lib/payload";
import { ARTICLE_KINDS, ARTICLE_CATEGORIES } from "@/lib/format";

export const dynamic = "force-dynamic";

type Ctx = { params: { id: string } };

/** 解析发布时间: 合法日期串或 Date; 非法返回 null。 */
function parseDate(v: unknown): Date | null {
  if (v instanceof Date) return isNaN(v.getTime()) ? null : v;
  if (typeof v === "string" && v.trim() !== "") {
    const d = new Date(v);
    return isNaN(d.getTime()) ? null : d;
  }
  return null;
}

/** GET /api/v1/admin/articles/[id] — 单条详情 */
export async function GET(_req: Request, { params }: Ctx) {
  const guard = await requireAdmin();
  if (guard.response) return guard.response;

  try {
    const row = await prisma.article.findFirst({
      where: { id: params.id, deletedAt: null },
    });
    if (!row) return err(40401, "动态不存在", 404);
    return ok(row);
  } catch (e) {
    console.error("[admin/articles/:id][GET]", e);
    return err(50001, "服务器内部错误", 500);
  }
}

/**
 * PUT /api/v1/admin/articles/[id] — 局部更新。
 * 只更新请求体中出现的字段, 同一接口既服务完整表单保存,
 * 也服务列表页的「可见开关」快捷改动。
 */
export async function PUT(req: Request, { params }: Ctx) {
  const guard = await requireAdmin();
  if (guard.response) return guard.response;

  const parsed = await readJson(req);
  if (!parsed.ok) return parsed.response;
  const body = parsed.body as Record<string, unknown>;

  try {
    const before = await prisma.article.findFirst({
      where: { id: params.id, deletedAt: null },
    });
    if (!before) return err(40401, "动态不存在", 404);

    const data: Record<string, unknown> = {};
    const has = (k: string) => Object.prototype.hasOwnProperty.call(body, k);

    if (has("title")) {
      const v = str(body.title);
      if (!v) return err(40001, "字段 title 不能为空", 400);
      data.title = v;
    }
    if (has("summary")) {
      const v = str(body.summary);
      if (!v) return err(40001, "字段 summary 不能为空", 400);
      data.summary = v;
    }
    if (has("source")) data.source = str(body.source);
    if (has("sourceUrl")) data.sourceUrl = optStr(body.sourceUrl);
    if (has("content")) data.content = str(body.content);
    if (has("kind")) data.kind = enumOf(body.kind, ARTICLE_KINDS, before.kind as typeof ARTICLE_KINDS[number]);
    if (has("category")) data.category = enumOf(body.category, ARTICLE_CATEGORIES, before.category as typeof ARTICLE_CATEGORIES[number]);
    if (has("publishedAt")) {
      const d = parseDate(body.publishedAt);
      if (!d) return err(40001, "字段 publishedAt 不是合法日期", 400);
      data.publishedAt = d;
    }
    if (has("visible")) data.visible = bool(body.visible, before.visible);

    if (Object.keys(data).length === 0) {
      return err(40001, "没有需要更新的字段", 400);
    }

    const updated = await prisma.article.update({
      where: { id: params.id },
      data,
    });

    await writeAudit({
      adminId: guard.session!.user!.id as string,
      action: "update",
      target: `Article:${params.id}`,
      before,
      after: updated,
    });

    revalidatePath("/");
    return ok(updated, "保存成功");
  } catch (e) {
    console.error("[admin/articles/:id][PUT]", e);
    return err(50001, "服务器内部错误", 500);
  }
}

/** DELETE /api/v1/admin/articles/[id] — 软删除(设计 §5.4: 保留数据可恢复) */
export async function DELETE(_req: Request, { params }: Ctx) {
  const guard = await requireAdmin();
  if (guard.response) return guard.response;

  try {
    const before = await prisma.article.findFirst({
      where: { id: params.id, deletedAt: null },
    });
    if (!before) return err(40401, "动态不存在", 404);

    await prisma.article.update({
      where: { id: params.id },
      data: { deletedAt: new Date() },
    });

    await writeAudit({
      adminId: guard.session!.user!.id as string,
      action: "delete",
      target: `Article:${params.id}`,
      before,
    });

    revalidatePath("/");
    return ok(null, "已删除");
  } catch (e) {
    console.error("[admin/articles/:id][DELETE]", e);
    return err(50001, "服务器内部错误", 500);
  }
}
