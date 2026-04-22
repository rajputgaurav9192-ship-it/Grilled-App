import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { createContext, useContext, useEffect, useState } from "react";

import { isSupabaseConfigured, supabase } from "@/lib/supabase";

type User = { id: string; email: string };

type AuthValue = {
  user: User | null;
  loading: boolean;
  configured: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string) => Promise<void>;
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

  const signIn = async (email: string, password: string) => {
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) throw error;
      if (data.user?.email) setUser({ id: data.user.id, email: data.user.email });
      return;
    }
    const u: User = { id: `local-${email}`, email };
    await AsyncStorage.setItem(LOCAL_KEY, JSON.stringify(u));
    setUser(u);
  };

  const signUp = async (email: string, password: string) => {
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase.auth.signUp({ email, password });
      if (error) throw error;
      if (data.user?.email) setUser({ id: data.user.id, email: data.user.email });
      return;
    }
    const u: User = { id: `local-${email}`, email };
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
    <Ctx.Provider value={{ user, loading, configured: isSupabaseConfigured, signIn, signUp, signOut }}>
      {children}
    </Ctx.Provider>
  );
}

export function useAuth() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useAuth must be used inside AuthProvider");
  return v;
}
