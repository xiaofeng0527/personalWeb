import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { ok, err, requireAdmin, readJson, writeAudit } from "@/lib/api";
import { str, num, clampNum, enumOf } from "@/lib/payload";
import { SKILL_CATEGORIES, type SkillCategory } from "@/lib/format";

export const dynamic = "force-dynamic";

type Ctx = { params: { id: string } };

/**
 * PUT /api/v1/admin/skills/[id] — 局部更新。
 * 只处理请求体中出现的字段, 同一接口兼顾整行保存与星级快捷点击。
 */
export async function PUT(req: Request, { params }: Ctx) {
  const guard = await requireAdmin();
  if (guard.response) return guard.response;

  const parsed = await readJson(req);
  if (!parsed.ok) return parsed.response;
  const body = parsed.body as Record<string, unknown>;

  try {
    const before = await prisma.skill.findFirst({
      where: { id: params.id, deletedAt: null },
    });
    if (!before) return err(40401, "技能不存在", 404);

    const data: Record<string, unknown> = {};
    const has = (k: string) => Object.prototype.hasOwnProperty.call(body, k);

    const nextName = has("name") ? str(body.name) : before.name;
    const nextCategory = has("category")
      ? enumOf(body.category, SKILL_CATEGORIES, before.category as SkillCategory)
      : before.category;

    if (has("name")) {
      if (!nextName) return err(40001, "字段 name 不能为空", 400);
      data.name = nextName;
    }
    if (has("category")) data.category = nextCategory;

    // 名称或分类变动时才需要查重(避免仅改星级也走一次查询)
    if (nextName !== before.name || nextCategory !== before.category) {
      const dup = await prisma.skill.findFirst({
        where: {
          name: nextName,
          category: nextCategory,
          deletedAt: null,
          id: { not: params.id },
        },
      });
      if (dup) return err(40002, `「${nextName}」已存在于该分类下`, 400);
    }

    if (has("level")) data.level = clampNum(body.level, 1, 5, before.level);
    if (has("sortOrder")) data.sortOrder = num(body.sortOrder, before.sortOrder);

    if (Object.keys(data).length === 0) {
      return err(40001, "没有需要更新的字段", 400);
    }

    const updated = await prisma.skill.update({
      where: { id: params.id },
      data,
    });

    await writeAudit({
      adminId: guard.session!.user!.id as string,
      action: "update",
      target: `Skill:${params.id}`,
      before,
      after: updated,
    });

    revalidatePath("/");
    return ok(updated, "保存成功");
  } catch (e) {
    console.error("[admin/skills/:id][PUT]", e);
    return err(50001, "服务器内部错误", 500);
  }
}

/** DELETE /api/v1/admin/skills/[id] — 软删除(设计 §5.2) */
export async function DELETE(_req: Request, { params }: Ctx) {
  const guard = await requireAdmin();
  if (guard.response) return guard.response;

  try {
    const before = await prisma.skill.findFirst({
      where: { id: params.id, deletedAt: null },
    });
    if (!before) return err(40401, "技能不存在", 404);

    await prisma.skill.update({
      where: { id: params.id },
      data: { deletedAt: new Date() },
    });

    await writeAudit({
      adminId: guard.session!.user!.id as string,
      action: "delete",
      target: `Skill:${params.id}`,
      before,
    });

    revalidatePath("/");
    return ok(null, "已删除");
  } catch (e) {
    console.error("[admin/skills/:id][DELETE]", e);
    return err(50001, "服务器内部错误", 500);
  }
}
