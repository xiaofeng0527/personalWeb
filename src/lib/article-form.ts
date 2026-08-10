// 动态表单的纯数据类型与辅助函数 (无 "use client", 服务端/客户端共用)。
// 注意: 不能放在 ArticleForm.tsx(client 组件)里导出给 Server Component 用,
// 否则 Next.js 会把这些导出当成 client reference, 在服务端调用时报
// "xxx is not a function"。客户端与服务端都从这里导入。

export interface ArticleFormValue {
  title: string;
  source: string;
  sourceUrl: string;
  summary: string;
  content: string;
  kind: string;
  category: string;
  publishedAt: string; // datetime-local 格式 YYYY-MM-DDTHH:mm
  visible: boolean;
}

/** Date → datetime-local 输入框值 (本地时区, 避免 UTC 偏移)。 */
export function toLocalInput(d: Date): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
    d.getHours()
  )}:${pad(d.getMinutes())}`;
}

export function makeEmptyArticle(): ArticleFormValue {
  return {
    title: "",
    source: "",
    sourceUrl: "",
    summary: "",
    content: "",
    kind: "original",
    category: "tech",
    publishedAt: toLocalInput(new Date()),
    visible: true,
  };
}
