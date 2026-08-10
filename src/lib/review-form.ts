/**
 * 评价管理后台表单的纯类型与默认值 (MVP-4 Phase F)。
 * 不放 "use client" 模块, 供 Server 组件(编辑页回填)与 Client 组件(表单)共用,
 * 规避 BUG-003 的 client/server 导出边界坑。
 */

export interface ReviewFormValue {
  author: string;
  role: string;
  company: string;
  stars: number; // 1-5
  content: string;
  avatar: string;
  visible: boolean;
}

/** 新建评价时的空表单。 */
export function makeEmptyReview(): ReviewFormValue {
  return {
    author: "",
    role: "",
    company: "",
    stars: 5,
    content: "",
    avatar: "",
    visible: true,
  };
}

/** 将 1-5 的整数星级渲染为 ★/☆ 字符串(前台/后台通用展示)。 */
export function starsText(n: number): string {
  const v = Math.min(5, Math.max(1, Math.round(n || 0)));
  return "★".repeat(v) + "☆".repeat(5 - v);
}
