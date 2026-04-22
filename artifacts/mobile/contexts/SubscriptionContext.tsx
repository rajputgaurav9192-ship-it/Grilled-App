import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { createContext, useContext, useEffect, useState, useCallback } from "react";

import { useAuth } from "@/contexts/AuthContext";

export type Tier = "free" | "basic" | "pro";

type SubValue = {
  tier: Tier;
  todayCount: number;
  dailyLimit: number;
  canGenerate: boolean;
  setTier: (t: Tier) => Promise<void>;
  recordGeneration: () => Promise<void>;
};

const Ctx = createContext<SubValue | null>(null);

const LIMITS: Record<Tier, number> = {
  free: 3,
  basic: 7,
  pro: Infinity,
};

function todayKey() {
  const d = new Date();
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
}

export function SubscriptionProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const [tier, setTierState] = useState<Tier>("free");
  const [todayCount, setTodayCount] = useState(0);

  const tierKey = user ? `gilded.tier.${user.id}` : "gilded.tier.guest";
  const usageKey = user ? `gilded.usage.${user.id}` : "gilded.usage.guest";

  useEffect(() => {
    (async () => {
      const t = (await AsyncStorage.getItem(tierKey)) as Tier | null;
      setTierState(t === "pro" || t === "basic" ? t : "free");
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

  const setTier = useCallback(async (t: Tier) => {
    setTierState(t);
    await AsyncStorage.setItem(tierKey, t);
  }, [tierKey]);

  const dailyLimit = LIMITS[tier];
  const canGenerate = tier === "pro" || todayCount < dailyLimit;

  return (
    <Ctx.Provider value={{ tier, todayCount, dailyLimit, canGenerate, setTier, recordGeneration }}>
      {children}
    </Ctx.Provider>
  );
}

export function useSubscription() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useSubscription must be inside SubscriptionProvider");
  return v;
}
