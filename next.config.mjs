/**
 * 构建输出目录隔离（BUG-002 防复发）
 *
 * 背景：dev server 运行时执行 `next build` 会清空并重写 `.next`，导致 dev 进程
 * 的内存态与磁盘产物不一致，CSS chunk 返回 404 —— 页面结构正常但样式全裸。
 * 方案：本地校验用 `npm run build:check`，输出到 `.next-check`，与 dev 完全隔离。
 * 生产构建（Vercel 执行 `npm run build`）仍输出默认 `.next`，零影响。
 */
const distDir =
  process.env.NEXT_DIST_DIR ||
  (process.env.npm_lifecycle_event === 'build:check' ? '.next-check' : '.next');

/** @type {import('next').NextConfig} */
const nextConfig = {
  distDir,
  reactStrictMode: true,
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: '**' },
    ],
  },
};

export default nextConfig;
