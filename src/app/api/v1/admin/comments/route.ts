import { ok, err, requireAdmin } from "@/lib/api";
import { str } from "@/lib/payload";
import { COMMENT_STATUSES } from "@/lib/format";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

/**
 * GET /api/v1/admin/comments — 评论列表(不含软删)。
 * 支持 ?status=pending|approved|spam 按状态筛选; 默认返回全部。
 * 关联动态标题一并查出, 供后台展示「关联动态」。
 */
export async function GET(req: Request) {
  const guard = await requireAdmin();
  if (guard.response) return guard.response;

  try {
    const url = new URL(req.url);
    const statusParam = str(url.searchParams.get("status"));
    const where: { deletedAt: null; status?: string } = { deletedAt: null };
    if (COMMENT_STATUSES.includes(statusParam as (typeof COMMENT_STATUSES)[number])) {
      where.status = statusParam;
    }

    const rows = await prisma.comment.findMany({
      where,
      orderBy: { createdAt: "desc" },
      include: { article: { select: { title: true } } },
    });
    return ok(rows);
  } catch (e) {
    console.error("[admin/comments][GET]", e);
    return err(50001, "服务器内部错误", 500);
  }
}
