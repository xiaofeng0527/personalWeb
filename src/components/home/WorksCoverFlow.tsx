"use client";

import { useRef, useState } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import { EffectCoverflow } from "swiper/modules";
import type { Swiper as SwiperClass } from "swiper";
import "swiper/css";
import "swiper/css/effect-coverflow";
import { STATUS_MAP, TYPE_LABEL, numBadge } from "@/lib/format";
import WorkGallery from "@/components/home/WorkGallery";

interface WorkDTO {
  id: string;
  title: string;
  slug: string;
  description: string;
  role: string;
  status: string;
  type: string;
  tech: string[];
  cover?: string | null;
  url?: string | null;
  repo?: string | null;
  gallery?: string[];
  galleryInterval?: number;
  case?: {
    bg?: string;
    challenges?: string[];
    solution?: string;
    points?: string[];
    results?: { num: string; label: string }[];
  } | null;
}

const TYPE_EN: Record<string, string> = {
  website: "Website",
  app: "App",
  design: "Design",
  other: "Other",
};

export default function WorksCoverFlow({ works }: { works: WorkDTO[] }) {
  const swiperRef = useRef<SwiperClass | null>(null);
  const [active, setActive] = useState(0);
  const [caseOpen, setCaseOpen] = useState(false);

  if (!works.length) return null;
  // Swiper loop 硬规则: 总 slide 数必须 ≥ slidesPerView × 2, 否则 Swiper 会把活动 slide 挤到
  // 末尾凑循环缓冲区, 导致一侧空白. 桌面端 slidesPerView=5 → 至少 10 张.
  // 作品少于 6 个时复制成 4 份喂给它(3 个作品 → 12 张, 4 个作品 → 16 张, 都 ≥ 10),
  // 两侧始终有充足 slide, 中心不会被 Swiper 推到边缘.
  // 起始位落在"第二份的第一个作品"上(works.length), 无论作品数是 3 / 4 / 5, 中心都是 works[0].
  const loopedWorks = works.length < 6 ? [...works, ...works, ...works, ...works] : works;
  const initialSlide = works.length;
  const w = works[active];

  return (
    <div className="works-wrap">
      <Swiper
        modules={[EffectCoverflow]}
        effect="coverflow"
        grabCursor
        centeredSlides
        slidesPerView={1.4}
        spaceBetween={16}
        breakpoints={{
          640: { slidesPerView: 3, spaceBetween: 20 },
          1024: { slidesPerView: 5, spaceBetween: 24 },
        }}
        initialSlide={initialSlide}
        loop
        loopAdditionalSlides={3}
        watchSlidesProgress
        coverflowEffect={{
          rotate: 45,
          stretch: -60,
          depth: 200,
          modifier: 1,
          slideShadows: true,
        }}
        navigation={false}
        onSwiper={(s) => {
          swiperRef.current = s;
          // loop + initialSlide 在初始化时 realIndex 可能暂时错位,
          // 先在 onSwiper 立刻同步一次,详情面板与 swiper 中心一致
          setActive((s.realIndex ?? s.activeIndex) % works.length);
          // Swiper loop 重平衡动画结束后 realIndex 才稳定, 延迟 600ms 再读一次兜底
          setTimeout(() => {
            if (swiperRef.current) setActive(swiperRef.current.realIndex % works.length);
          }, 600);
        }}
        onSlideChange={() => {
          // loop + 重平衡会在切换瞬间报告临时 realIndex, 此时不要 setActive,
          // 真正稳定的 realIndex 在动画结束后才生效
          setCaseOpen(false);
        }}
        onSlideChangeTransitionEnd={(s) => {
          // 动画结束才同步 active,避免抓到 loop 重平衡的中间值
          setActive((s.realIndex ?? s.activeIndex) % works.length);
        }}
        className="swiper"
      >
        {loopedWorks.map((wk, i) => {
          // loopedWorks 是 works 的 3 倍(为了凑够 Swiper loop 的最小 slide 数),
          // 卡片上的编号和点击跳转都要回到真实作品下标, 否则封面"07"对不上详情"No.03"
          const realIdx = i % works.length;
          return (
          <SwiperSlide key={`${wk.id}-${i}`}>
            <div className="work-card-inner" onClick={() => swiperRef.current?.slideToLoop(realIdx)}>
              <div className="work-cover">
                <span className="work-corner tl" />
                <span className="work-corner tr" />
                <span className="work-corner bl" />
                <span className="work-corner br" />
                <div className="work-cover-inner">
                  <div className="work-top">
                    <div className="work-top-left">
                      <span className="work-dot" />
                      <span className="work-num">PROJECT · {numBadge(realIdx)}</span>
                    </div>
                    <span className="work-type">{TYPE_LABEL[wk.type] || wk.type}</span>
                  </div>
                  <div className="work-eyebrow"><span className="work-bar" />2026 · {(STATUS_MAP[wk.status] || wk.status)}</div>
                  <div className="work-title">{wk.title}</div>
                  <div className="work-title-en">{TYPE_EN[wk.type] || "Selected Work"}</div>
                  <div className="work-divider"><span className="work-line" /><span className="work-diamond" /><span className="work-line" /></div>
                  <div className="work-sub">{wk.description}</div>
                  <div className="work-stack">
                    {(wk.tech || []).slice(0, 3).map((t) => (
                      <span key={t}>{t}</span>
                    ))}
                  </div>
                  {/* 封面只用作 cover flow 切换，不再挂"查看详情"CTA —— 点卡片居中即联动详情面板
                      （整个卡片 onClick → swiperRef.slideToLoop），detail-preview 才是项目真正入口。 */}
                </div>
              </div>
            </div>
          </SwiperSlide>
          );
        })}
      </Swiper>

      {/* 左右浮动切换按钮（悬浮于 cover flow 两侧，对齐正文列宽，z-index 50 高于旋转 slide） */}
      <div className="works-nav-rail">
        <button
          type="button"
          className="works-nav-btn prev"
          aria-label="上一个项目"
          onClick={() => swiperRef.current?.slidePrev()}
        >
          <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M15 6l-6 6 6 6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </button>
        <button
          type="button"
          className="works-nav-btn next"
          aria-label="下一个项目"
          onClick={() => swiperRef.current?.slideNext()}
        >
          <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M9 6l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </button>
      </div>

      {/* 联动详情面板 */}
      <div className="detail-panel">
        <div className="detail-card detail-card-gallery">
          <div className="detail-preview detail-preview-hero">
            {w.gallery && w.gallery.length > 0 ? (
              <WorkGallery images={w.gallery} interval={w.galleryInterval ?? 4} />
            ) : w.cover ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img className="work-gallery-img" src={w.cover} alt="" />
            ) : (
              <span className="detail-preview-text">{w.title}</span>
            )}
          </div>

          {w.case ? (
            <div className="case-toggle-row">
              <button
                className="btn btn-ghost case-toggle-btn case-toggle"
                onClick={() => setCaseOpen((v) => !v)}
              >
                {caseOpen ? "收起案例研究" : "案例研究 · 背景 / 挑战 / 解法"}
              </button>
            </div>
          ) : null}

          {w.case && (
            <div className={`case-expand ${caseOpen ? "open" : ""}`}>
              <div className="case-inner">
                {w.case.bg && (
                  <div className="case-block">
                    <div className="case-label">背景</div>
                    <p>{w.case.bg}</p>
                  </div>
                )}
                {w.case.challenges?.length ? (
                  <div className="case-block">
                    <div className="case-label">挑战</div>
                    <ul>
                      {w.case.challenges.map((c, i) => (
                        <li key={i}>{c}</li>
                      ))}
                    </ul>
                  </div>
                ) : null}
                {w.case.solution && (
                  <div className="case-block">
                    <div className="case-label">解法</div>
                    <p>{w.case.solution}</p>
                  </div>
                )}
                {w.case.points?.length ? (
                  <div className="case-block">
                    <div className="case-label">关键动作</div>
                    <ul>
                      {w.case.points.map((p, i) => (
                        <li key={i}>{p}</li>
                      ))}
                    </ul>
                  </div>
                ) : null}
                {w.case.results?.length ? (
                  <div className="case-results">
                    {w.case.results.map((r, i) => (
                      <div className="case-result" key={i}>
                        <div className="case-result-num">{r.num}</div>
                        <div className="case-result-label">{r.label}</div>
                      </div>
                    ))}
                  </div>
                ) : null}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
