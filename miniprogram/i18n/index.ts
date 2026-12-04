import { Locale, MoodId } from '../models/index';
import zhCN from './locales/zh-CN';
import en from './locales/en';
import ja from './locales/ja';
import { TranslationCatalog, TranslationParams } from './types';
import {
  DEFAULT_LOCALE,
  LOCALE_META,
  detectLocaleFromSystem,
  getLocaleMeta,
  isLocale,
} from './language';

const CATALOGS: Record<Locale, TranslationCatalog> = {
  'zh-CN': zhCN,
  en,
  ja,
};

const LOCALE_STORAGE_KEY = 'folda.locale.v1';
let currentLocale: Locale = DEFAULT_LOCALE;
let initialized = false;
const listeners: Array<(locale: Locale) => void> = [];

function readStoredLocale(): Locale | null {
  try {
    const stored = wx.getStorageSync(LOCALE_STORAGE_KEY);
    return isLocale(stored) ? stored : null;
  } catch (error) {
    return null;
  }
}

function persistLocale(locale: Locale): void {
  try {
    wx.setStorageSync(LOCALE_STORAGE_KEY, locale);
  } catch (error) {
    // Language still applies for this session if the local store is unavailable.
  }
}

function readSystemLanguage(): string | null {
  try {
    if (wx.getAppBaseInfo) {
      return wx.getAppBaseInfo().language || null;
    }
    return wx.getSystemInfoSync().language || null;
  } catch (error) {
    return null;
  }
}

export function initI18n(): Locale {
  if (initialized) return currentLocale;
  const stored = readStoredLocale();
  currentLocale = stored || detectLocaleFromSystem(readSystemLanguage());
  persistLocale(currentLocale);
  initialized = true;
  return currentLocale;
}

export function getCurrentLocale(): Locale {
  if (!initialized) {
    initI18n();
  }
  return currentLocale;
}

export function setLocale(locale: Locale, options?: { silent?: boolean }): void {
  if (!isLocale(locale)) return;
  currentLocale = locale;
  initialized = true;
  persistLocale(locale);
  try {
    const app = getApp<IAppOption>();
    if (app && app.globalData) {
      app.globalData.localeVersion = (app.globalData.localeVersion || 0) + 1;
    }
  } catch (error) {
    // The app may not be ready during early boot.
  }
  if (!options || !options.silent) {
    listeners.slice().forEach((listener) => {
      try {
        listener(locale);
      } catch (error) {
        // A single page listener should not stop the language change.
      }
    });
  }
}

export function subscribeLocale(listener: (locale: Locale) => void): () => void {
  listeners.push(listener);
  return () => {
    const index = listeners.indexOf(listener);
    if (index >= 0) listeners.splice(index, 1);
  };
}

export function translate(locale: Locale, key: string, params?: TranslationParams): string {
  const primary = CATALOGS[locale] || CATALOGS[DEFAULT_LOCALE];
  let template = primary[key];
  if (template === undefined) {
    template = CATALOGS.en[key] !== undefined ? CATALOGS.en[key] : CATALOGS[DEFAULT_LOCALE][key];
  }
  if (template === undefined) return key;
  if (!params) return template;
  return template.replace(/\{(\w+)\}/g, (match, token) => {
    const value = params[token];
    return value === undefined || value === null ? match : String(value);
  });
}

export function t(key: string, params?: TranslationParams): string {
  return translate(getCurrentLocale(), key, params);
}

export function moodLabel(mood: MoodId, locale?: Locale): string {
  return translate(locale || getCurrentLocale(), `moods.${mood}`);
}

export function intensityLabel(intensity: number): string {
  const safe = Math.max(1, Math.min(5, Math.round(intensity || 1)));
  return t(`moods.intensity${safe}`);
}

export function entryCountLabel(count: number): string {
  return count === 1 ? t('common.entryCountOne') : t('common.entryCount', { count });
}

export function photoCountLabel(count: number): string {
  return t('insights.photos', { count });
}

export function getLocaleNativeName(locale: Locale): string {
  return getLocaleMeta(locale).nativeName;
}

export function getSupportedLocaleOptions() {
  return LOCALE_META.map((meta) => ({
    ...meta,
    selected: meta.id === currentLocale,
  }));
}

export { CATALOGS, LOCALE_META, getLocaleMeta, isLocale };
