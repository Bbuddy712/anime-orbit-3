"use client";

import { useEffect, useState } from "react";
import type { Session, User } from "@supabase/supabase-js";
import { getSession, onAuthStateChange } from "@/integrations/supabase/auth-helpers";

export function useSupabaseAuth() {
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    let active = true;

    const load = async () => {
      const currentSession = await getSession();
      if (!active) return;
      setSession(currentSession);
      setUser(currentSession?.user ?? null);
    };

    load();

    const subscription = onAuthStateChange((session) => {
      if (!active) return;
      setSession(session);
      setUser(session?.user ?? null);
    });

    return () => {
      active = false;
      subscription?.unsubscribe?.();
    };
  }, []);

  return { session, user };
}
