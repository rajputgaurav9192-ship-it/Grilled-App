import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Localization from "expo-localization";
import React, { createContext, useContext, useEffect, useState } from "react";

import {
  detectLang,
  translations,
  type LangCode,
  SUPPORTED_LANGS,
} from "@/lib/translations";

type I18nValue = {
  lang: LangCode;
  setLang: (l: LangCode) => Promise<void>;
  t: (k: string, vars?: Record<string, string | number>) => string;
  locale: string;
  ready: boolean;
};

const Ctx = createContext<I18nValue | null>(null);
const STORAGE_KEY = "gilded.lang";

export function I18nProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<LangCode>("en");
  const [ready, setReady] = useState(false);
  const locale = Localization.getLocales()[0]?.languageTag ?? "en-US";

  useEffect(() => {
    (async () => {
      const stored = (await AsyncStorage.getItem(STORAGE_KEY)) as LangCode | null;
      if (stored && SUPPORTED_LANGS.find((l) => l.code === stored)) {
        setLangState(stored);
      } else {
        setLangState(detectLang(locale));
      }
      setReady(true);
    })();
  }, [locale]);

  const setLang = async (l: LangCode) => {
    setLangState(l);
    await AsyncStorage.setItem(STORAGE_KEY, l);
  };

  const t = (k: string, vars?: Record<string, string | number>): string => {
    const dict = translations[lang] ?? translations.en;
    let s = dict[k] ?? translations.en[k] ?? k;
    if (vars) {
      for (const key of Object.keys(vars)) {
        s = s.replace(new RegExp(`\\{${key}\\}`, "g"), String(vars[key]));
      }
    }
    return s;
  };

  return (
    <Ctx.Provider value={{ lang, setLang, t, locale, ready }}>
      {children}
    </Ctx.Provider>
  );
}

export function useI18n() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useI18n must be used inside I18nProvider");
  return v;
}
