import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { ok, err, requireAdmin, writeAudit } from "@/lib/api";

export const dynamic = "force-dynamic";

/** 新密码强度策略: 至少 8 位, 且同时含字母与数字。 */
function validatePassword(pwd: string): string | null {
  if (typeof pwd !== "string" || pwd.length < 8) {
    return "新密码至少 8 位";
  }
  if (!/[a-zA-Z]/.test(pwd) || !/[0-9]/.test(pwd)) {
    return "新密码需同时包含字母与数字";
  }
  return null;
}

/**
 * POST /api/v1/admin/password — 修改管理员登录密码。
 * 沿用写操作规范: requireAdmin 守卫 → 校验原密码 → 强度策略 → bcrypt 更新 → 审计。
 */
export async function POST(req: Request) {
  const guard = await requireAdmin();
  if (guard.response) return guard.response;
  const adminId = guard.session!.user!.id as string;

  let body: any;
  try {
    body = await req.json();
  } catch {
    return err(40001, "请求格式错误", 400);
  }

  const current = String(body.current ?? "");
  const next = String(body.next ?? "");

  if (!current || !next) {
    return err(40001, "原密码与新密码均不能为空", 400);
  }

  const policyErr = validatePassword(next);
  if (policyErr) return err(40002, policyErr, 400);

  try {
    const admin = await prisma.admin.findUnique({ where: { id: adminId } });
    if (!admin) return err(40401, "管理员不存在", 404);

    const bcrypt = (await import("bcryptjs")).default;
    const okCurrent = await bcrypt.compare(current, admin.password);
    if (!okCurrent) return err(40102, "原密码不正确", 401);

    const hashed = await bcrypt.hash(next, 10);
    await prisma.admin.update({
      where: { id: adminId },
      data: { password: hashed },
    });

    await writeAudit({
      adminId,
      action: "update",
      target: `Admin:${adminId}`,
      after: { password: "***changed***" },
    });

    revalidatePath("/admin");
    return ok(null, "密码修改成功");
  } catch (e) {
    console.error("[admin/password][POST]", e);
    return err(50001, "服务器内部错误", 500);
  }
}
