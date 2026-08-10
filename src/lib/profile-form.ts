// 个人资料表单的纯类型与辅助函数 (无 "use client", Server/Client 共用)。
// 字段形状对齐 serialize.ts / Timeline / RadarSkills / StatsGrid 与前台消费端。
// 注意: 经历字段用 date/desc (对齐 Timeline 组件与 seed.ts),
// 设计文档 §5.3 旧写的 period/description 已作废, 以本文件与前台组件为准。

import type { Profile } from "@prisma/client";
import { parseProfile } from "./serialize";

export interface ProfileExpValue {
  date: string;
  role: string;
  company: string;
  desc: string;
  tags: string[];
}

export interface ProfileRadarValue {
  label: string;
  value: number;
}

export interface ProfileContactValue {
  email: string;
  phone: string;
  wechat: string;
  github: string;
}

export interface ProfileStatValue {
  label: string;
  value: number;
  suffix: string;
}

export interface ProfileFormValue {
  heroTitle: string;
  heroSubtitle: string;
  heroStatus: string;
  bio: string;
  experiences: ProfileExpValue[];
  radar: ProfileRadarValue[];
  contacts: ProfileContactValue;
  stats: ProfileStatValue[];
}

/** 全新资料的默认值(库里还没有 Profile 时)。 */
export function makeEmptyProfile(): ProfileFormValue {
  return {
    heroTitle: "",
    heroSubtitle: "",
    heroStatus: "",
    bio: "",
    experiences: [],
    radar: [],
    contacts: { email: "", phone: "", wechat: "", github: "" },
    stats: [],
  };
}

/** 把数据库 Profile 行(含 JSON 字符串字段)映射成表单值。 */
export function toFormValue(p: Profile): ProfileFormValue {
  const parsed = parseProfile(p);
  return {
    heroTitle: parsed.heroTitle,
    heroSubtitle: parsed.heroSubtitle,
    heroStatus: parsed.heroStatus,
    bio: parsed.bio,
    experiences: parsed.experiences.map((e) => ({
      date: e.date,
      role: e.role,
      company: e.company,
      desc: e.desc,
      tags: Array.isArray(e.tags) ? e.tags : [],
    })),
    radar: parsed.radar.map((r) => ({ label: r.label, value: r.value })),
    contacts: {
      email: parsed.contacts.email ?? "",
      phone: parsed.contacts.phone ?? "",
      wechat: parsed.contacts.wechat ?? "",
      github: parsed.contacts.github ?? "",
    },
    stats: parsed.stats.map((s) => ({
      label: s.label,
      value: s.value,
      suffix: s.suffix ?? "",
    })),
  };
}
