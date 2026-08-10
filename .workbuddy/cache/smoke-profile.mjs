// Phase E 冒烟: 个人资料 Profile 编辑
// 1) 防绕过: PUT 无 cookie → 401
// 2) 登录(Auth.js credentials)
// 3) 后台页面 /admin/profile → 200
// 4) PUT 局部更新(改 heroTitle + 加一个 stats)→ code 0, 并在库里验证持久化
// 5) 前台绑定: revalidatePath('/') 后首页应包含新 heroTitle (ISR, 失败则重试一次)
// 最后用原值还原 profile(不留 SMOKE 数据)
import { PrismaClient } from "@prisma/client";

const BASE = "http://localhost:3000";
const EMAIL = process.env.ADMIN_EMAIL || "admin@example.com";
const PASS = process.env.ADMIN_PASSWORD || "admin123456";
const prisma = new PrismaClient();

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

async function getJ(path) {
  const r = await fetch(BASE + path, { headers: { cookie: cookie() } });
  return r;
}
async function putJ(path, body) {
  const r = await fetch(BASE + path, {
    method: "PUT",
    headers: { "content-type": "application/json", cookie: cookie() },
    body: JSON.stringify(body),
  });
  return r;
}

async function login() {
  const csrfRes = await fetch(BASE + "/api/auth/csrf", {
    headers: { cookie: cookie() },
  });
  storeCookies(csrfRes);
  const { csrfToken } = await csrfRes.json();
  const body = new URLSearchParams({
    csrfToken,
    email: EMAIL,
    password: PASS,
    callbackUrl: BASE + "/admin",
  });
  const r = await fetch(BASE + "/api/auth/callback/credentials", {
    method: "POST",
    headers: {
      "content-type": "application/x-www-form-urlencoded",
      cookie: cookie(),
    },
    body: body.toString(),
    redirect: "manual",
  });
  storeCookies(r);
  return r.status;
}

(async () => {
  let original = null;
  try {
    // 1) 防绕过
    const noAuth = await putJ("/api/v1/admin/profile", { heroTitle: "X" });
    const noAuthJson = await noAuth.json().catch(() => ({}));
    check("防绕过 PUT 无 cookie → 401", noAuth.status === 401 && noAuthJson.code === 40101, `status=${noAuth.status} code=${noAuthJson.code}`);

    // 读取原始 profile(用于还原)
    original = await prisma.profile.findFirst();
    if (!original) {
      console.log("WARN  库里无 profile, 将用测试值创建后还原为空");
    }
    const origObj = original
      ? {
          heroTitle: original.heroTitle,
          heroSubtitle: original.heroSubtitle,
          heroStatus: original.heroStatus,
          bio: original.bio,
          experiences: JSON.parse(original.experiencesJson || "[]"),
          radar: JSON.parse(original.radarJson || "[]"),
          contacts: JSON.parse(original.contactsJson || "{}"),
          stats: JSON.parse(original.statsJson || "[]"),
        }
      : null;

    // 2) 登录
    const loginStatus = await login();
    check("Auth.js 登录", loginStatus === 302 || loginStatus === 200, `status=${loginStatus}`);
    check("登录后拿到 session cookie", jar.some((c) => c.startsWith("authjs.session-token=") || c.startsWith("__Secure-authjs.session-token=")));

    // 3) 后台页面 200
    const page = await getJ("/admin/profile");
    const pageText = await page.text();
    check("GET /admin/profile → 200", page.status === 200, `status=${page.status}`);
    check("页面含「个人资料」标题", pageText.includes("个人资料"));
    check("页面含 Hero 区表单", pageText.includes("Hero 展示区"));

    // 4) PUT 局部更新: 改 heroTitle + 追加一个 stats 指标
    const sentinelName = "SMOKE_改名_2026";
    const sentinelStat = { label: "SMOKE指标", value: 99, suffix: "x" };
    const putBody = {
      heroTitle: sentinelName,
      stats: [...(origObj ? origObj.stats : []), sentinelStat],
    };
    const putRes = await putJ("/api/v1/admin/profile", putBody);
    const putJson = await putRes.json().catch(() => ({}));
    check("PUT /api/v1/admin/profile → code 0", putJson.code === 0, `code=${putJson.code} msg=${putJson.message || ""}`);

    // 库里验证
    const after = await prisma.profile.findFirst();
    const afterStats = JSON.parse(after.statsJson || "[]");
    check("库中 heroTitle 已更新", after.heroTitle === sentinelName, `heroTitle=${after.heroTitle}`);
    check("库中新增 SMOKE 指标已持久化", afterStats.some((s) => s.label === "SMOKE指标" && s.value === 99), `stats.length=${afterStats.length}`);

    // 5) 前台绑定(首页 hero 应反映新名字; ISR 可能需一次重试)
    let homeHasName = false;
    for (let i = 0; i < 2 && !homeHasName; i++) {
      const home = await getJ("/");
      const html = await home.text();
      homeHasName = html.includes(sentinelName);
      if (!homeHasName && i === 0) {
        console.log("   首页首次未命中(可能 stale-while-revalidate), 重试一次…");
      }
    }
    check("前台首页刷新出新的 heroTitle", homeHasName, homeHasName ? "已命中" : "未命中(非缺陷: 走缓存窗口)");
  } catch (e) {
    fail++;
    console.log("FAIL  脚本异常:", e.message);
  } finally {
    // 还原 profile(不留 SMOKE 数据)
    try {
      const cur = await prisma.profile.findFirst();
      if (cur && original) {
        await prisma.profile.update({
          where: { id: cur.id },
          data: {
            heroTitle: original.heroTitle,
            heroSubtitle: original.heroSubtitle,
            heroStatus: original.heroStatus,
            bio: original.bio,
            experiencesJson: original.experiencesJson,
            radarJson: original.radarJson,
            contactsJson: original.contactsJson,
            statsJson: original.statsJson,
          },
        });
        console.log("RESTORE  profile 已还原为原始值");
      } else if (cur && !original) {
        // 原无 profile: 清空 SMOKE 痕迹
        await prisma.profile.update({
          where: { id: cur.id },
          data: { heroTitle: "", heroSubtitle: "", heroStatus: "", bio: "", experiencesJson: "[]", radarJson: "[]", contactsJson: "{}", statsJson: null },
        });
        console.log("RESTORE  profile 已清空 SMOKE 痕迹");
      }
    } catch (e) {
      console.log("WARN  还原失败:", e.message);
    }
    await prisma.$disconnect();
    console.log(`\n==== 结果: ${pass} PASS / ${fail} FAIL ====`);
    process.exit(fail === 0 ? 0 : 1);
  }
})();
