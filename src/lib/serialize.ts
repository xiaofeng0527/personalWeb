import type { Work, Profile, Article, Skill } from "@prisma/client";

// SQLite 不支持标量列表, 部分字段以 JSON 字符串存库。
// 这里提供解析辅助, 让上层组件拿到的始终是结构化类型。

export function parseTech(tech?: string | null): string[] {
  if (!tech) return [];
  try {
    const arr = JSON.parse(tech);
    return Array.isArray(arr) ? arr.map(String) : [];
  } catch {
    return tech.split(",").map((s) => s.trim()).filter(Boolean);
  }
}

export interface WorkCase {
  bg?: string;
  challenges?: string[];
  solution?: string;
  points?: string[];
  results?: { num: string; label: string }[];
}

export function parseWorkCase(json?: string | null): WorkCase | null {
  if (!json) return null;
  try {
    return JSON.parse(json) as WorkCase;
  } catch {
    return null;
  }
}

// 作品图集 URL 数组（后台填地址或上传文件）
export function parseWorkGallery(json?: string | null): string[] {
  if (!json) return [];
  try {
    const arr = JSON.parse(json);
    return Array.isArray(arr) ? arr.filter((x) => typeof x === "string") : [];
  } catch {
    return [];
  }
}

export interface ExperienceItem {
  date: string;
  role: string;
  company: string;
  desc: string;
  tags: string[];
}

export interface RadarItem {
  label: string;
  value: number;
}

export interface StatItem {
  label: string;
  value: number;
  suffix?: string;
}

export interface Contacts {
  email?: string;
  phone?: string;
  wechat?: string;
  github?: string;
}

export function parseProfile(p: Profile) {
  let stats: StatItem[] = [];
  try {
    stats = p.statsJson ? (JSON.parse(p.statsJson) as StatItem[]) : [];
  } catch {
    stats = [];
  }
  return {
    ...p,
    experiences: safeParse<ExperienceItem[]>(p.experiencesJson, []),
    radar: safeParse<RadarItem[]>(p.radarJson, []),
    contacts: safeParse<Contacts>(p.contactsJson, {}),
    stats,
  };
}

export interface SkillDTO {
  name: string;
  category: string;
  level: number;
}

// 按 category 分组技能, 供「技术栈墙」渲染
export function groupSkills(skills: SkillDTO[]): Record<string, SkillDTO[]> {
  return skills.reduce<Record<string, SkillDTO[]>>((acc, s) => {
    (acc[s.category] ||= []).push(s);
    return acc;
  }, {});
}

function safeParse<T>(json: string, fallback: T): T {
  try {
    return JSON.parse(json) as T;
  } catch {
    return fallback;
  }
}

// 给前端展示用的项目 DTO
export function toWorkDTO(w: Work) {
  return {
    ...w,
    tech: parseTech(w.tech),
    case: parseWorkCase(w.caseJson),
    gallery: parseWorkGallery(w.galleryJson),
    galleryInterval: w.galleryInterval ?? 4,
  };
}

export type { Work, Profile, Article, Skill };
