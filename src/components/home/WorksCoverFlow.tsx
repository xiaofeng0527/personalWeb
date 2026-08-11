"use client";

import { useRef, useState } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import { EffectCoverflow } from "swiper/modules";
import type { Swiper as SwiperClass } from "swiper";
import "swiper/css";
import "swiper/css/effect-coverflow";
import { STATUS_MAP, TYPE_LABEL, numBadge } from "@/lib/format";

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
  case?: {
    bg?: string;
    challenges?: string[];
    solution?: string;
    points?: string[];
    results?: { num: string; label: string }[];
  } | null;
}

const STATUS_BADGE: Record<string, string> = {
  live: "badge-live",
  development: "badge-dev",
  concept: "badge-concept",
};

const TYPE_EN: Record<string, string> = {
  web: "Website",
  mini: "Mini Program",
  tool: "Tool",
  app: "App",
};

export default function WorksCoverFlow({ works }: { works: WorkDTO[] }) {
  const swiperRef = useRef<SwiperClass | null>(null);
  const [active, setActive] = useState(0);
  const [caseOpen, setCaseOpen] = useState(false);

  if (!works.length) return null;
  // Swiper 在 slidesPerView:"auto"+centeredSlides 下需要足够多 slide 才能正确首尾循环;
  // 作品仅 4 个时 loop 会被 Swiper 直接禁用(TOTAL_SLIDES==4, DUP==0, 无法循环),
  // 故复制成 3 份喂给它, 两侧始终有充足 slide, 无缝循环; realIndex%works.length 仍映射回真实作品.
  const loopedWorks = works.length < 6 ? [...works, ...works, ...works] : works;
  const w = works[active];
  const statusBadge = STATUS_BADGE[w.status] || "badge-concept";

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
        initialSlide={4}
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
                  <div className="work-footer">
                    <span className="work-roman">MMXXVI</span>
                    <span className="work-go">查看详情 <span className="work-arrow">→</span></span>
                  </div>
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
        <div className={`detail-card ${caseOpen ? "" : ""}`}>
          <div className="detail-top">
            <div className="detail-preview">
              <span className="detail-preview-text">{w.title}</span>
            </div>
            <div className="detail-info">
              <div className="detail-badges">
                <span className={`badge ${statusBadge}`}>
                  {STATUS_MAP[w.status] || w.status}
                </span>
                <span className="badge badge-type">{w.type}</span>
                <span className="badge badge-num">No.{numBadge(active)}</span>
              </div>
              <div className="detail-title">{w.title}</div>
              <div className="detail-desc">{w.description}</div>
              <div className="detail-role">我的角色 · {w.role}</div>
              <div className="detail-tech">
                {w.tech.map((t) => (
                  <span key={t}>{t}</span>
                ))}
              </div>
              <div className="detail-actions">
                {w.url ? (
                  <a className="btn btn-primary" href={w.url} target="_blank" rel="noreferrer">
                    访问项目
                  </a>
                ) : null}
                {w.repo ? (
                  <a className="btn btn-ghost" href={w.repo} target="_blank" rel="noreferrer">
                    查看代码
                  </a>
                ) : null}
                {w.case ? (
                  <button
                    className="btn btn-ghost case-toggle-btn case-toggle"
                    onClick={() => setCaseOpen((v) => !v)}
                  >
                    {caseOpen ? "收起案例" : "案例研究"}
                  </button>
                ) : null}
              </div>
            </div>
          </div>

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
