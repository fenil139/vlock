"use client";

import { createContext, useContext } from "react";

export type SessionUser = {
  id: string;
  name: string;
  email: string;
  role: string;
  avatar?: string | null;
  company?: string | null;
};

export const SessionContext = createContext<{ user: SessionUser | null; reload: () => void }>({
  user: null,
  reload: () => {},
});

export function useSession() {
  return useContext(SessionContext);
}

export async function fetchMe(): Promise<SessionUser | null> {
  try {
    const res = await fetch("/api/auth/me", { cache: "no-store" });
    if (!res.ok) return null;
    const data = await res.json();
    return data.user ?? null;
  } catch {
    return null;
  }
}
