"use client";

import { Swiper, SwiperSlide } from "swiper/react";
import { EffectFade, Autoplay, Pagination } from "swiper/modules";
import "swiper/css";
import "swiper/css/effect-fade";
import "swiper/css/pagination";

export default function WorkGallery({
  images,
  interval,
}: {
  images: string[];
  interval: number;
}) {
  if (!images.length) return null;

  const delay = Math.max(1, Number(interval) || 4) * 1000;
  const multi = images.length > 1;

  return (
    <Swiper
      modules={[EffectFade, Autoplay, Pagination]}
      effect="fade"
      fadeEffect={{ crossFade: true }}
      speed={700}
      // 关键：fade 淡入淡出场景下不能用 loop（loop 会克隆 slide 副本，与 fade 的透明度管理冲突，
      // 导致自动播放跳帧/闪白）。用 rewind 取代 loop —— 到最后一张后回退到第一张、不克隆 DOM，
      // fade 可干净工作，自动播放仍无缝循环。
      rewind={multi}
      autoplay={multi ? { delay, disableOnInteraction: false } : false}
      allowTouchMove={false}
      observer
      observeParents
      pagination={multi ? { clickable: true } : false}
      className="work-gallery"
    >
      {images.map((src) => (
        <SwiperSlide key={src}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="work-gallery-img" src={src} alt="" />
        </SwiperSlide>
      ))}
    </Swiper>
  );
}
