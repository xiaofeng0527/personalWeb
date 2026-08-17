"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useContact } from "./contact-context";

const SECTIONS = [
  { id: "home", label: "首页" },
  { id: "works", label: "项目" },
  { id: "reco", label: "评价" },
  { id: "exp", label: "经历" },
  { id: "skills", label: "技能" },
  { id: "dyn", label: "动态" },
];

export default function Navbar() {
  const pathname = usePathname();
  const { openContact } = useContact();
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState("home");
  const [mobileOpen, setMobileOpen] = useState(false);

  const onHome = pathname === "/";

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // 首页滚动联动高亮（非首页则不联动，由 pathname 决定）
  useEffect(() => {
    if (!onHome) return;
    const ids = SECTIONS.map((s) => s.id);
    const handler = () => {
      const mid = window.scrollY + window.innerHeight * 0.35;
      let cur = "home";
      for (const id of ids) {
        const el = document.getElementById(id);
        if (el && el.offsetTop <= mid) cur = id;
      }
      setActive(cur);
    };
    handler();
    window.addEventListener("scroll", handler, { passive: true });
    return () => window.removeEventListener("scroll", handler);
  }, [onHome]);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  const linkHref = (id: string) => (onHome ? `#${id}` : `/#${id}`);

  const renderLink = (s: (typeof SECTIONS)[number]) => {
    const isActive =
      (s.id === "dyn" && pathname.startsWith("/articles")) ||
      (onHome && active === s.id);
    const cls = [
      isActive ? "active" : "",
      s.id === "dyn" ? "nav-dyn" : "",
    ]
      .filter(Boolean)
      .join(" ");
    if (s.id === "dyn") {
      return (
        <Link key={s.id} href="/articles" className={cls}>
          {s.label}
        </Link>
      );
    }
    return (
      <Link key={s.id} href={linkHref(s.id)} className={cls}>
        {s.label}
      </Link>
    );
  };

  return (
    <>
      <nav className={`nav ${scrolled ? "scrolled" : ""}`}>
        <Link href="/" className="nav-logo" aria-label="返回首页">
          <Image src="/logo.jpg" alt="Logo" width={32} height={32} priority className="nav-logo-img" />
        </Link>

        <div className="nav-links">{SECTIONS.map(renderLink)}</div>

        <button className="nav-cta-link" onClick={openContact}>
          联系我们
        </button>

        <button
          className={`nav-burger ${mobileOpen ? "open" : ""}`}
          aria-label="菜单"
          onClick={() => setMobileOpen((v) => !v)}
        >
          <span />
          <span />
          <span />
        </button>
      </nav>

      <div className={`nav-mobile ${mobileOpen ? "open" : ""}`}>
        {SECTIONS.map((s) =>
          s.id === "dyn" ? (
            <Link key={s.id} href="/articles" onClick={() => setMobileOpen(false)}>
              {s.label}
            </Link>
          ) : (
            <Link
              key={s.id}
              href={linkHref(s.id)}
              onClick={() => setMobileOpen(false)}
            >
              {s.label}
            </Link>
          )
        )}
        <button
          className="nav-cta-link"
          onClick={() => {
            setMobileOpen(false);
            openContact();
          }}
        >
          联系我们
        </button>
      </div>
    </>
  );
}
