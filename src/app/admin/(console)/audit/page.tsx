import { prisma } from "@/lib/db";
import AuditTable, { type AuditRow } from "@/components/admin/AuditTable";

export const dynamic = "force-dynamic";

function trunc(s: string, n = 160): string {
  return s.length > n ? s.slice(0, n) + "…" : s;
}

/** 把 before/after JSON 字符串收敛成一行可读摘要 */
function summarize(
  action: string,
  before: string | null,
  after: string | null
): string {
  const parse = (v: string | null) => {
    if (!v) return null;
    try {
      return JSON.parse(v);
    } catch {
      return v;
    }
  };
  const b = parse(before);
  const a = parse(after);

  if (action === "create") {
    return a ? `创建记录: ${trunc(JSON.stringify(a))}` : "创建记录";
  }
  if (action === "delete") {
    return b ? `删除记录: ${trunc(JSON.stringify(b))}` : "删除记录";
  }
  // update: 顶层字段 diff
  if (b && a && typeof b === "object" && typeof a === "object") {
    const keys = new Set([...Object.keys(b), ...Object.keys(a)]);
    const changed: string[] = [];
    keys.forEach((k) => {
      if (JSON.stringify(b[k]) !== JSON.stringify(a[k])) changed.push(k);
    });
    return changed.length ? `修改字段: ${changed.join(", ")}` : "无字段变化";
  }
  return a ? `更新: ${trunc(JSON.stringify(a))}` : "更新记录";
}

export default async function AdminAuditPage() {
  const [logs, admins] = await Promise.all([
    prisma.auditLog.findMany({
      orderBy: { createdAt: "desc" },
      take: 100,
    }),
    prisma.admin.findMany(),
  ]);
  const adminMap = new Map(admins.map((ad) => [ad.id, ad.email]));

  const data: AuditRow[] = logs.map((l) => ({
    id: l.id,
    createdAt: new Date(l.createdAt).toLocaleString("zh-CN", { hour12: false }),
    action: l.action,
    target: l.target,
    admin: adminMap.get(l.adminId) || l.adminId,
    summary: summarize(l.action, l.before, l.after),
  }));

  return (
    <div>
      <div className="adm-head">
        <div>
          <h1 className="adm-h1">审计日志</h1>
          <p className="adm-sub">
            最近 {data.length} 条操作留痕(最多保留 100 条,仅查看,不可修改)。每次后台新增 /
            更新 / 删除都会记录操作人、目标与变更内容。
          </p>
        </div>
      </div>

      <AuditTable rows={data} />
    </div>
  );
}
