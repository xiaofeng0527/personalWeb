import { prisma } from "@/lib/db";
import ProfileForm from "@/components/admin/ProfileForm";
import { toFormValue, makeEmptyProfile } from "@/lib/profile-form";

export const dynamic = "force-dynamic";

export default async function AdminProfilePage() {
  const p = await prisma.profile.findFirst();
  const initial = p ? toFormValue(p) : makeEmptyProfile();

  return (
    <div>
      <div className="adm-head">
        <div>
          <h1 className="adm-h1">个人资料</h1>
          <p className="adm-sub">
            单页编辑 Hero / 简介 / 经历 / 雷达 / 联系方式 / 数据看板。保存后前台立即刷新(已触发缓存重建)。
          </p>
        </div>
      </div>

      <ProfileForm initial={initial} />
    </div>
  );
}
