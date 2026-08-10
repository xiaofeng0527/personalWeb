"use client";

import { createContext, useCallback, useContext, useState } from "react";

interface ContactCtx {
  open: boolean;
  openContact: () => void;
  closeContact: () => void;
}

const Ctx = createContext<ContactCtx | null>(null);

export function ContactProvider({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const openContact = () => setOpen(true);
  const closeContact = () => setOpen(false);
  return (
    <Ctx.Provider value={{ open, openContact, closeContact }}>
      {children}
    </Ctx.Provider>
  );
}

export function useContact() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useContact must be used within ContactProvider");
  return ctx;
}
