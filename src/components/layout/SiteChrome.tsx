"use client";

import { usePathname } from "next/navigation";
import { ContactProvider } from "./contact-context";
import Navbar from "./Navbar";
import ScrollProgress from "./ScrollProgress";
import FabStack from "./FabStack";
import ContactModal from "./ContactModal";

export default function SiteChrome({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isAdmin = pathname?.startsWith("/admin");

  // 后台 /admin/** 有自己的 Sidebar + Header, 不挂前台 chrome
  // (Navbar / FabStack / 联系弹窗 / 滚动进度 / aurora 背景 / letterbox 电影黑边)
  if (isAdmin) {
    return <>{children}</>;
  }

  return (
    <ContactProvider>
      <div className="aurora">
        <div className="aurora-grid" />
      </div>
      <div className="letterbox top" />
      <div className="letterbox bottom" />
      <ScrollProgress />
      <Navbar />
      {children}
      <FabStack />
      <ContactModal />
    </ContactProvider>
  );
}
