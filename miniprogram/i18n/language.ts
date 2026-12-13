import type { Locale } from "./types";

const KEY = "folda_locale";
const SUPPORTED: Locale[] = ["zh-CN", "en"];

let current: Locale = "zh-CN";
let version = 0;

export function getLocale(): Locale {
  return current;
}

export function setLocale(l: Locale): void {
  if (!SUPPORTED.includes(l)) l = "zh-CN";
  if (l !== current) version += 1;
  current = l;
  try {
    wx.setStorageSync(KEY, l);
  } catch (e) {
    /* storage may fail; keep in-memory value */
  }
}

export function getLocaleVersion(): number {
  return version;
}

/** First launch: detect system language, map to supported locale, persist. */
export function detectLocale(): Locale {
  try {
    const stored = wx.getStorageSync(KEY);
    if (stored === "zh-CN" || stored === "en") return stored;
  } catch (e) {
    /* fall through to detection */
  }
  let detected = "";
  try {
    const app = wx.getAppBaseInfo ? wx.getAppBaseInfo() : wx.getSystemInfoSync();
    detected = (app.language || "").toLowerCase();
  } catch (e) {
    detected = "";
  }
  const mapped: Locale = detected.startsWith("zh") ? "zh-CN" : detected.startsWith("en") ? "en" : "zh-CN";
  setLocale(mapped);
  return mapped;
}

export function isSupported(l: string): l is Locale {
  return SUPPORTED.includes(l as Locale);
}
