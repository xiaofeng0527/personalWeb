// Phase I 全量验收: 九阶段整合回归冒烟
// 覆盖 A 基础(守卫/工作台) B 项目 C 技能 D 动态 E 资料 F 评价 G 评论+消息 H 审计
// 全部可逆: contact/comment 落库后经后台软删清理; Profile 局部更新后回滚原值。
const BASE = "http://localhost:3000";
const EMAIL = process.env.ADMIN_EMAIL || "admin@example.com";
const PASS = process.env.ADMIN_PASSWORD || "admin123456";
const SMOKE_NAME = "SMOKE_验收_" + Date.now();
const SMOKE_AUTHOR = "SMOKE_评论_" + Date.now();

const jar = [];
function storeCookies(res) {
  const arr = res.headers.getSetCookie ? res.headers.getSetCookie() : [];
  for (const c of arr) {
    const name = c.split("=")[0].trim();
    const val = c.split(";")[0];
    const i = jar.findIndex((x) => x.startsWith(name + "="));
    if (i >= 0) jar[i] = val; else jar.push(val);
  }
}
const cookie = () => jar.join("; ");

let pass = 0, fail = 0;
function check(name, cond, extra = "") {
  if (cond) { pass++; console.log(`PASS  ${name}${extra ? " — " + extra : ""}`); }
  else { fail++; console.log(`FAIL  ${name}${extra ? " — " + extra : ""}`); }
}
async function api(path, method, body, noAuth) {
  const r = await fetch(BASE + path, {
    method,
    headers: { "content-type": "application/json", ...(noAuth ? {} : { cookie: cookie() }) },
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
    // ===== A 基础: 守卫 =====
    console.log("\n--- A 基础/守卫 ---");
    const bypassGroups = [
      ["/api/v1/admin/works", "GET"],
      ["/api/v1/admin/skills", "GET"],
      ["/api/v1/admin/articles", "GET"],
      ["/api/v1/admin/profile", "PUT"],
      ["/api/v1/admin/reviews", "GET"],
      ["/api/v1/admin/comments", "GET"],
      ["/api/v1/admin/messages", "GET"],
      ["/api/v1/admin/audit", "GET"],
      ["/api/v1/admin/works/FAKEID", "DELETE"],
    ];
    let bypassAll = true;
    for (const [p, m] of bypassGroups) {
      const r = await api(p, m, m === "PUT" ? {} : undefined, true);
      const j = await r.json().catch(() => ({}));
      if (!(r.status === 401 && j.code === 40101)) { bypassAll = false; console.log(`  bypass miss: ${m} ${p} status=${r.status} code=${j.code}`); }
    }
    check("A 全部 admin API 无 cookie → 401(40101)", bypassAll, `组数=${bypassGroups.length}`);
    const mid = await fetch(BASE + "/admin", { redirect: "manual" });
    check("A 中间件: /admin 未登录 → 307 跳转登录", mid.status === 307, `status=${mid.status}`);

    // ===== 登录 =====
    const loginStatus = await login();
    check("登录(Auth.js credentials)", loginStatus === 302, `status=${loginStatus}`);
    const sessRes = await fetch(BASE + "/api/auth/session", { headers: { cookie: cookie() } });
    const sess = await sessRes.json();
    check("取得 session", !!sess?.user, `user=${sess?.user?.email || "none"}`);

    // ===== 9 个后台页 200 + 标题 =====
    console.log("\n--- 后台页面 ---");
    const pages = [
      ["/admin", "工作台"],
      ["/admin/works", "项目管理"],
      ["/admin/skills", "技能管理"],
      ["/admin/articles", "动态管理"],
      ["/admin/profile", "个人资料"],
      ["/admin/reviews", "评价管理"],
      ["/admin/comments", "评论审核"],
      ["/admin/messages", "联系消息"],
      ["/admin/audit", "审计日志"],
    ];
    for (const [p, t] of pages) {
      const r = await fetch(BASE + p, { headers: { cookie: cookie() } });
      const html = await r.text();
      check(`后台页 ${p} → 200 + 含「${t}」`, r.status === 200 && html.includes(t), `status=${r.status}`);
    }

    // ===== 公开页 =====
    console.log("\n--- 公开页 ---");
    const home = await fetch(BASE + "/", { headers: { cookie: cookie() } });
    check("公开首页 / → 200", home.status === 200, `status=${home.status}`);
    const artsList = await fetch(BASE + "/articles", { headers: { cookie: cookie() } });
    check("公开动态列表 /articles → 200", artsList.status === 200, `status=${artsList.status}`);
    const artsApi = await (await api("/api/v1/articles", "GET")).json();
    const articleId = (artsApi.data && artsApi.data.items && artsApi.data.items[0] && artsApi.data.items[0].id) || null;
    check("取得挂载动态 id", !!articleId, `id=${articleId}`);
    if (articleId) {
      const detail = await fetch(BASE + "/articles/" + articleId, { headers: { cookie: cookie() } });
      check("公开动态详情 /articles/[id] → 200", detail.status === 200, `status=${detail.status}`);
    }

    // ===== B/C/D/F 列表 API 含种子数据 (admin 列表返回 data 为直接数组) =====
    console.log("\n--- 种子数据 ---");
    const worksApi = await (await api("/api/v1/admin/works", "GET")).json();
    check("B 项目列表非空", worksApi.code === 0 && (worksApi.data?.length || 0) > 0, `n=${worksApi.data?.length}`);
    const skillsApi = await (await api("/api/v1/admin/skills", "GET")).json();
    check("C 技能列表非空", skillsApi.code === 0 && (skillsApi.data?.length || 0) > 0, `n=${skillsApi.data?.length}`);
    const articlesApi = await (await api("/api/v1/admin/articles", "GET")).json();
    check("D 动态列表非空", articlesApi.code === 0 && (articlesApi.data?.length || 0) > 0, `n=${articlesApi.data?.length}`);
    const reviewsApi = await (await api("/api/v1/admin/reviews", "GET")).json();
    check("F 评价列表非空", reviewsApi.code === 0 && (reviewsApi.data?.length || 0) > 0, `n=${reviewsApi.data?.length}`);

    // ===== E Profile 局部更新 + 回滚 =====
    console.log("\n--- E 资料局部更新 ---");
    const profBefore = await (await api("/api/v1/admin/profile", "GET")).json();
    const origTitle = profBefore.data?.heroTitle;
    const tmpTitle = "SMOKE_PhaseI_" + Date.now();
    const putRes = await api("/api/v1/admin/profile", "PUT", { heroTitle: tmpTitle });
    const putJ = await putRes.json();
    check("E PUT profile 局部更新", putRes.status === 200 && putJ.code === 0, `code=${putJ.code}`);
    const profAfter = await (await api("/api/v1/admin/profile", "GET")).json();
    check("E 库里 heroTitle 已更新", profAfter.data?.heroTitle === tmpTitle, `now=${profAfter.data?.heroTitle}`);
    // 回滚
    await api("/api/v1/admin/profile", "PUT", { heroTitle: origTitle });
    const profRoll = await (await api("/api/v1/admin/profile", "GET")).json();
    check("E 回滚原值", profRoll.data?.heroTitle === origTitle, `now=${profRoll.data?.heroTitle}`);

    // ===== G 公开留言落库 + 后台可见 + 软删清理 =====
    console.log("\n--- G 联系消息 ---");
    const listOf = (j) => (Array.isArray(j.data) ? j.data : (j.data?.items || []));
    const cRes = await api("/api/v1/contact", "POST", { name: SMOKE_NAME, email: "smoke" + Date.now() + "@example.com", phone: "", message: "Phase I 验收自动留言" });
    const cJ = await cRes.json();
    check("G 公开留言 POST → code 0", cRes.status === 200 && cJ.code === 0, `code=${cJ.code}`);
    const msgList = await (await api("/api/v1/admin/messages?read=false", "GET")).json();
    const msgRow = listOf(msgList).find((m) => m.name === SMOKE_NAME);
    check("G 后台可见该留言", !!msgRow, `found=${!!msgRow}`);
    if (msgRow) {
      const delR = await api("/api/v1/admin/messages/" + msgRow.id, "DELETE");
      check("G 软删留言 → 200", delR.status === 200, `status=${delR.status}`);
      const msgAfter = await (await api("/api/v1/admin/messages?read=false", "GET")).json();
      const stillThere = listOf(msgAfter).some((m) => m.name === SMOKE_NAME);
      check("G 软删后列表不含该留言", !stillThere, `stillThere=${stillThere}`);
    }

    // ===== G 公开评论落库 + 后台可见(pending) + 软删清理 =====
    console.log("\n--- G 评论审核 ---");
    if (articleId) {
      const kRes = await api("/api/v1/comments", "POST", { articleId, author: SMOKE_AUTHOR, email: "smoke" + Date.now() + "@example.com", content: "Phase I 验收自动评论" });
      const kJ = await kRes.json();
      check("G 公开评论 POST → code 0", kRes.status === 200 && kJ.code === 0, `code=${kJ.code}`);
      const cmtList = await (await api("/api/v1/admin/comments?status=pending", "GET")).json();
      const cmtRow = listOf(cmtList).find((c) => c.author === SMOKE_AUTHOR);
      check("G 后台可见该评论(pending)", !!cmtRow, `found=${!!cmtRow}`);
      if (cmtRow) {
        const delR = await api("/api/v1/admin/comments/" + cmtRow.id, "DELETE");
        check("G 软删评论 → 200", delR.status === 200, `status=${delR.status}`);
        const cmtAfter = await (await api("/api/v1/admin/comments?status=pending", "GET")).json();
        const stillThere = listOf(cmtAfter).some((c) => c.author === SMOKE_AUTHOR);
        check("G 软删后列表不含该评论", !stillThere, `stillThere=${stillThere}`);
      }
    } else {
      check("G 公开评论 POST(无 articleId 跳过)", false, "articleId 缺失");
    }

    // ===== H 审计非空 =====
    console.log("\n--- H 审计日志 ---");
    const auditApi = await (await api("/api/v1/admin/audit", "GET")).json();
    check("H 审计列表非空(历史写操作留痕)", auditApi.code === 0 && (auditApi.data?.items?.length || 0) > 0, `n=${auditApi.data?.items?.length}, total=${auditApi.data?.total}`);

    // ===== 清理任何遗留 SMOKE 数据(覆盖本次及之前失败运行产生的) =====
    console.log("\n--- 清理遗留 SMOKE 数据 ---");
    const msgClean = await (await api("/api/v1/admin/messages?read=false", "GET")).json();
    for (const m of listOf(msgClean)) {
      if (String(m.name || "").startsWith("SMOKE_")) {
        const d = await api("/api/v1/admin/messages/" + m.id, "DELETE");
        console.log(`  软删遗留留言 ${m.name} → ${d.status}`);
      }
    }
    const cmtClean = await (await api("/api/v1/admin/comments?status=pending", "GET")).json();
    for (const c of listOf(cmtClean)) {
      if (String(c.author || "").startsWith("SMOKE_")) {
        const d = await api("/api/v1/admin/comments/" + c.id, "DELETE");
        console.log(`  软删遗留评论 ${c.author} → ${d.status}`);
      }
    }

    console.log(`\n========== Phase I 全量验收: ${pass} 通过 / ${fail} 失败 ==========`);
    process.exit(fail === 0 ? 0 : 1);
  } catch (e) {
    console.error("验收异常:", e);
    process.exit(2);
  }
})();
