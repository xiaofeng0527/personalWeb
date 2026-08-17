import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";

type Role = string | undefined;

/**
 * 统一成功响应 (前后端交互规范 §4)
 * { code: 0, message: "ok", data, timestamp }
 */
export function ok(data: unknown = null, message = "ok") {
  return NextResponse.json({ code: 0, message, data, timestamp: Date.now() });
}

/**
 * 统一错误响应
 * @param bizCode 业务错误码 (前后端交互规范 §5)
 * @param message 错误信息
 * @param httpStatus HTTP 状态码 (默认 400)
 */
export function err(bizCode: number, message: string, httpStatus = 400) {
  return NextResponse.json(
    { code: bizCode, message, data: null, timestamp: Date.now() },
    { status: httpStatus }
  );
}

/**
 * 服务端二次校验 (后台管理设计 §6.2): 防御中间件被绕过。
 * 在每一个 /api/v1/admin/* 路由内调用。
 * 返回 { session: null, response } 表示未通过(直接 return response)。
 */
export async function requireAdmin() {
  const session = await auth();
  const role = (session?.user as { role?: Role } | undefined)?.role;
  if (!session?.user || role !== "admin") {
    return { session: null, response: err(40101, "未认证或权限不足", 401) };
  }
  return { session, response: null as NextResponse | null };
}

/**
 * 安全解析 JSON 请求体; 失败返回 400 响应。
 */
export async function readJson(req: Request) {
  try {
    return { ok: true as const, body: await req.json() };
  } catch {
    return { ok: false as const, response: err(40001, "请求格式错误", 400) };
  }
}

/* ============ 以下为 MVP-4 后台写操作共用能力 ============ */

/**
 * 审计留痕 (后台管理设计 §8)。
 * 注意: 审计失败绝不能影响主业务, 因此内部吞掉异常只记录日志。
 */
export async function writeAudit(params: {
  adminId: string;
  action: "create" | "update" | "delete" | "restore" | "hard-delete";
  target: string; // 形如 "Work:ckxxx"
  before?: unknown;
  after?: unknown;
}) {
  try {
    const { prisma } = await import("./db");
    await prisma.auditLog.create({
      data: {
        adminId: params.adminId,
        action: params.action,
        target: params.target,
        before:
          params.before === undefined ? null : JSON.stringify(params.before),
        after: params.after === undefined ? null : JSON.stringify(params.after),
      },
    });
  } catch (e) {
    console.error("[audit] 写入审计日志失败:", e);
  }
}

/** 生成 URL 友好的 slug; 中文等非 ASCII 字符会被剔除, 空结果由调用方兜底。 */
export function slugify(input: string) {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

/** 字符串字段校验: 返回 null 表示通过, 否则返回错误信息。 */
export function requireFields(
  body: Record<string, unknown>,
  fields: string[]
): string | null {
  for (const f of fields) {
    const v = body[f];
    if (typeof v !== "string" || v.trim() === "") {
      return `字段 ${f} 不能为空`;
    }
  }
  return null;
}
