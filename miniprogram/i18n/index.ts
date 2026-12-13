import type { Dict, Locale } from "./types";
import { zhCN } from "./locales/zh-CN";
import { en } from "./locales/en";
import { detectLocale, getLocale, getLocaleVersion, setLocale } from "./language";

const DICTS: Record<Locale, Dict> = {
  "zh-CN": zhCN,
  en,
};

export function initLocale(): Promise<void> {
  return new Promise((resolve) => {
    // getAppBaseInfo may be async-safe enough; wrap to guard odd runtimes
    try {
      detectLocale();
    } catch (e) {
      setLocale("zh-CN");
    }
    resolve();
  });
}

export function t(): Dict {
  return DICTS[getLocale()];
}

export function tLocale(): Locale {
  return getLocale();
}

export function localeVersion(): number {
  return getLocaleVersion();
}

export function changeLocale(l: Locale): number {
  setLocale(l);
  return getLocaleVersion();
}

export type { Dict, Locale };
export { zhCN, en };
