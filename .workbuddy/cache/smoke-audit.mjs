// Phase H 冒烟: 审计日志只读列表
// 1) 防绕过: GET /api/v1/admin/audit 无 cookie → 401
// 2) 登录(Auth.js credentials)
// 3) 后台页面 /admin/audit → 200 + 标题
// 4) 列表 API → code 0 且 items 非空(历史审计来自前序 Phase 写操作)
// 5) ?action=update 过滤 → 所有返回项的 action 均为 update
// 审计为只读页, 无写操作、无 SMOKE 数据, 无需清理。
const BASE = "http://localhost:3000";
const EMAIL = process.env.ADMIN_EMAIL || "admin@example.com";
const PASS = process.env.ADMIN_PASSWORD || "admin123456";

const jar = [];
function storeCookies(res) {
  const arr = res.headers.getSetCookie ? res.headers.getSetCookie() : [];
  for (const c of arr) {
    const name = c.split("=")[0].trim();
    const val = c.split(";")[0];
    const i = jar.findIndex((x) => x.startsWith(name + "="));
    if (i >= 0) jar[i] = val;
    else jar.push(val);
  }
}
const cookie = () => jar.join("; ");

let pass = 0, fail = 0;
function check(name, cond, extra = "") {
  if (cond) { pass++; console.log(`PASS  ${name}${extra ? " — " + extra : ""}`); }
  else { fail++; console.log(`FAIL  ${name}${extra ? " — " + extra : ""}`); }
}
async function api(path, method, body) {
  const r = await fetch(BASE + path, {
    method,
    headers: { "content-type": "application/json", cookie: cookie() },
    body: body ? JSON.stringify(body) : undefined,
  });
  return r;
}
async function login() {
  const csrfRes = await fetch(BASE + "/api/auth/csrf", { headers: { cookie: cookie() } });
  storeCookies(csrfRes);
  const { csrfToken } = await csrfRes.json();
  const body = new URLSearchParams({ csrfToken, email: EMAIL, password: PASS, callbackUrl: BASE + "/admin" });
  const r = await fetch(BASE + "/api/auth/callback/credentials", {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded", cookie: cookie() },
    body: body.toString(),
    redirect: "manual",
  });
  storeCookies(r);
  return r.status;
}

(async () => {
  try {
    // 1) 防绕过
    const bypass = await api("/api/v1/admin/audit", "GET");
    check("防绕过: GET /audit 无 cookie → 401", bypass.status === 401, `status=${bypass.status}`);
    const bj = await bypass.json().catch(() => ({}));
    check("防绕过: 错误码 40101", bj.code === 40101, `code=${bj.code}`);

    // 2) 登录
    const loginStatus = await login();
    check("Auth.js 登录", loginStatus === 302, `status=${loginStatus}`);
    const sessRes = await fetch(BASE + "/api/auth/session", { headers: { cookie: cookie() } });
    const sess = await sessRes.json();
    check("取得 session", !!sess?.user, `user=${sess?.user?.email || "none"}`);

    // 3) 页面
    const pageRes = await fetch(BASE + "/admin/audit", { headers: { cookie: cookie() } });
    const pageHtml = await pageRes.text();
    check("后台审计页 200", pageRes.status === 200, `status=${pageRes.status}`);
    check("页面含「审计日志」标题", pageHtml.includes("审计日志"));

    // 4) 列表 API
    const listRes = await api("/api/v1/admin/audit", "GET");
    const listJson = await listRes.json();
    check("审计列表 API code 0", listJson.code === 0, `code=${listJson.code}`);
    const items = (listJson.data && listJson.data.items) || [];
    const total = (listJson.data && listJson.data.total) || 0;
    check("审计记录非空(历史写操作已留痕)", items.length > 0, `items=${items.length}, total=${total}`);

    // 5) action 过滤
    const updRes = await api("/api/v1/admin/audit?action=update", "GET");
    const updJson = await updRes.json();
    const updItems = (updJson.data && updJson.data.items) || [];
    const allUpdate = updItems.every((x) => x.action === "update");
    check("?action=update 过滤生效", updJson.code === 0 && allUpdate, `returned=${updItems.length}, allUpdate=${allUpdate}`);

    // 6) 字段完备性(每条含 adminId/action/target/createdAt)
    const wellFormed = items.every(
      (x) => typeof x.adminId === "string" && typeof x.action === "string" && typeof x.target === "string" && x.createdAt
    );
    check("审计条目字段完备", wellFormed, `checked=${items.length}`);

    console.log(`\n审计日志冒烟: ${pass} 通过 / ${fail} 失败`);
    process.exit(fail === 0 ? 0 : 1);
  } catch (e) {
    console.error("冒烟异常:", e);
    process.exit(2);
  }
})();
