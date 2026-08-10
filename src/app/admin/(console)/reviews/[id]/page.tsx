import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import ReviewForm from "@/components/admin/ReviewForm";
import { makeEmptyReview, type ReviewFormValue } from "@/lib/review-form";

export const dynamic = "force-dynamic";

export default async function AdminReviewEditPage({
  params,
}: {
  params: { id: string };
}) {
  const isNew = params.id === "new";
  let initial: ReviewFormValue = makeEmptyReview();
  let title = "新建评价";

  if (!isNew) {
    const r = await prisma.review.findFirst({
      where: { id: params.id, deletedAt: null },
    });
    if (!r) notFound();

    initial = {
      author: r.author,
      role: r.role,
      company: r.company ?? "",
      stars: r.stars,
      content: r.content,
      avatar: r.avatar ?? "",
      visible: r.visible,
    };
    title = `编辑:${r.author}`;
  }

  return (
    <div>
      <div className="adm-head">
        <div>
          <h1 className="adm-h1">{title}</h1>
          <p className="adm-sub">
            保存后前台评价区立即刷新(已触发缓存重建)。管理员可代填补录线下推荐语。
          </p>
        </div>
        <Link className="adm-btn" href="/admin/reviews">
          ← 返回列表
        </Link>
      </div>

      <ReviewForm id={params.id} initial={initial} />
    </div>
  );
}
