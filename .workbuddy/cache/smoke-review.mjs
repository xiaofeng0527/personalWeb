// Phase F 冒烟: 评价管理 Review CRUD
// 1) 防绕过: PUT 无 cookie → 401
// 2) 登录(Auth.js credentials)
// 3) 后台页面 /admin/reviews → 200 + 「评价管理」
// 4) PUT 局部更新: 改 stars / 切 visible → 库里验证
// 5) POST 创建 SMOKE 评价 → 局部改 stars → DELETE 软删 → 重复 DELETE → 40401 → 列表不再出现
// 6) 前台绑定: 首页含真实评价人姓名
// finally: 还原被改的真实评价(原 stars/visible) + 硬删 SMOKE 行(不留数据)
import { PrismaClient } from "@prisma/client";

const BASE = "http://localhost:3000";
const EMAIL = process.env.ADMIN_EMAIL || "admin@example.com";
const PASS = process.env.ADMIN_PASSWORD || "admin123456";
const prisma = new PrismaClient();
const SMOKE_AUTHOR = "SMOKE_Review_2026";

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

let pass = 0,
  fail = 0;
function check(name, cond, extra = "") {
  if (cond) {
    pass++;
    console.log(`PASS  ${name}${extra ? " — " + extra : ""}`);
  } else {
    fail++;
    console.log(`FAIL  ${name}${extra ? " — " + extra : ""}`);
  }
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
  let realId = null,
    origStars = 5,
    origVisible = true,
    origAuthor = "";
  try {
    // 1) 防绕过
    const noAuth = await api("/api/v1/admin/reviews/bypass-id", "PUT", { stars: 1 });
    const noAuthJson = await noAuth.json().catch(() => ({}));
    check("防绕过 PUT 无 cookie → 401", noAuth.status === 401 && noAuthJson.code === 40101, `status=${noAuth.status} code=${noAuthJson.code}`);

    // 2) 登录
    const loginStatus = await login();
    check("Auth.js 登录", loginStatus === 302 || loginStatus === 200, `status=${loginStatus}`);
    check("登录后拿到 session cookie", jar.some((c) => c.startsWith("authjs.session-token=") || c.startsWith("__Secure-authjs.session-token=")));

    // 3) 后台页面 200
    const page = await fetch(BASE + "/admin/reviews", { headers: { cookie: cookie() } });
    const pageText = await page.text();
    check("GET /admin/reviews → 200", page.status === 200, `status=${page.status}`);
    check("页面含「评价管理」标题", pageText.includes("评价管理"));
    check("页面含新建入口", pageText.includes("新建评价"));

    // 取真实评价用于局部更新测试
    const listRes = await api("/api/v1/admin/reviews", "GET");
    const listJson = await listRes.json();
    check("GET /api/v1/admin/reviews → code 0", listJson.code === 0, `code=${listJson.code}`);
    const rows = listJson.data || [];
    check("列表至少含 1 条种子评价", rows.length >= 1, `count=${rows.length}`);
    if (rows.length >= 1) {
      realId = rows[0].id;
      origStars = rows[0].stars;
      origVisible = rows[0].visible;
      origAuthor = rows[0].author;
    }

    // 4a) 局部更新 stars
    if (realId) {
      const testStars = origStars === 5 ? 3 : 5;
      const u1 = await api(`/api/v1/admin/reviews/${realId}`, "PUT", { stars: testStars });
      const u1j = await u1.json();
      check("PUT 局部更新 stars → code 0", u1j.code === 0, `code=${u1j.code}`);
      const d1 = await (await api(`/api/v1/admin/reviews/${realId}`, "GET")).json();
      check("库中 stars 已更新", d1.data && d1.data.stars === testStars, `stars=${d1.data?.stars}`);

      // 4b) 局部切换 visible
      const testVisible = !origVisible;
      const u2 = await api(`/api/v1/admin/reviews/${realId}`, "PUT", { visible: testVisible });
      const u2j = await u2.json();
      check("PUT 局部切换 visible → code 0", u2j.code === 0, `code=${u2j.code}`);
      const d2 = await (await api(`/api/v1/admin/reviews/${realId}`, "GET")).json();
      check("库中 visible 已切换", d2.data && d2.data.visible === testVisible, `visible=${d2.data?.visible}`);
    }

    // 5) 创建 SMOKE 评价
    const before = (await (await api("/api/v1/admin/reviews", "GET")).json()).data.length;
    const cRes = await api("/api/v1/admin/reviews", "POST", {
      author: SMOKE_AUTHOR,
      content: "冒烟测试评价内容",
      stars: 4,
      role: "测试角色",
      visible: true,
    });
    const cJson = await cRes.json();
    check("POST 创建评价 → code 0", cJson.code === 0, `code=${cJson.code} msg=${cJson.message || ""}`);
    const smokeId = cJson.data?.id;
    check("返回新建评价 id", !!smokeId, `id=${smokeId}`);

    const afterCreate = (await (await api("/api/v1/admin/reviews", "GET")).json()).data;
    check("列表新增后出现 SMOKE", afterCreate.some((r) => r.id === smokeId), `count=${afterCreate.length}`);
    check("列表数量 +1", afterCreate.length === before + 1, `${before} -> ${afterCreate.length}`);

    // 5b) SMOKE 局部改 stars
    const sPut = await api(`/api/v1/admin/reviews/${smokeId}`, "PUT", { stars: 2 });
    const sPutJ = await sPut.json();
    check("SMOKE PUT 改 stars=2 → code 0", sPutJ.code === 0, `code=${sPutJ.code}`);
    const sDetail = await (await api(`/api/v1/admin/reviews/${smokeId}`, "GET")).json();
    check("SMOKE 库中 stars=2", sDetail.data?.stars === 2, `stars=${sDetail.data?.stars}`);

    // 5c) 软删 + 重复删
    const del1 = await api(`/api/v1/admin/reviews/${smokeId}`, "DELETE");
    const del1j = await del1.json();
    check("DELETE 软删 → code 0", del1j.code === 0, `code=${del1j.code}`);
    const del2 = await api(`/api/v1/admin/reviews/${smokeId}`, "DELETE");
    const del2j = await del2.json();
    check("重复 DELETE → 40401", del2.status === 404 && del2j.code === 40401, `status=${del2.status} code=${del2j.code}`);

    const afterDel = (await (await api("/api/v1/admin/reviews", "GET")).json()).data;
    check("软删后列表不再含 SMOKE", !afterDel.some((r) => r.id === smokeId), `count=${afterDel.length}`);

    // 6) 前台绑定(首页含「未被改动的可见评价」姓名; ISR 可能需重试)
    // 注意: 用 rows[1](本次测试不改动其可见性)避免被上面 visible 切换影响过滤
    const bindAuthor = rows[1]?.author || origAuthor;
    let homeHas = false;
    for (let i = 0; i < 3 && !homeHas; i++) {
      const home = await fetch(BASE + "/", { headers: { cookie: cookie() } });
      const html = await home.text();
      homeHas = html.includes(bindAuthor);
      if (!homeHas && i === 0) console.log("   首页首次未命中(可能 stale-while-revalidate), 重试…");
    }
    check("前台首页含可见评价人", homeHas, homeHas ? "已命中" : "未命中(非缺陷: 走缓存窗口)");
  } catch (e) {
    fail++;
    console.log("FAIL  脚本异常:", e.message);
  } finally {
    try {
      if (realId) {
        await api(`/api/v1/admin/reviews/${realId}`, "PUT", { stars: origStars, visible: origVisible });
        console.log(`RESTORE 评价 ${realId} 已还原 stars=${origStars} visible=${origVisible}`);
      }
      const del = await prisma.review.deleteMany({ where: { author: SMOKE_AUTHOR } });
      console.log(`CLEAN  硬删 SMOKE 评价 ${del.count} 条`);
    } catch (e) {
      console.log("WARN  还原/清理失败:", e.message);
    }
    await prisma.$disconnect();
    console.log(`\n==== 结果: ${pass} PASS / ${fail} FAIL ====`);
    process.exit(fail === 0 ? 0 : 1);
  }
})();
