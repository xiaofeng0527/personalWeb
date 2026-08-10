import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { ok, err, requireAdmin, readJson, writeAudit, requireFields } from "@/lib/api";
import { str, optStr, bool, clampNum } from "@/lib/payload";

export const dynamic = "force-dynamic";

/** GET /api/v1/admin/reviews — 列表(含隐藏项, 不含软删), 按创建时间降序 */
export async function GET() {
  const guard = await requireAdmin();
  if (guard.response) return guard.response;

  try {
    const rows = await prisma.review.findMany({
      where: { deletedAt: null },
      orderBy: { createdAt: "desc" },
    });
    return ok(rows);
  } catch (e) {
    console.error("[admin/reviews][GET]", e);
    return err(50001, "服务器内部错误", 500);
  }
}

/** POST /api/v1/admin/reviews — 新建评价(管理员代填/补录) */
export async function POST(req: Request) {
  const guard = await requireAdmin();
  if (guard.response) return guard.response;

  const parsed = await readJson(req);
  if (!parsed.ok) return parsed.response;
  const body = parsed.body as Record<string, unknown>;

  const missing = requireFields(body, ["author", "content"]);
  if (missing) return err(40001, missing, 400);

  try {
    const created = await prisma.review.create({
      data: {
        author: str(body.author),
        role: str(body.role) || "推荐人",
        company: optStr(body.company),
        stars: clampNum(body.stars, 1, 5, 5),
        content: str(body.content),
        avatar: optStr(body.avatar),
        visible: bool(body.visible, true),
      },
    });

    await writeAudit({
      adminId: guard.session!.user!.id as string,
      action: "create",
      target: `Review:${created.id}`,
      after: created,
    });

    revalidatePath("/");
    return ok(created, "创建成功");
  } catch (e) {
    console.error("[admin/reviews][POST]", e);
    return err(50001, "服务器内部错误", 500);
  }
}
