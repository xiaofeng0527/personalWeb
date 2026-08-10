import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { ok, err, requireAdmin, readJson, writeAudit } from "@/lib/api";
import { str, optStr, bool, clampNum } from "@/lib/payload";

export const dynamic = "force-dynamic";

type Ctx = { params: { id: string } };

/** GET /api/v1/admin/reviews/[id] — 单条详情 */
export async function GET(_req: Request, { params }: Ctx) {
  const guard = await requireAdmin();
  if (guard.response) return guard.response;

  try {
    const row = await prisma.review.findFirst({
      where: { id: params.id, deletedAt: null },
    });
    if (!row) return err(40401, "评价不存在", 404);
    return ok(row);
  } catch (e) {
    console.error("[admin/reviews/:id][GET]", e);
    return err(50001, "服务器内部错误", 500);
  }
}

/**
 * PUT /api/v1/admin/reviews/[id] — 局部更新。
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
    const before = await prisma.review.findFirst({
      where: { id: params.id, deletedAt: null },
    });
    if (!before) return err(40401, "评价不存在", 404);

    const data: Record<string, unknown> = {};
    const has = (k: string) => Object.prototype.hasOwnProperty.call(body, k);

    if (has("author")) {
      const v = str(body.author);
      if (!v) return err(40001, "字段 author 不能为空", 400);
      data.author = v;
    }
    if (has("role")) data.role = str(body.role);
    if (has("company")) data.company = optStr(body.company);
    if (has("stars")) data.stars = clampNum(body.stars, 1, 5, before.stars);
    if (has("content")) {
      const v = str(body.content);
      if (!v) return err(40001, "字段 content 不能为空", 400);
      data.content = v;
    }
    if (has("avatar")) data.avatar = optStr(body.avatar);
    if (has("visible")) data.visible = bool(body.visible, before.visible);

    if (Object.keys(data).length === 0) {
      return err(40001, "没有需要更新的字段", 400);
    }

    const updated = await prisma.review.update({
      where: { id: params.id },
      data,
    });

    await writeAudit({
      adminId: guard.session!.user!.id as string,
      action: "update",
      target: `Review:${params.id}`,
      before,
      after: updated,
    });

    revalidatePath("/");
    return ok(updated, "保存成功");
  } catch (e) {
    console.error("[admin/reviews/:id][PUT]", e);
    return err(50001, "服务器内部错误", 500);
  }
}

/** DELETE /api/v1/admin/reviews/[id] — 软删除(设计 §5.5: 保留数据可恢复) */
export async function DELETE(_req: Request, { params }: Ctx) {
  const guard = await requireAdmin();
  if (guard.response) return guard.response;

  try {
    const before = await prisma.review.findFirst({
      where: { id: params.id, deletedAt: null },
    });
    if (!before) return err(40401, "评价不存在", 404);

    await prisma.review.update({
      where: { id: params.id },
      data: { deletedAt: new Date() },
    });

    await writeAudit({
      adminId: guard.session!.user!.id as string,
      action: "delete",
      target: `Review:${params.id}`,
      before,
    });

    revalidatePath("/");
    return ok(null, "已删除");
  } catch (e) {
    console.error("[admin/reviews/:id][DELETE]", e);
    return err(50001, "服务器内部错误", 500);
  }
}
