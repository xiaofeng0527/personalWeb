import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { ok, err, requireAdmin, readJson, writeAudit, requireFields } from "@/lib/api";
import { str, optStr, bool, enumOf } from "@/lib/payload";
import { ARTICLE_KINDS, ARTICLE_CATEGORIES } from "@/lib/format";

export const dynamic = "force-dynamic";

/** 解析发布时间: 合法日期串或 Date; 非法返回 null。 */
function parseDate(v: unknown): Date | null {
  if (v instanceof Date) return isNaN(v.getTime()) ? null : v;
  if (typeof v === "string" && v.trim() !== "") {
    const d = new Date(v);
    return isNaN(d.getTime()) ? null : d;
  }
  return null;
}

/** GET /api/v1/admin/articles — 列表(含隐藏项, 不含软删), 按发布时间降序 */
export async function GET() {
  const guard = await requireAdmin();
  if (guard.response) return guard.response;

  try {
    const rows = await prisma.article.findMany({
      where: { deletedAt: null },
      orderBy: { publishedAt: "desc" },
    });
    return ok(rows);
  } catch (e) {
    console.error("[admin/articles][GET]", e);
    return err(50001, "服务器内部错误", 500);
  }
}

/** POST /api/v1/admin/articles — 新建动态 */
export async function POST(req: Request) {
  const guard = await requireAdmin();
  if (guard.response) return guard.response;

  const parsed = await readJson(req);
  if (!parsed.ok) return parsed.response;
  const body = parsed.body as Record<string, unknown>;

  const missing = requireFields(body, ["title", "summary"]);
  if (missing) return err(40001, missing, 400);

  const title = str(body.title);
  const summary = str(body.summary);

  try {
    const created = await prisma.article.create({
      data: {
        title,
        source: str(body.source) || "个人",
        sourceUrl: optStr(body.sourceUrl),
        summary,
        content: str(body.content),
        kind: enumOf(body.kind, ARTICLE_KINDS, "original"),
        category: enumOf(body.category, ARTICLE_CATEGORIES, "tech"),
        publishedAt: parseDate(body.publishedAt) ?? new Date(),
        visible: bool(body.visible, true),
      },
    });

    await writeAudit({
      adminId: guard.session!.user!.id as string,
      action: "create",
      target: `Article:${created.id}`,
      after: created,
    });

    revalidatePath("/");
    return ok(created, "创建成功");
  } catch (e) {
    console.error("[admin/articles][POST]", e);
    return err(50001, "服务器内部错误", 500);
  }
}
