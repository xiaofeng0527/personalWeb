import PasswordChangeForm from "@/components/admin/PasswordChangeForm";

export const dynamic = "force-dynamic";

export default function AdminSettingsPage() {
  return (
    <div>
      <div className="adm-head">
        <div>
          <h1 className="adm-h1">账号安全</h1>
          <p className="adm-sub">
            修改管理员登录密码。出于安全考虑,需先验证当前密码。
          </p>
        </div>
      </div>

      <PasswordChangeForm />
    </div>
  );
}
