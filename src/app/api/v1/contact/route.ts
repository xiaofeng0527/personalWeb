import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// 简易 IP 限频（单实例内存，生产建议换外部存储）
const WINDOW = 60 * 60 * 1000; // 1 小时
const LIMIT = 3;
const hits = new Map<string, number[]>();

function clientIp(req: Request): string {
  const fwd = req.headers.get("x-forwarded-for");
  if (fwd) return fwd.split(",")[0].trim();
  return req.headers.get("x-real-ip") || "unknown";
}

export async function POST(req: Request) {
  let body: any;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { code: 400, message: "请求格式错误", data: null, timestamp: Date.now() },
      { status: 400 }
    );
  }

  const name = String(body.name || "").trim();
  const email = String(body.email || "").trim();
  const phone = String(body.phone || "").trim();
  const message = String(body.message || "").trim();

  if (!name) return resp(400, "请填写称呼");
  if (!EMAIL_RE.test(email)) return resp(400, "邮箱格式不正确");
  if (message.length < 5) return resp(400, "留言至少 5 个字");

  // 限频
  const ip = clientIp(req);
  const now = Date.now();
  const arr = (hits.get(ip) || []).filter((t) => now - t < WINDOW);
  if (arr.length >= LIMIT) {
    return resp(429, "提交过于频繁，请稍后再试");
  }
  arr.push(now);
  hits.set(ip, arr);

  try {
    await prisma.contactMessage.create({
      data: { name, email, phone, message },
    });
  } catch {
    return resp(500, "保存失败，请稍后再试");
  }

  return NextResponse.json({
    code: 0,
    message: "ok",
    data: { ok: true },
    timestamp: Date.now(),
  });
}

function resp(code: number, message: string) {
  return NextResponse.json(
    { code, message, data: null, timestamp: Date.now() },
    { status: code }
  );
}
