import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

const PAGE = 20;

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const filter = searchParams.get("filter") || "all";
  const skip = Math.max(0, Number(searchParams.get("cursor") || "0") || 0);

  const where: any = { visible: true, deletedAt: null };
  if (filter && filter !== "all") where.category = filter;

  const items = await prisma.article.findMany({
    where,
    orderBy: { publishedAt: "desc" },
    skip,
    take: PAGE + 1,
    select: {
      id: true,
      title: true,
      source: true,
      sourceUrl: true,
      summary: true,
      kind: true,
      category: true,
      likes: true,
      publishedAt: true,
    },
  });

  const hasMore = items.length > PAGE;
  const data = hasMore ? items.slice(0, PAGE) : items;
  const nextCursor = hasMore ? String(skip + PAGE) : null;

  return NextResponse.json({
    code: 0,
    message: "ok",
    data: { items: data, hasMore, nextCursor },
    timestamp: Date.now(),
  });
}
