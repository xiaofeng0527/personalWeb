"use client";

import { useEffect } from "react";

/**
 * 电影质感特效层（客户端）：
 * 1. 光标跟随暖金光晕 + 背景轻微视差
 * 2. IntersectionObserver 批量给区块子元素打 reveal 标记，滚动进入时浮现（stagger）
 *
 * 设计原则：无 JS 时所有内容默认可见（隐藏状态只在 html.js-ready 下生效），
 * 因此即使脚本未加载也不会白屏。
 */
export default function CinematicFX() {
  useEffect(() => {
    const root = document.documentElement;
    root.classList.add("js-ready");

    // ---------- 1. 光标暖金光晕 + 背景视差 ----------
    const glow = document.createElement("div");
    glow.className = "cursor-glow";
    document.body.appendChild(glow);

    let raf = 0;
    const onMove = (e: MouseEvent) => {
      if (raf) cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        glow.style.setProperty("--gx", `${e.clientX}px`);
        glow.style.setProperty("--gy", `${e.clientY}px`);
        glow.style.opacity = "1";
        // 背景光晕随光标反向轻微位移，营造镜头视差
        const dx = (e.clientX / window.innerWidth - 0.5) * -22;
        const dy = (e.clientY / window.innerHeight - 0.5) * -22;
        const aurora = document.querySelector<HTMLElement>(".aurora");
        if (aurora) aurora.style.transform = `translate3d(${dx}px, ${dy}px, 0)`;
      });
    };
    const onLeave = () => {
      glow.style.opacity = "0";
    };
    window.addEventListener("mousemove", onMove, { passive: true });
    document.addEventListener("mouseleave", onLeave);

    // ---------- 2. 批量 reveal + 滚动浮现 ----------
    const selectors = [
      ".sec-head",
      ".stat",
      ".tl-item",
      ".leg-row",
      ".reco",
      ".articles-lead",
      ".skills-wall-group",
      ".detail-card",
      ".footer-grid",
    ];
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((en) => {
          if (en.isIntersecting) {
            (en.target as HTMLElement).classList.add("in-view");
            io.unobserve(en.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -6% 0px" }
    );

    selectors.forEach((sel) => {
      const els = Array.from(document.querySelectorAll(sel));
      els.forEach((el, i) => {
        el.classList.add("reveal");
        el.classList.add(`d${(i % 4) + 1}`);
        io.observe(el);
      });
    });

    return () => {
      window.removeEventListener("mousemove", onMove);
      document.removeEventListener("mouseleave", onLeave);
      if (raf) cancelAnimationFrame(raf);
      glow.remove();
      io.disconnect();
      root.classList.remove("js-ready");
    };
  }, []);

  return null;
}
