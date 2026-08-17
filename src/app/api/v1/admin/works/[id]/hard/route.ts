import { revalidatePath, revalidateTag } from "next/cache";
import { prisma } from "@/lib/db";
import { ok, err, requireAdmin, writeAudit } from "@/lib/api";

export const dynamic = "force-dynamic";

type Ctx = { params: { id: string } };

/**
 * DELETE /api/v1/admin/works/[id]/hard — 物理删除(彻底清除, 释放 slug)。
 * 仅允许对已软删(deletedAt 非空)的作品执行, 作为回收站的"彻底删除"动作;
 * 正常作品必须先软删后才能物理删除, 避免误删前台数据。
 */
export async function DELETE(_req: Request, { params }: Ctx) {
  const guard = await requireAdmin();
  if (guard.response) return guard.response;

  try {
    const row = await prisma.work.findFirst({
      where: { id: params.id, deletedAt: { not: null } },
    });
    if (!row) return err(40401, "项目不存在或未被删除", 404);

    const before = row;
    await prisma.work.delete({ where: { id: params.id } });

    await writeAudit({
      adminId: guard.session!.user!.id as string,
      action: "hard-delete",
      target: `Work:${params.id}`,
      before,
    });

    revalidatePath("/");
    revalidatePath(`/works/${row.slug}`);
    revalidateTag("works");
    return ok(null, "已彻底删除");
  } catch (e) {
    console.error("[admin/works/:id/hard][DELETE]", e);
    return err(50001, "服务器内部错误", 500);
  }
}
