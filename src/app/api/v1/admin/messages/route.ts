import { ok, err, requireAdmin } from "@/lib/api";
import { str, bool } from "@/lib/payload";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

/**
 * GET /api/v1/admin/messages — 联系消息列表(不含软删)。
 * 支持 ?read=true|false 按已读状态筛选; 默认返回全部, 按创建时间降序。
 */
export async function GET(req: Request) {
  const guard = await requireAdmin();
  if (guard.response) return guard.response;

  try {
    const url = new URL(req.url);
    const readParam = str(url.searchParams.get("read"));
    const where: { deletedAt: null; read?: boolean } = { deletedAt: null };
    if (readParam === "true" || readParam === "false") {
      where.read = readParam === "true";
    }

    const rows = await prisma.contactMessage.findMany({
      where,
      orderBy: { createdAt: "desc" },
    });
    return ok(rows);
  } catch (e) {
    console.error("[admin/messages][GET]", e);
    return err(50001, "服务器内部错误", 500);
  }
}
