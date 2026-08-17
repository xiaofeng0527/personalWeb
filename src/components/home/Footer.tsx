"use client";

import Link from "next/link";
import { useContact } from "@/components/layout/contact-context";

export default function Footer({
  name,
  subtitle,
  email,
  github,
}: {
  name: string;
  subtitle?: string;
  email?: string;
  github?: string;
}) {
  const { openContact } = useContact();
  const year = new Date().getFullYear();
  return (
    <footer className="footer">
      <div className="wrap footer-grid">
        <div className="footer-info">
          <div className="footer-name">
            <span className="grad">{name}</span>
          </div>
          {subtitle ? <p>{subtitle}</p> : null}
          {email && <p>{email}</p>}
        </div>
        <div className="footer-links">
          <button className="footer-link primary" onClick={openContact}>
            联系我
          </button>
          {github && (
            <a className="footer-link" href={github} target="_blank" rel="noreferrer">
              GitHub
            </a>
          )}
          <a className="footer-link" href="#home">
            回到顶部
          </a>
        </div>
      </div>
      <div className="wrap footer-meta">
        <span>© {year} {name}. 保留所有权利。</span>
        <Link href="/admin/login" className="footer-admin" title="管理员登录">
          Admin
        </Link>
      </div>
    </footer>
  );
}
