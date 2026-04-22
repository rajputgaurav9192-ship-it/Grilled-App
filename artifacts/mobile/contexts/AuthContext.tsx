import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { createContext, useContext, useEffect, useState } from "react";

import { isSupabaseConfigured, supabase, supabaseUrlHost } from "@/lib/supabase";

type User = { id: string; email: string };

type AuthValue = {
  user: User | null;
  loading: boolean;
  configured: boolean;
  supabaseHost: string;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string) => Promise<void>;
  signInLocal: (email: string) => Promise<void>;
  signOut: () => Promise<void>;
};

const Ctx = createContext<AuthValue | null>(null);
const LOCAL_KEY = "gilded.localUser";

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      if (isSupabaseConfigured && supabase) {
        const { data } = await supabase.auth.getSession();
        const s = data.session;
        if (s?.user?.email) setUser({ id: s.user.id, email: s.user.email });
        const sub = supabase.auth.onAuthStateChange((_e, sess) => {
          if (sess?.user?.email) setUser({ id: sess.user.id, email: sess.user.email });
          else setUser(null);
        });
        setLoading(false);
        return () => sub.data.subscription.unsubscribe();
      } else {
        const raw = await AsyncStorage.getItem(LOCAL_KEY);
        if (raw) setUser(JSON.parse(raw));
        setLoading(false);
      }
    })();
  }, []);

  const wrapNetErr = (e: any) => {
    const msg = String(e?.message ?? e ?? "");
    if (msg.toLowerCase().includes("network")) {
      return new Error(
        `Cannot reach Supabase at ${supabaseUrlHost || "(unset)"}. Check your EXPO_PUBLIC_SUPABASE_URL secret, or use Continue without account below.`,
      );
    }
    return e instanceof Error ? e : new Error(msg);
  };

  const signIn = async (email: string, password: string) => {
    if (isSupabaseConfigured && supabase) {
      try {
        const { data, error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        if (data.user?.email) setUser({ id: data.user.id, email: data.user.email });
      } catch (e) {
        throw wrapNetErr(e);
      }
      return;
    }
    const u: User = { id: `local-${email}`, email };
    await AsyncStorage.setItem(LOCAL_KEY, JSON.stringify(u));
    setUser(u);
  };

  const signUp = async (email: string, password: string) => {
    if (isSupabaseConfigured && supabase) {
      try {
        const { data, error } = await supabase.auth.signUp({ email, password });
        if (error) throw error;
        if (data.user?.email) setUser({ id: data.user.id, email: data.user.email });
      } catch (e) {
        throw wrapNetErr(e);
      }
      return;
    }
    const u: User = { id: `local-${email}`, email };
    await AsyncStorage.setItem(LOCAL_KEY, JSON.stringify(u));
    setUser(u);
  };

  const signInLocal = async (email: string) => {
    const e = email.trim() || "guest@gilded.app";
    const u: User = { id: `local-${e}`, email: e };
    await AsyncStorage.setItem(LOCAL_KEY, JSON.stringify(u));
    setUser(u);
  };

  const signOut = async () => {
    if (isSupabaseConfigured && supabase) {
      await supabase.auth.signOut();
    }
    await AsyncStorage.removeItem(LOCAL_KEY);
    setUser(null);
  };

  return (
    <Ctx.Provider value={{ user, loading, configured: isSupabaseConfigured, supabaseHost: supabaseUrlHost, signIn, signUp, signInLocal, signOut }}>
      {children}
    </Ctx.Provider>
  );
}

export function useAuth() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useAuth must be used inside AuthProvider");
  return v;
}
