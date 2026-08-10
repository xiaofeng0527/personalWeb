// Phase G 冒烟: 评论审核 + 联系消息
// 1) 防绕过: PUT /api/v1/admin/comments/<id> 无 cookie → 401
// 2) 登录(Auth.js credentials)
// 3) 后台页面 /admin/comments、/admin/messages → 200 + 标题
// 4) 列表 API 两页 → code 0
// 5) 评论流: 访客提交(pending) → 通过(approved, 前台文章页命中) → 垃圾(spam) → 软删 → 重复删 40401
// 6) 消息流: 访客提交(read=false) → 标已读 → 软删 → 重复删 40401
// finally: 硬删 SMOKE 评论 + SMOKE 消息(不留数据)
import { PrismaClient } from "@prisma/client";

const BASE = "http://localhost:3000";
const EMAIL = process.env.ADMIN_EMAIL || "admin@example.com";
const PASS = process.env.ADMIN_PASSWORD || "admin123456";
const prisma = new PrismaClient();
const SMOKE_C = "SMOKE_Comment_2026";
const SMOKE_M = "SMOKE_Msg_2026";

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
async function pubApi(path, method, body) {
  const r = await fetch(BASE + path, {
    method,
    headers: { "content-type": "application/json" },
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
  let smokeCommentId = null, smokeMsgId = null, articleId = null;
  try {
    // 1) 防绕过
    const noAuth = await api("/api/v1/admin/comments/bypass-id", "PUT", { status: "approved" });
    const noAuthJson = await noAuth.json().catch(() => ({}));
    check("防绕过 PUT /comments 无 cookie → 401", noAuth.status === 401 && noAuthJson.code === 40101, `status=${noAuth.status} code=${noAuthJson.code}`);
    const noAuth2 = await api("/api/v1/admin/messages/bypass-id", "PUT", { read: true });
    const noAuth2Json = await noAuth2.json().catch(() => ({}));
    check("防绕过 PUT /messages 无 cookie → 401", noAuth2.status === 401 && noAuth2Json.code === 40101, `status=${noAuth2.status} code=${noAuth2Json.code}`);

    // 2) 登录
    const loginStatus = await login();
    check("Auth.js 登录", loginStatus === 302 || loginStatus === 200, `status=${loginStatus}`);
    check("登录后拿到 session cookie", jar.some((c) => c.startsWith("authjs.session-token=") || c.startsWith("__Secure-authjs.session-token=")));

    // 3) 后台页面 200
    const cPage = await (await fetch(BASE + "/admin/comments", { headers: { cookie: cookie() } })).text();
    check("GET /admin/comments → 200", cPage.length > 0 && cPage.includes("评论审核"), "含标题");
    const mPage = await (await fetch(BASE + "/admin/messages", { headers: { cookie: cookie() } })).text();
    check("GET /admin/messages → 200", mPage.length > 0 && mPage.includes("联系消息"), "含标题");

    // 4) 列表 API
    const cList = await (await api("/api/v1/admin/comments", "GET")).json();
    check("GET /api/v1/admin/comments → code 0", cList.code === 0, `code=${cList.code}`);
    const mList = await (await api("/api/v1/admin/messages", "GET")).json();
    check("GET /api/v1/admin/messages → code 0", mList.code === 0, `code=${mList.code}`);

    // 取一个动态 id 供评论挂载
    const arts = await (await api("/api/v1/articles", "GET")).json();
    articleId = (arts.data && arts.data.items && arts.data.items[0] && arts.data.items[0].id) || null;
    check("取得挂载动态 id", !!articleId, `articleId=${articleId}`);

    // 5) 评论流
    if (articleId) {
      // 5a) 访客提交评论(pending)
      const post = await pubApi("/api/v1/comments", "POST", {
        articleId, author: SMOKE_C, email: "smoke@example.com", content: "这是一条冒烟测试评论",
      });
      const postJ = await post.json();
      check("访客提交评论 → code 0", postJ.code === 0, `code=${postJ.code}`);
      smokeCommentId = postJ.data?.ok ? (await (await api("/api/v1/admin/comments", "GET")).json()).data.find((r) => r.author === SMOKE_C)?.id : null;
      // 直接从库里取更稳
      const justCreated = await prisma.comment.findFirst({ where: { author: SMOKE_C, deletedAt: null }, orderBy: { createdAt: "desc" } });
      smokeCommentId = justCreated?.id || smokeCommentId;
      check("SMOKE 评论已入库(pending)", !!smokeCommentId, `id=${smokeCommentId}`);

      // 5b) 列表含该 pending 评论
      const list1 = (await (await api("/api/v1/admin/comments", "GET")).json()).data;
      const c1 = list1.find((r) => r.id === smokeCommentId);
      check("后台列表含 SMOKE(pending)", c1 && c1.status === "pending", `status=${c1?.status}`);

      // 5c) 通过(approved)
      const ap = await api(`/api/v1/admin/comments/${smokeCommentId}`, "PUT", { status: "approved" });
      const apJ = await ap.json();
      check("PUT 通过审核 → code 0", apJ.code === 0, `code=${apJ.code}`);
      const dbAp = await prisma.comment.findUnique({ where: { id: smokeCommentId } });
      check("库中 status=approved", dbAp?.status === "approved", `status=${dbAp?.status}`);

      // 5d) 前台绑定: 文章详情页含该评论
      let hit = false;
      for (let i = 0; i < 2 && !hit; i++) {
        const html = await (await fetch(BASE + `/articles/${articleId}`, { headers: { cookie: cookie() } })).text();
        hit = html.includes(SMOKE_C) && html.includes("这是一条冒烟测试评论");
        if (!hit && i === 0) console.log("   文章页首次未命中, 重试一次…");
      }
      check("前台文章页含已通过评论", hit, hit ? "已命中" : "未命中");

      // 5e) 标记垃圾(spam)
      const sp = await api(`/api/v1/admin/comments/${smokeCommentId}`, "PUT", { status: "spam" });
      const spJ = await sp.json();
      check("PUT 标记垃圾 → code 0", spJ.code === 0, `code=${spJ.code}`);
      const dbSp = await prisma.comment.findUnique({ where: { id: smokeCommentId } });
      check("库中 status=spam", dbSp?.status === "spam", `status=${dbSp?.status}`);
      const spamList = (await (await api("/api/v1/admin/comments?status=spam", "GET")).json()).data;
      check("filter=spam 列表含 SMOKE", spamList.some((r) => r.id === smokeCommentId));
      const apList = (await (await api("/api/v1/admin/comments?status=approved", "GET")).json()).data;
      check("filter=approved 不再含 SMOKE", !apList.some((r) => r.id === smokeCommentId));

      // 5f) 软删 + 重复删
      const del1 = await api(`/api/v1/admin/comments/${smokeCommentId}`, "DELETE");
      const del1j = await del1.json();
      check("DELETE 软删 → code 0", del1j.code === 0, `code=${del1j.code}`);
      const del2 = await api(`/api/v1/admin/comments/${smokeCommentId}`, "DELETE");
      const del2j = await del2.json();
      check("重复 DELETE → 40401", del2.status === 404 && del2j.code === 40401, `status=${del2.status} code=${del2j.code}`);
      const afterDel = (await (await api("/api/v1/admin/comments", "GET")).json()).data;
      check("软删后列表不再含 SMOKE", !afterDel.some((r) => r.id === smokeCommentId));
    }

    // 6) 消息流
    const mPost = await pubApi("/api/v1/contact", "POST", {
      name: SMOKE_M, email: "msg@example.com", phone: "13800000000", message: "这是一条冒烟测试留言内容",
    });
    const mPostJ = await mPost.json();
    check("访客提交联系消息 → code 0", mPostJ.code === 0, `code=${mPostJ.code}`);
    const justMsg = await prisma.contactMessage.findFirst({ where: { name: SMOKE_M, deletedAt: null }, orderBy: { createdAt: "desc" } });
    smokeMsgId = justMsg?.id || null;
    check("SMOKE 消息已入库(read=false)", !!smokeMsgId && justMsg?.read === false, `id=${smokeMsgId} read=${justMsg?.read}`);

    const mList2 = (await (await api("/api/v1/admin/messages", "GET")).json()).data;
    check("后台消息列表含 SMOKE(read=false)", mList2.some((r) => r.id === smokeMsgId && r.read === false));

    const rm = await api(`/api/v1/admin/messages/${smokeMsgId}`, "PUT", { read: true });
    const rmJ = await rm.json();
    check("PUT 标记已读 → code 0", rmJ.code === 0, `code=${rmJ.code}`);
    const dbRead = await prisma.contactMessage.findUnique({ where: { id: smokeMsgId } });
    check("库中 read=true", dbRead?.read === true, `read=${dbRead?.read}`);
    const readList = (await (await api("/api/v1/admin/messages?read=true", "GET")).json()).data;
    check("filter=read=true 含 SMOKE", readList.some((r) => r.id === smokeMsgId));
    const unreadList = (await (await api("/api/v1/admin/messages?read=false", "GET")).json()).data;
    check("filter=read=false 不再含 SMOKE", !unreadList.some((r) => r.id === smokeMsgId));

    const mDel1 = await api(`/api/v1/admin/messages/${smokeMsgId}`, "DELETE");
    const mDel1j = await mDel1.json();
    check("DELETE 软删 → code 0", mDel1j.code === 0, `code=${mDel1j.code}`);
    const mDel2 = await api(`/api/v1/admin/messages/${smokeMsgId}`, "DELETE");
    const mDel2j = await mDel2.json();
    check("重复 DELETE → 40401", mDel2.status === 404 && mDel2j.code === 40401, `status=${mDel2.status} code=${mDel2j.code}`);
    const afterMDel = (await (await api("/api/v1/admin/messages", "GET")).json()).data;
    check("软删后消息列表不再含 SMOKE", !afterMDel.some((r) => r.id === smokeMsgId));
  } catch (e) {
    fail++;
    console.log("FAIL  脚本异常:", e.message);
  } finally {
    try {
      if (smokeCommentId) {
        const d = await prisma.comment.deleteMany({ where: { id: smokeCommentId } });
        console.log(`CLEAN 硬删 SMOKE 评论 ${d.count} 条`);
      }
      if (smokeMsgId) {
        const d = await prisma.contactMessage.deleteMany({ where: { id: smokeMsgId } });
        console.log(`CLEAN 硬删 SMOKE 消息 ${d.count} 条`);
      }
    } catch (e) {
      console.log("WARN  清理失败:", e.message);
    }
    await prisma.$disconnect();
    console.log(`\n==== 结果: ${pass} PASS / ${fail} FAIL ====`);
    process.exit(fail === 0 ? 0 : 1);
  }
})();
