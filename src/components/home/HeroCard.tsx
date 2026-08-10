"use client";

import { useContact } from "@/components/layout/contact-context";

export default function HeroCard({
  title,
  subtitle,
  status,
  bio,
  tags,
}: {
  title: string;
  subtitle: string;
  status: string;
  bio: string;
  tags: string[];
}) {
  const { openContact } = useContact();
  return (
    <div className="hero-card">
      <span className="hero-status">
        <span className="dot" />
        {status}
      </span>
      <h1 className="hero-name">
        <span className="grad">{title}</span>
      </h1>
      <div className="hero-role">{subtitle}</div>
      <p className="hero-tagline">{bio}</p>
      {tags.length > 0 && (
        <div className="tag-row">
          {tags.map((t, i) => (
            <span key={t} className={`tag ${i < 3 ? "hot" : ""}`}>
              {t}
            </span>
          ))}
        </div>
      )}
      <div className="hero-actions">
        <button className="btn btn-primary" onClick={openContact}>
          联系我
          <svg viewBox="0 0 24 24" aria-hidden>
            <path d="M2 4h20v16H2V4zm2 2v.4l8 5 8-5V6H4zm16 2.9-8 5-8-5V18h16V8.9z" />
          </svg>
        </button>
        <a className="btn btn-ghost" href="#works">
          看项目
        </a>
      </div>
    </div>
  );
}
