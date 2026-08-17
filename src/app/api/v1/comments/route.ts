import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function resp(code: number, message: string) {
  return NextResponse.json(
    { code, message, data: null, timestamp: Date.now() },
    { status: code }
  );
}

export async function POST(req: Request) {
  let body: any;
  try {
    body = await req.json();
  } catch {
    return resp(400, "请求格式错误");
  }

  const articleId = String(body.articleId || "").trim();
  const author = String(body.author || "").trim();
  const email = String(body.email || "").trim();
  const content = String(body.content || "").trim();

  if (!articleId) return resp(400, "缺少动态 ID");
  const article = await prisma.article.findUnique({
    where: { id: articleId },
    select: { id: true },
  });
  if (!article) return resp(404, "动态不存在");

  if (!author) return resp(400, "请填写昵称");
  if (!EMAIL_RE.test(email)) return resp(400, "邮箱格式不正确");
  if (content.length < 2) return resp(400, "评论内容太短");

  // 简单限频: 同一邮箱对同一动态 60s 内只能评论一次 (DB 滑动窗口, 无需外部存储, Serverless 安全)
  try {
    const recent = await prisma.comment.count({
      where: {
        articleId,
        email,
        createdAt: { gt: new Date(Date.now() - 60 * 1000) },
      },
    });
    if (recent > 0) return resp(429, "操作过于频繁，请稍后再试");
  } catch {
    // 限频查询失败不阻断主流程
  }

  try {
    await prisma.comment.create({
      data: { articleId, author, email, content, status: "pending" },
    });
  } catch {
    return resp(500, "评论提交失败，请稍后再试");
  }

  return NextResponse.json({
    code: 0,
    message: "已提交，审核通过后展示",
    data: { ok: true },
    timestamp: Date.now(),
  });
}
