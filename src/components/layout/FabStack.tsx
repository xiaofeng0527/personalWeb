"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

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
      {/* 动态（常驻） */}
      <Link href="/articles" className="fab fab-dyn" aria-label="动态">
        <svg viewBox="0 0 24 24" aria-hidden>
          <path d="M4 5h16v11H7l-3 3V5zm3 3v2h10V8H7zm0 4v2h7v-2H7z" />
        </svg>
      </Link>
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
