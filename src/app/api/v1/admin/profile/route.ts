import { revalidatePath, revalidateTag } from "next/cache";
import { prisma } from "@/lib/db";
import { ok, err, requireAdmin, readJson, writeAudit } from "@/lib/api";
import { str, num, clampNum, strArray } from "@/lib/payload";

export const dynamic = "force-dynamic";

// 经历/雷达/联系方式/数据看板 的子项强转 helpers (前台提交的类型不稳定, 统一收敛)
interface ExpIn {
  date?: unknown;
  role?: unknown;
  company?: unknown;
  desc?: unknown;
  tags?: unknown;
}
interface RadarIn {
  label?: unknown;
  value?: unknown;
}
interface ContactIn {
  email?: unknown;
  phone?: unknown;
  wechat?: unknown;
  github?: unknown;
}
interface StatIn {
  label?: unknown;
  value?: unknown;
  suffix?: unknown;
}

function coerceExp(v: ExpIn) {
  return {
    date: str(v.date),
    role: str(v.role),
    company: str(v.company),
    desc: str(v.desc),
    tags: strArray(v.tags),
  };
}
function coerceRadar(v: RadarIn) {
  return { label: str(v.label), value: clampNum(v.value, 0, 100, 0) };
}
function coerceContact(v: ContactIn) {
  return {
    email: str(v.email),
    phone: str(v.phone),
    wechat: str(v.wechat),
    github: str(v.github),
  };
}
function coerceStat(v: StatIn) {
  return { label: str(v.label), value: num(v.value, 0), suffix: str(v.suffix) };
}

/**
 * GET /api/v1/admin/profile — 读取当前个人资料(单条记录)。
 * 设计文档 §7: Profile 为单条记录, 无列表/无新建/无删除, 仅有 GET + PUT。
 */
export async function GET() {
  const guard = await requireAdmin();
  if (guard.response) return guard.response;
  try {
    const profile = await prisma.profile.findFirst();
    return ok(profile ?? null);
  } catch (e) {
    console.error("[admin/profile][GET]", e);
    return err(50001, "服务器内部错误", 500);
  }
}

/**
 * PUT /api/v1/admin/profile — 更新个人资料(单条记录)。
 * 沿用写操作五步: requireAdmin → 字段强转 → 局部更新(仅处理出现字段)
 * → upsert(无则创建) → writeAudit + revalidatePath('/')。
 * 设计文档 §7: 仅此一个接口, 无列表/无新建/无删除。
 */
export async function PUT(req: Request) {
  const guard = await requireAdmin();
  if (guard.response) return guard.response;
  const adminId = guard.session!.user!.id as string;

  const parsed = await readJson(req);
  if (!parsed.ok) return parsed.response;
  const body = parsed.body as Record<string, unknown>;

  const data: Record<string, unknown> = {};
  const has = (k: string) => Object.prototype.hasOwnProperty.call(body, k);

  if (has("heroTitle")) data.heroTitle = str(body.heroTitle);
  if (has("heroSubtitle")) data.heroSubtitle = str(body.heroSubtitle);
  if (has("heroStatus")) data.heroStatus = str(body.heroStatus);
  if (has("bio")) data.bio = str(body.bio);

  if (has("experiences")) {
    const arr = Array.isArray(body.experiences)
      ? body.experiences.map((x) => coerceExp(x as ExpIn))
      : [];
    data.experiencesJson = JSON.stringify(arr);
  }
  if (has("radar")) {
    const arr = Array.isArray(body.radar)
      ? body.radar.map((x) => coerceRadar(x as RadarIn))
      : [];
    data.radarJson = JSON.stringify(arr);
  }
  if (has("contacts")) {
    const c =
      typeof body.contacts === "object" && body.contacts !== null
        ? (body.contacts as ContactIn)
        : {};
    data.contactsJson = JSON.stringify(coerceContact(c));
  }
  if (has("stats")) {
    const arr = Array.isArray(body.stats)
      ? body.stats.map((x) => coerceStat(x as StatIn))
      : [];
    data.statsJson = JSON.stringify(arr);
  }

  try {
    const existing = await prisma.profile.findFirst();
    let result;

    if (existing) {
      if (Object.keys(data).length === 0) {
        return err(40001, "没有需要更新的字段", 400);
      }
      const before = { ...existing };
      result = await prisma.profile.update({ where: { id: existing.id }, data });
      await writeAudit({
        adminId,
        action: "update",
        target: `Profile:${existing.id}`,
        before,
        after: data,
      });
    } else {
      // 库里还没有资料 → 用提交内容创建(缺失字段给默认值)
      result = await prisma.profile.create({
        data: {
          heroTitle: str(data.heroTitle ?? ""),
          heroSubtitle: str(data.heroSubtitle ?? ""),
          heroStatus: str(data.heroStatus ?? ""),
          bio: str(data.bio ?? ""),
          experiencesJson: (data.experiencesJson as string) ?? "[]",
          radarJson: (data.radarJson as string) ?? "[]",
          contactsJson: (data.contactsJson as string) ?? "{}",
          statsJson: (data.statsJson as string) ?? null,
        },
      });
      await writeAudit({
        adminId,
        action: "create",
        target: `Profile:${result.id}`,
        after: result,
      });
    }

    revalidatePath("/");
    revalidateTag("profile"); // 标签页 title / og / twitter 立即同步
    return ok({ id: result.id }, "保存成功");
  } catch (e) {
    console.error("[admin/profile][PUT]", e);
    return err(50001, "服务器内部错误", 500);
  }
}
