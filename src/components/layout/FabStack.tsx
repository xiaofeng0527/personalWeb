"use client";

import { useEffect, useState } from "react";

export default function FabStack() {
  const [showTop, setShowTop] = useState(false);

  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > 80);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const backToTop = () => {
    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
  };

  return (
    <div className="fab-stack">
      {/* 回到顶部（滚出 80px 后显隐） */}
      <button
        className={`fab fab-top ${showTop ? "show" : ""}`}
        aria-label="回到顶部"
        onClick={backToTop}
      >
        <svg viewBox="0 0 24 24" aria-hidden>
          <path d="M12 4l8 8h-5v8h-6v-8H4z" />
        </svg>
      </button>
    </div>
  );
}
