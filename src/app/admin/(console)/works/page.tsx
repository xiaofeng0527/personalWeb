import Link from "next/link";
import { prisma } from "@/lib/db";
import { parseTech } from "@/lib/serialize";
import WorksTable, { type WorkRow } from "@/components/admin/WorksTable";

export const dynamic = "force-dynamic";

export default async function AdminWorksPage() {
  const rows = await prisma.work.findMany({
    where: { deletedAt: null },
    orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
  });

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
            共 {data.length} 个项目。排序值越小越靠前,首页作品区按此顺序展示。
          </p>
        </div>
        <Link className="adm-btn adm-btn-primary" href="/admin/works/new">
          + 新建项目
        </Link>
      </div>

      <WorksTable rows={data} />
    </div>
  );
}
