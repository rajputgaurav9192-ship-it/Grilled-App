import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { createContext, useContext, useEffect, useState, useCallback } from "react";

import { useAuth } from "@/contexts/AuthContext";

type Tier = "free" | "pro";

type SubValue = {
  tier: Tier;
  todayCount: number;
  dailyLimit: number;
  canGenerate: boolean;
  setPro: () => Promise<void>;
  recordGeneration: () => Promise<void>;
};

const Ctx = createContext<SubValue | null>(null);
const DAILY_LIMIT = 3;

function todayKey() {
  const d = new Date();
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
}

export function SubscriptionProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const [tier, setTier] = useState<Tier>("free");
  const [todayCount, setTodayCount] = useState(0);

  const tierKey = user ? `gilded.tier.${user.id}` : "gilded.tier.guest";
  const usageKey = user ? `gilded.usage.${user.id}` : "gilded.usage.guest";

  useEffect(() => {
    (async () => {
      const t = (await AsyncStorage.getItem(tierKey)) as Tier | null;
      setTier(t === "pro" ? "pro" : "free");
      const raw = await AsyncStorage.getItem(usageKey);
      if (raw) {
        const parsed = JSON.parse(raw) as { day: string; count: number };
        if (parsed.day === todayKey()) setTodayCount(parsed.count);
        else setTodayCount(0);
      } else {
        setTodayCount(0);
      }
    })();
  }, [tierKey, usageKey]);

  const recordGeneration = useCallback(async () => {
    if (tier === "pro") return;
    const next = todayCount + 1;
    setTodayCount(next);
    await AsyncStorage.setItem(usageKey, JSON.stringify({ day: todayKey(), count: next }));
  }, [tier, todayCount, usageKey]);

  const setPro = useCallback(async () => {
    setTier("pro");
    await AsyncStorage.setItem(tierKey, "pro");
  }, [tierKey]);

  const canGenerate = tier === "pro" || todayCount < DAILY_LIMIT;

  return (
    <Ctx.Provider value={{ tier, todayCount, dailyLimit: DAILY_LIMIT, canGenerate, setPro, recordGeneration }}>
      {children}
    </Ctx.Provider>
  );
}

export function useSubscription() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useSubscription must be inside SubscriptionProvider");
  return v;
}
