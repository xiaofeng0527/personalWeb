import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import type { NextAuthConfig } from "next-auth";

// 注意: prisma / bcryptjs 仅在 authorize（Node 运行时）内动态 import,
// 避免被 edge 中间件打包导致运行时报错。

const config = {
  trustHost: true,
  session: { strategy: "jwt" },
  pages: {
    signIn: "/admin/login",
  },
  providers: [
    Credentials({
      credentials: {
        email: { label: "邮箱", type: "email" },
        password: { label: "密码", type: "password" },
      },
      authorize: async (credentials) => {
        const email = credentials?.email as string | undefined;
        const password = credentials?.password as string | undefined;
        if (!email || !password) return null;

        const { prisma } = await import("./db");
        const bcrypt = (await import("bcryptjs")).default;

        const admin = await prisma.admin.findUnique({ where: { email } });
        if (!admin) return null; // 不暴露"用户是否存在"

        const ok = await bcrypt.compare(password, admin.password);
        if (!ok) return null;

        return {
          id: admin.id,
          email: admin.email,
          name: admin.name ?? undefined,
          role: "admin",
        };
      },
    }),
  ],
  callbacks: {
    jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        // user.role 来自 authorize 返回值
        token.role = (user as { role?: string }).role;
      }
      return token;
    },
    session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string;
        (session.user as { role?: string }).role = token.role as string;
      }
      return session;
    },
    // 中间件守卫: 控制 /admin 访问
    authorized({ auth, request: { nextUrl } }) {
      const isLoggedIn = !!auth?.user;
      const isOnLogin = nextUrl.pathname === "/admin/login";

      if (isOnLogin) {
        if (isLoggedIn) return Response.redirect(new URL("/admin", nextUrl));
        return true;
      }
      // 已登录放行; 未登录拦截 → 自动跳转 pages.signIn
      return isLoggedIn;
    },
  },
} satisfies NextAuthConfig;

export const { handlers, auth, signIn, signOut } = NextAuth(config);
