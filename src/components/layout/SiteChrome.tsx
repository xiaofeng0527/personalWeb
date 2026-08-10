"use client";

import { ContactProvider } from "./contact-context";
import Navbar from "./Navbar";
import ScrollProgress from "./ScrollProgress";
import FabStack from "./FabStack";
import ContactModal from "./ContactModal";

export default function SiteChrome({ children }: { children: React.ReactNode }) {
  return (
    <ContactProvider>
      <ScrollProgress />
      <Navbar />
      {children}
      <FabStack />
      <ContactModal />
    </ContactProvider>
  );
}
