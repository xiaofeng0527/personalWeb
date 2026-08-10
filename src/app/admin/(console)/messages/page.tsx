import { prisma } from "@/lib/db";
import MessagesTable from "@/components/admin/MessagesTable";

export const dynamic = "force-dynamic";

export const metadata = { title: "联系消息 · 后台" };

export default async function AdminMessagesPage() {
  const rows = await prisma.contactMessage.findMany({
    where: { deletedAt: null },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="adm-page">
      <header className="adm-page-head">
        <div>
          <h1 className="adm-h1">联系消息</h1>
          <p className="adm-sub">访客通过联系弹窗提交的留言，查看后可标记已读或删除。</p>
        </div>
      </header>

      <MessagesTable rows={rows} />
    </div>
  );
}
