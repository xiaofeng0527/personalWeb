import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { ok, err, requireAdmin, readJson, writeAudit, requireFields } from "@/lib/api";
import { str, num, clampNum, enumOf } from "@/lib/payload";
import { SKILL_CATEGORIES } from "@/lib/format";

export const dynamic = "force-dynamic";

/** GET /api/v1/admin/skills — 全量列表(不含软删), 按分类+排序 */
export async function GET() {
  const guard = await requireAdmin();
  if (guard.response) return guard.response;

  try {
    const rows = await prisma.skill.findMany({
      where: { deletedAt: null },
      orderBy: [{ category: "asc" }, { sortOrder: "asc" }, { name: "asc" }],
    });
    return ok(rows);
  } catch (e) {
    console.error("[admin/skills][GET]", e);
    return err(50001, "服务器内部错误", 500);
  }
}

/** POST /api/v1/admin/skills — 新增技能 */
export async function POST(req: Request) {
  const guard = await requireAdmin();
  if (guard.response) return guard.response;

  const parsed = await readJson(req);
  if (!parsed.ok) return parsed.response;
  const body = parsed.body as Record<string, unknown>;

  const missing = requireFields(body, ["name"]);
  if (missing) return err(40001, missing, 400);

  const name = str(body.name);
  const category = enumOf(body.category, SKILL_CATEGORIES, "frontend");

  try {
    // 同分类下重名无意义(前台技术栈墙会渲染出两个一样的标签), 直接拦截
    const dup = await prisma.skill.findFirst({
      where: { name, category, deletedAt: null },
    });
    if (dup) return err(40002, `「${name}」已存在于该分类下`, 400);

    // 未指定排序时追加到同分类末尾
    let sortOrder: number;
    if (Object.prototype.hasOwnProperty.call(body, "sortOrder")) {
      sortOrder = num(body.sortOrder, 0);
    } else {
      const last = await prisma.skill.findFirst({
        where: { category, deletedAt: null },
        orderBy: { sortOrder: "desc" },
      });
      sortOrder = last ? last.sortOrder + 1 : 0;
    }

    const created = await prisma.skill.create({
      data: {
        name,
        category,
        level: clampNum(body.level, 1, 5, 3),
        sortOrder,
      },
    });

    await writeAudit({
      adminId: guard.session!.user!.id as string,
      action: "create",
      target: `Skill:${created.id}`,
      after: created,
    });

    revalidatePath("/");
    return ok(created, "已添加");
  } catch (e) {
    console.error("[admin/skills][POST]", e);
    return err(50001, "服务器内部错误", 500);
  }
}
