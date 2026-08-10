/**
 * 请求体字段强制转换工具 (MVP-4 后台各模块共用)。
 * 前端表单提交的值类型不稳定(string/number/boolean 混杂),
 * 统一在这里收敛, 避免各路由重复写防御代码。
 */

export function str(v: unknown, fallback = ""): string {
  return typeof v === "string" ? v.trim() : fallback;
}

/** 空字符串归一为 null, 便于写入可空列。 */
export function optStr(v: unknown): string | null {
  if (typeof v !== "string") return null;
  const s = v.trim();
  return s === "" ? null : s;
}

export function num(v: unknown, fallback = 0): number {
  const n = typeof v === "number" ? v : Number(v);
  return Number.isFinite(n) ? n : fallback;
}

/** 限定数值范围(如星级 1-5)。 */
export function clampNum(v: unknown, min: number, max: number, fallback: number) {
  const n = num(v, fallback);
  return Math.min(max, Math.max(min, Math.round(n)));
}

export function bool(v: unknown, fallback = false): boolean {
  if (typeof v === "boolean") return v;
  if (v === "true" || v === 1 || v === "1") return true;
  if (v === "false" || v === 0 || v === "0") return false;
  return fallback;
}

/** 数组或逗号分隔字符串 → 去空字符串数组。 */
export function strArray(v: unknown): string[] {
  if (Array.isArray(v)) {
    return v.map((x) => String(x).trim()).filter(Boolean);
  }
  if (typeof v === "string") {
    return v
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
  }
  return [];
}

/** 取枚举值, 不在白名单内则回退默认值。 */
export function enumOf<T extends string>(
  v: unknown,
  allowed: readonly T[],
  fallback: T
): T {
  return allowed.includes(v as T) ? (v as T) : fallback;
}

/** 对象/数组 → JSON 字符串; 空值返回 null。 */
export function toJson(v: unknown): string | null {
  if (v === null || v === undefined) return null;
  if (typeof v === "string") {
    const s = v.trim();
    if (s === "") return null;
    try {
      JSON.parse(s);
      return s; // 已经是合法 JSON 字符串
    } catch {
      return null;
    }
  }
  if (Array.isArray(v) && v.length === 0) return null;
  if (typeof v === "object" && Object.keys(v as object).length === 0) return null;
  try {
    return JSON.stringify(v);
  } catch {
    return null;
  }
}
