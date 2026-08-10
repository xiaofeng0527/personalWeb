import Link from "next/link";
import { prisma } from "@/lib/db";
import ReviewsTable, { type ReviewRow } from "@/components/admin/ReviewsTable";

export const dynamic = "force-dynamic";

export default async function AdminReviewsPage() {
  const rows = await prisma.review.findMany({
    where: { deletedAt: null },
    orderBy: { createdAt: "desc" },
  });

  const data: ReviewRow[] = rows.map((r) => ({
    id: r.id,
    author: r.author,
    role: r.role,
    company: r.company,
    stars: r.stars,
    content: r.content,
    visible: r.visible,
  }));

  return (
    <div>
      <div className="adm-head">
        <div>
          <h1 className="adm-h1">评价管理</h1>
          <p className="adm-sub">
            共 {data.length} 条。列表按创建时间倒序排列,与首页评价区一致;可软删不良评价。
          </p>
        </div>
        <Link className="adm-btn adm-btn-primary" href="/admin/reviews/new">
          + 新建评价
        </Link>
      </div>

      <ReviewsTable rows={data} />
    </div>
  );
}
