import { prisma } from "@/lib/db";
import CommentsTable from "@/components/admin/CommentsTable";

export const dynamic = "force-dynamic";

export const metadata = { title: "评论审核 · 后台" };

export default async function AdminCommentsPage() {
  const rows = await prisma.comment.findMany({
    where: { deletedAt: null },
    orderBy: { createdAt: "desc" },
    include: { article: { select: { title: true } } },
  });

  return (
    <div className="adm-page">
      <header className="adm-page-head">
        <div>
          <h1 className="adm-h1">评论审核</h1>
          <p className="adm-sub">访客提交的评论需审核通过后才会展示在前台动态详情页。</p>
        </div>
      </header>

      <CommentsTable rows={rows} />
    </div>
  );
}
