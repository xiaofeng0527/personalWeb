import { prisma } from "@/lib/db";
import SkillsBoard, { type SkillRow } from "@/components/admin/SkillsBoard";

export const dynamic = "force-dynamic";

export default async function AdminSkillsPage() {
  const rows = await prisma.skill.findMany({
    where: { deletedAt: null },
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
  });

  const data: SkillRow[] = rows.map((s) => ({
    id: s.id,
    name: s.name,
    category: s.category,
    level: s.level,
    sortOrder: s.sortOrder,
  }));

  const strong = data.filter((s) => s.level >= 4).length;

  return (
    <div>
      <div className="adm-head">
        <div>
          <h1 className="adm-h1">技能管理</h1>
          <p className="adm-sub">
            共 {data.length} 项技能,其中 {strong} 项达 4 星以上。
            首页雷达图下方的技术栈墙按分类渲染;Hero 标签行自动取 4 星及以上技能(最多 8 个)。
          </p>
        </div>
      </div>

      <SkillsBoard rows={data} />

      <p className="adm-hint" style={{ marginTop: 18 }}>
        提示:改名或点星后输入框会高亮,点 ✓ 保存(输入框内按 Enter 亦可);↑↓ 调整同分类内展示顺序;✕ 为软删除,数据保留可恢复。
      </p>
    </div>
  );
}
