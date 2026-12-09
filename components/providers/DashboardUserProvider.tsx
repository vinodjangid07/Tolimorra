"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import type { User } from "@supabase/supabase-js";
import { createClient } from "@/utils/supabase/client";

interface DashboardUserContextValue {
  user: User | null;
  authChecked: boolean;
}

const DashboardUserContext = createContext<DashboardUserContextValue | null>(
  null
);

interface DashboardUserProviderProps {
  initialUser: User | null;
  children: React.ReactNode;
}

export function DashboardUserProvider({
  initialUser,
  children,
}: DashboardUserProviderProps) {
  const [user, setUser] = useState<User | null>(initialUser);
  const [authChecked, setAuthChecked] = useState(Boolean(initialUser));

  useEffect(() => {
    const supabase = createClient();
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      const nextUser = session?.user ?? null;
      setUser((prev) =>
        (prev?.id ?? null) === (nextUser?.id ?? null) ? prev : nextUser
      );
      setAuthChecked(true);
    });

    return () => subscription.unsubscribe();
  }, []);

  const value = useMemo(
    () => ({ user, authChecked }),
    [user, authChecked]
  );

  return (
    <DashboardUserContext.Provider value={value}>
      {children}
    </DashboardUserContext.Provider>
  );
}

export function useDashboardUser(): DashboardUserContextValue {
  const ctx = useContext(DashboardUserContext);
  if (!ctx) {
    throw new Error(
      "useDashboardUser must be used within a DashboardUserProvider."
    );
  }
  return ctx;
}
