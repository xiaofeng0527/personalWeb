// Phase D 冒烟: Article CRUD (Auth.js v5 登录 + 受保护 API 全流程)
const BASE = "http://localhost:3000";
const results = [];
function rec(name, pass, detail = "") {
  results.push({ name, pass, detail });
  console.log(`${pass ? "PASS" : "FAIL"}  ${name}${detail ? "  — " + detail : ""}`);
}
function parseCookies(res) {
  const out = {};
  const sc = res.headers.getSetCookie ? res.headers.getSetCookie() : [];
  for (const c of sc) {
    const [pair] = c.split(";");
    const idx = pair.indexOf("=");
    out[pair.slice(0, idx)] = pair.slice(idx + 1);
  }
  return out;
}
function cookieHeader(jar) {
  return Object.entries(jar)
    .map(([k, v]) => `${k}=${v}`)
    .join("; ");
}

async function main() {
  // 1) 防绕过: 未登录访问受保护列表
  let r = await fetch(`${BASE}/api/v1/admin/articles`, { redirect: "manual" });
  rec("防绕过 未登录 GET /articles → 40101", r.status === 401, `status=${r.status}`);

  // 2) 登录
  const csrf = await fetch(`${BASE}/api/auth/csrf`);
  const csrfJson = await csrf.json();
  const jar = parseCookies(csrf);
  const loginBody = new URLSearchParams({
    csrfToken: csrfJson.csrfToken,
    email: "admin@example.com",
    password: "admin123456",
    callbackUrl: `${BASE}/admin`,
    json: "true",
  });
  const login = await fetch(`${BASE}/api/auth/callback/credentials`, {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
      cookie: cookieHeader(jar),
      Accept: "application/json",
    },
    body: loginBody.toString(),
    redirect: "manual",
  });
  Object.assign(jar, parseCookies(login));
  const sessJar = { ...jar };
  const auth = cookieHeader(sessJar);

  // 确认登录成功: 带 cookie 访问 /admin 不应再 307
  r = await fetch(`${BASE}/admin`, { headers: { cookie: auth }, redirect: "manual" });
  rec("登录后可访问 /admin (非 307)", r.status !== 307, `status=${r.status}`);

  // 3) 列表(后台, 含隐藏) 初始条数
  r = await fetch(`${BASE}/api/v1/admin/articles`, { headers: { cookie: auth } });
  let list = await r.json();
  const beforeCount = list.data.length;
  rec("GET 列表返回数组", Array.isArray(list.data), `count=${beforeCount}`);

  // 4) 必填校验: 缺 title → 40001
  r = await fetch(`${BASE}/api/v1/admin/articles`, {
    method: "POST",
    headers: { "Content-Type": "application/json", cookie: auth },
    body: JSON.stringify({ summary: "无标题" }),
  });
  let j = await r.json();
  rec("POST 缺 title → 40001", r.status === 400 && j.code === 40001, `code=${j.code}`);

  // 5) 创建有效动态
  const title = "冒烟测试动态 SMOKE-" + Date.now();
  r = await fetch(`${BASE}/api/v1/admin/articles`, {
    method: "POST",
    headers: { "Content-Type": "application/json", cookie: auth },
    body: JSON.stringify({
      title,
      summary: "冒烟摘要",
      source: "个人",
      kind: "original",
      category: "tech",
      content: "## 小节\n这是正文",
      publishedAt: new Date().toISOString(),
      visible: true,
    }),
  });
  j = await r.json();
  const newId = j.data?.id;
  rec("POST 创建成功 → code 0 且返回 id", r.status === 200 && !!newId, `id=${newId}`);

  // 6) 列表条数 +1
  r = await fetch(`${BASE}/api/v1/admin/articles`, { headers: { cookie: auth } });
  list = await r.json();
  rec("创建后列表 +1", list.data.length === beforeCount + 1, `${beforeCount}→${list.data.length}`);

  // 7) 局部更新 visible=false
  r = await fetch(`${BASE}/api/v1/admin/articles/${newId}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json", cookie: auth },
    body: JSON.stringify({ visible: false }),
  });
  j = await r.json();
  rec("PUT 局部更新 visible=false", r.status === 200 && j.data?.visible === false, `visible=${j.data?.visible}`);

  // 8) 详情反映更新
  r = await fetch(`${BASE}/api/v1/admin/articles/${newId}`, { headers: { cookie: auth } });
  j = await r.json();
  rec("GET 详情可见性已更新", j.data?.visible === false, `visible=${j.data?.visible}`);

  // 9) 类型非法值收敛(非白名单 → 默认 original)
  r = await fetch(`${BASE}/api/v1/admin/articles/${newId}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json", cookie: auth },
    body: JSON.stringify({ kind: "hacked" }),
  });
  j = await r.json();
  rec("PUT 非法 kind 收敛为 original", j.data?.kind === "original", `kind=${j.data?.kind}`);

  // 10) 软删 → 200, 列表不再包含(排除 deletedAt)
  r = await fetch(`${BASE}/api/v1/admin/articles/${newId}`, {
    method: "DELETE",
    headers: { cookie: auth },
  });
  rec("DELETE 软删 → 200", r.status === 200, `status=${r.status}`);

  // 11) 重复删 → 40401 幂等
  r = await fetch(`${BASE}/api/v1/admin/articles/${newId}`, {
    method: "DELETE",
    headers: { cookie: auth },
  });
  j = await r.json();
  rec("DELETE 重复删 → 40401", r.status === 404 && j.code === 40401, `code=${j.code}`);

  // 12) 列表已不含被删项(恢复 beforeCount)
  r = await fetch(`${BASE}/api/v1/admin/articles`, { headers: { cookie: auth } });
  list = await r.json();
  const stillThere = list.data.some((x) => x.id === newId);
  rec("软删后列表恢复原始条数", list.data.length === beforeCount && !stillThere, `count=${list.data.length}`);

  // 13) 前台后台列表页可渲染 200
  r = await fetch(`${BASE}/admin/articles`, { headers: { cookie: auth } });
  rec("后台 /admin/articles 页面 200", r.status === 200, `status=${r.status}`);
  r = await fetch(`${BASE}/admin/articles/new`, { headers: { cookie: auth } });
  rec("后台 /admin/articles/new 页面 200", r.status === 200, `status=${r.status}`);

  const failed = results.filter((x) => !x.pass);
  console.log(`\n==== 冒烟结果: ${results.length - failed.length}/${results.length} 通过 ====`);
  process.exit(failed.length === 0 ? 0 : 1);
}

main().catch((e) => {
  console.error("SMOKE ERROR", e);
  process.exit(2);
});
