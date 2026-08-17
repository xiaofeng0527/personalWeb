import Link from "next/link";
import { notFound } from "next/navigation";
import { unstable_cache } from "next/cache";
import { prisma } from "@/lib/db";
import { toWorkDTO } from "@/lib/serialize";
import { STATUS_MAP, TYPE_LABEL } from "@/lib/format";
import WorkGallery from "@/components/home/WorkGallery";

export const revalidate = 60;

// 与首页共用 "works" 标签：作品被软删/恢复/改动后, revalidateTag("works") 会同时失效
// 首页与详情页, 彻底消除 "删了还看得到" 的 60s 缓存窗口。
const getWorkBySlug = unstable_cache(
  (slug: string) =>
    prisma.work.findFirst({ where: { slug, deletedAt: null } }),
  ["work-detail"],
  { tags: ["works"] },
);

export async function generateMetadata({
  params,
}: {
  params: { slug: string };
}) {
  const w = await prisma.work.findFirst({
    where: { slug: params.slug, deletedAt: null, visible: true },
    select: { title: true, description: true, cover: true },
  });
  if (!w) return { title: "作品未找到" };
  return {
    title: `${w.title} · 作品`,
    description: w.description,
    openGraph: {
      title: w.title,
      description: w.description,
      images: w.cover ? [{ url: w.cover }] : [],
    },
  };
}

export default async function WorkDetailPage({
  params,
}: {
  params: { slug: string };
}) {
  const row = await getWorkBySlug(params.slug);
  if (!row || !row.visible) notFound();

  const w = toWorkDTO(row);
  const c = w.case;

  return (
    <main>
      <div className="wrap" style={{ paddingTop: 130, paddingBottom: 60 }}>
        <Link className="back-link" href="/#works">
          ← 返回项目
        </Link>

        {/* 顶部海报（与首页封面同视觉语言） */}
        <div className="work-cover">
          <span className="work-corner tl" />
          <span className="work-corner tr" />
          <span className="work-corner bl" />
          <span className="work-corner br" />
          <div className="work-cover-inner">
            <div className="work-top">
              <div className="work-top-left">
                <span className="work-dot" />
                <span className="work-num">PROJECT</span>
              </div>
              <span className="work-type">{TYPE_LABEL[w.type] || w.type}</span>
            </div>
            <div className="work-eyebrow">
              <span className="work-bar" />
              2026 · {STATUS_MAP[w.status] || w.status}
            </div>
            <div className="work-title">{w.title}</div>
            <div className="work-title-en">
              {(TYPE_LABEL[w.type] || w.type) === "网站"
                ? "Website"
                : (TYPE_LABEL[w.type] || w.type) === "应用"
                ? "App"
                : (TYPE_LABEL[w.type] || w.type) === "设计"
                ? "Design"
                : "Other"}
            </div>
            <div className="work-divider">
              <span className="work-line" />
              <span className="work-diamond" />
              <span className="work-line" />
            </div>
            <div className="work-sub">{w.description}</div>
            <div className="work-stack">
              {(w.tech || []).slice(0, 6).map((t) => (
                <span key={t}>{t}</span>
              ))}
            </div>
          </div>
        </div>

        {/* 全宽图集（详情面板只保留图集轮播 + 案例研究，badge/title/desc/role/tech/actions 已合并到顶部海报） */}
        <div className="detail-card detail-card-gallery">
          <div className="detail-preview detail-preview-hero">
            {w.gallery && w.gallery.length > 0 ? (
              <WorkGallery images={w.gallery} interval={w.galleryInterval} />
            ) : w.cover ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img className="work-gallery-img" src={w.cover} alt="" />
            ) : (
              <span className="detail-preview-text">作品预览图 / 截图占位</span>
            )}
          </div>

          {c ? (
            <div className="case-expand" style={{ maxHeight: "none" }}>
              <div className="case-inner">
                {c.bg ? (
                  <div className="case-block">
                    <div className="case-label">背景</div>
                    <p>{c.bg}</p>
                  </div>
                ) : null}
                {c.challenges && c.challenges.length ? (
                  <div className="case-block">
                    <div className="case-label">挑战</div>
                    <ul>
                      {c.challenges.map((x, i) => (
                        <li key={i}>{x}</li>
                      ))}
                    </ul>
                  </div>
                ) : null}
                {c.solution ? (
                  <div className="case-block">
                    <div className="case-label">解法</div>
                    <p>{c.solution}</p>
                  </div>
                ) : null}
                {c.points && c.points.length ? (
                  <div className="case-block">
                    <div className="case-label">关键动作</div>
                    <ul>
                      {c.points.map((x, i) => (
                        <li key={i}>{x}</li>
                      ))}
                    </ul>
                  </div>
                ) : null}
                {c.results && c.results.length ? (
                  <div className="case-results">
                    {c.results.map((r, i) => (
                      <div className="case-result" key={i}>
                        <div className="case-result-num">{r.num}</div>
                        <div className="case-result-label">{r.label}</div>
                      </div>
                    ))}
                  </div>
                ) : null}
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </main>
  );
}
