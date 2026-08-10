import { revalidatePath } from "next/cache";
import { ok, err, requireAdmin, readJson, writeAudit } from "@/lib/api";
import { bool } from "@/lib/payload";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

type Ctx = { params: { id: string } };

/**
 * PUT /api/v1/admin/messages/[id] — 局部更新(标记已读/未读)。
 * 仅 read 字段可改: 管理员查看后标记已读。
 */
export async function PUT(req: Request, { params }: Ctx) {
  const guard = await requireAdmin();
  if (guard.response) return guard.response;

  const parsed = await readJson(req);
  if (!parsed.ok) return parsed.response;
  const body = parsed.body as Record<string, unknown>;

  try {
    const before = await prisma.contactMessage.findFirst({
      where: { id: params.id, deletedAt: null },
    });
    if (!before) return err(40401, "消息不存在", 404);

    const data: Record<string, unknown> = {};
    const has = (k: string) => Object.prototype.hasOwnProperty.call(body, k);

    if (has("read")) data.read = bool(body.read, before.read);

    if (Object.keys(data).length === 0) {
      return err(40001, "没有需要更新的字段", 400);
    }

    const updated = await prisma.contactMessage.update({
      where: { id: params.id },
      data,
    });

    await writeAudit({
      adminId: guard.session!.user!.id as string,
      action: "update",
      target: `ContactMessage:${params.id}`,
      before,
      after: updated,
    });

    revalidatePath("/");
    return ok(updated, "已更新");
  } catch (e) {
    console.error("[admin/messages/:id][PUT]", e);
    return err(50001, "服务器内部错误", 500);
  }
}

/** DELETE /api/v1/admin/messages/[id] — 软删除 */
export async function DELETE(_req: Request, { params }: Ctx) {
  const guard = await requireAdmin();
  if (guard.response) return guard.response;

  try {
    const before = await prisma.contactMessage.findFirst({
      where: { id: params.id, deletedAt: null },
    });
    if (!before) return err(40401, "消息不存在", 404);

    await prisma.contactMessage.update({
      where: { id: params.id },
      data: { deletedAt: new Date() },
    });

    await writeAudit({
      adminId: guard.session!.user!.id as string,
      action: "delete",
      target: `ContactMessage:${params.id}`,
      before,
    });

    revalidatePath("/");
    return ok(null, "已删除");
  } catch (e) {
    console.error("[admin/messages/:id][DELETE]", e);
    return err(50001, "服务器内部错误", 500);
  }
}
