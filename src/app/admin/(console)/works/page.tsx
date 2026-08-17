import Link from "next/link";
import { prisma } from "@/lib/db";
import { parseTech } from "@/lib/serialize";
import WorksTable, { type WorkRow } from "@/components/admin/WorksTable";

export const dynamic = "force-dynamic";

export default async function AdminWorksPage({
  searchParams,
}: {
  searchParams: { tab?: string };
}) {
  const isDeleted = searchParams?.tab === "deleted";

  const [rows, activeCount, deletedCount] = await Promise.all([
    prisma.work.findMany({
      where: isDeleted
        ? { deletedAt: { not: null } }
        : { deletedAt: null },
      orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
    }),
    prisma.work.count({ where: { deletedAt: null } }),
    prisma.work.count({ where: { deletedAt: { not: null } } }),
  ]);

  const data: WorkRow[] = rows.map((w) => ({
    id: w.id,
    title: w.title,
    slug: w.slug,
    role: w.role,
    status: w.status,
    type: w.type,
    cover: w.cover,
    sortOrder: w.sortOrder,
    visible: w.visible,
    tech: parseTech(w.tech),
  }));

  return (
    <div>
      <div className="adm-head">
        <div>
          <h1 className="adm-h1">项目管理</h1>
          <p className="adm-sub">
            共 {activeCount} 个正常项目
            {deletedCount > 0 && `, 回收站 ${deletedCount} 个已删除`}。
            排序值越小越靠前,首页作品区按此顺序展示。
          </p>
        </div>
        <Link className="adm-btn adm-btn-primary" href="/admin/works/new">
          + 新建项目
        </Link>
      </div>

      <div className="adm-tabs">
        <Link
          href="/admin/works"
          className={`adm-tab ${!isDeleted ? "active" : ""}`}
        >
          正常项目 <span className="adm-tab-count">{activeCount}</span>
        </Link>
        <Link
          href="/admin/works?tab=deleted"
          className={`adm-tab ${isDeleted ? "active" : ""}`}
        >
          回收站 <span className="adm-tab-count">{deletedCount}</span>
        </Link>
      </div>

      {isDeleted && data.length === 0 ? (
        <div className="adm-table-wrap">
          <div className="adm-empty">回收站为空,没有已删除的项目。</div>
        </div>
      ) : (
        <WorksTable rows={data} deleted={isDeleted} />
      )}
    </div>
  );
}
