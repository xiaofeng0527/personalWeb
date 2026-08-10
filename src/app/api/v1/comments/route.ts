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
