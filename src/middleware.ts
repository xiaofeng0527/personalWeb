// /admin 路由守卫: 复用 Auth.js 的 authorized 回调
export { auth as middleware } from "@/lib/auth";

// 仅在后台相关路径运行中间件（登录页也纳入, 用于已登录重定向）
export const config = {
  matcher: ["/admin/:path*"],
};
