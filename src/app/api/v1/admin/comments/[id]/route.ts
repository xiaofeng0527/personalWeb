import { revalidatePath } from "next/cache";
import { ok, err, requireAdmin, readJson, writeAudit } from "@/lib/api";
import { enumOf } from "@/lib/payload";
import { COMMENT_STATUSES } from "@/lib/format";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

type Ctx = { params: { id: string } };

/**
 * PUT /api/v1/admin/comments/[id] — 局部更新(审核)。
 * 仅 status 字段可改: pending → approved / spam。
 * 同一接口既服务「通过」「标记垃圾」快捷动作, 也预留完整表单保存。
 */
export async function PUT(req: Request, { params }: Ctx) {
  const guard = await requireAdmin();
  if (guard.response) return guard.response;

  const parsed = await readJson(req);
  if (!parsed.ok) return parsed.response;
  const body = parsed.body as Record<string, unknown>;

  try {
    const before = await prisma.comment.findFirst({
      where: { id: params.id, deletedAt: null },
    });
    if (!before) return err(40401, "评论不存在", 404);

    const data: Record<string, unknown> = {};
    const has = (k: string) => Object.prototype.hasOwnProperty.call(body, k);

    if (has("status")) {
      const v = enumOf(body.status, COMMENT_STATUSES, before.status as (typeof COMMENT_STATUSES)[number]);
      if (!COMMENT_STATUSES.includes(v as (typeof COMMENT_STATUSES)[number])) {
        return err(40001, "非法评论状态", 400);
      }
      data.status = v;
    }

    if (Object.keys(data).length === 0) {
      return err(40001, "没有需要更新的字段", 400);
    }

    const updated = await prisma.comment.update({
      where: { id: params.id },
      data,
    });

    await writeAudit({
      adminId: guard.session!.user!.id as string,
      action: "update",
      target: `Comment:${params.id}`,
      before,
      after: updated,
    });

    revalidatePath("/");
    return ok(updated, "审核已更新");
  } catch (e) {
    console.error("[admin/comments/:id][PUT]", e);
    return err(50001, "服务器内部错误", 500);
  }
}

/** DELETE /api/v1/admin/comments/[id] — 软删除(设计 §5.6: 保留数据可恢复) */
export async function DELETE(_req: Request, { params }: Ctx) {
  const guard = await requireAdmin();
  if (guard.response) return guard.response;

  try {
    const before = await prisma.comment.findFirst({
      where: { id: params.id, deletedAt: null },
    });
    if (!before) return err(40401, "评论不存在", 404);

    await prisma.comment.update({
      where: { id: params.id },
      data: { deletedAt: new Date() },
    });

    await writeAudit({
      adminId: guard.session!.user!.id as string,
      action: "delete",
      target: `Comment:${params.id}`,
      before,
    });

    revalidatePath("/");
    return ok(null, "已删除");
  } catch (e) {
    console.error("[admin/comments/:id][DELETE]", e);
    return err(50001, "服务器内部错误", 500);
  }
}
