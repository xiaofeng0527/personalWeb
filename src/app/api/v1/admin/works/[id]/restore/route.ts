import { revalidatePath, revalidateTag } from "next/cache";
import { prisma } from "@/lib/db";
import { ok, err, requireAdmin, writeAudit } from "@/lib/api";

export const dynamic = "force-dynamic";

type Ctx = { params: { id: string } };

/**
 * POST /api/v1/admin/works/[id]/restore — 从回收站恢复(取消软删除)。
 * 仅对已被软删(deletedAt 非空)的作品生效; 若恢复时其 slug 已被其它
 * 正常作品占用, 自动追加短后缀避免 @unique 冲突。
 */
export async function POST(_req: Request, { params }: Ctx) {
  const guard = await requireAdmin();
  if (guard.response) return guard.response;

  try {
    const row = await prisma.work.findFirst({
      where: { id: params.id, deletedAt: { not: null } },
    });
    if (!row) return err(40401, "项目不存在或未被删除", 404);

    let slug = row.slug;
    const clash = await prisma.work.findFirst({
      where: { slug: row.slug, deletedAt: null, id: { not: row.id } },
    });
    if (clash) slug = `${row.slug}-${row.id.slice(-4)}`;

    const restored = await prisma.work.update({
      where: { id: params.id },
      data: { deletedAt: null, slug },
    });

    await writeAudit({
      adminId: guard.session!.user!.id as string,
      action: "restore",
      target: `Work:${params.id}`,
      after: restored,
    });

    revalidatePath("/");
    revalidatePath(`/works/${row.slug}`);
    revalidatePath(`/works/${slug}`);
    revalidateTag("works");
    return ok(null, "已恢复");
  } catch (e) {
    console.error("[admin/works/:id/restore][POST]", e);
    return err(50001, "服务器内部错误", 500);
  }
}
