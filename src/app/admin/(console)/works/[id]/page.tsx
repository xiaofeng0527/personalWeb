import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { parseTech, parseWorkCase, parseWorkGallery } from "@/lib/serialize";
import WorkForm, {
  EMPTY_WORK,
  type WorkFormValue,
} from "@/components/admin/WorkForm";

export const dynamic = "force-dynamic";

export default async function AdminWorkEditPage({
  params,
}: {
  params: { id: string };
}) {
  const isNew = params.id === "new";
  let initial: WorkFormValue = EMPTY_WORK;
  let title = "新建项目";

  if (!isNew) {
    const w = await prisma.work.findFirst({
      where: { id: params.id, deletedAt: null },
    });
    if (!w) notFound();

    const c = parseWorkCase(w.caseJson);
    initial = {
      title: w.title,
      slug: w.slug,
      description: w.description,
      role: w.role,
      status: w.status,
      type: w.type,
      tech: parseTech(w.tech).join(", "),
      cover: w.cover ?? "",
      url: w.url ?? "",
      repo: w.repo ?? "",
      sortOrder: w.sortOrder,
      visible: w.visible,
      caseBg: c?.bg ?? "",
      caseChallenges: (c?.challenges ?? []).join("\n"),
      caseSolution: c?.solution ?? "",
      casePoints: (c?.points ?? []).join("\n"),
      caseResults: c?.results ?? [],
      gallery: parseWorkGallery(w.galleryJson),
      galleryInterval: w.galleryInterval ?? 4,
    };
    title = `编辑:${w.title}`;
  }

  return (
    <div>
      <div className="adm-head">
        <div>
          <h1 className="adm-h1">{title}</h1>
          <p className="adm-sub">
            保存后前台首页作品区立即刷新(已触发缓存重建)。
          </p>
        </div>
        <Link className="adm-btn" href="/admin/works">
          ← 返回列表
        </Link>
      </div>

      <WorkForm id={params.id} initial={initial} />
    </div>
  );
}
