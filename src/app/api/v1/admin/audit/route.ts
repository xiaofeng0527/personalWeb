import { NextRequest } from "next/server";
import { requireAdmin } from "@/lib/api";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

/**
 * GET /api/v1/admin/audit
 * 只读审计日志列表。支持筛选:
 *   ?action=create|update|delete   按操作类型过滤
 *   ?take=50  最多返回条数(上限 200)
 *   ?skip=0   偏移
 * 返回 { code:0, data:{ items, total } }
 */
export async function GET(req: NextRequest) {
  const auth = await requireAdmin();
  if (auth.response) return auth.response;

  const { searchParams } = new URL(req.url);
  const action = searchParams.get("action") || undefined;
  const take = Math.min(Number(searchParams.get("take")) || 50, 200);
  const skip = Math.max(Number(searchParams.get("skip")) || 0, 0);

  const where = action ? { action } : {};
  const [items, total] = await Promise.all([
    prisma.auditLog.findMany({
      where,
      orderBy: { createdAt: "desc" },
      take,
      skip,
    }),
    prisma.auditLog.count({ where }),
  ]);

  return Response.json({ code: 0, data: { items, total } });
}
