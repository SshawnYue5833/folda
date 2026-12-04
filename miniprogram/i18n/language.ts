import { Locale } from '../models/index';

export const SUPPORTED_LOCALES: Locale[] = ['zh-CN', 'en', 'ja'];
export const DEFAULT_LOCALE: Locale = 'zh-CN';

export interface LocaleMeta {
  id: Locale;
  nativeName: string;
  intlLocale: string;
  shortLabel: string;
}

/**
 * The product order is intentional: Simplified Chinese, English, Japanese.
 * Never sort this list alphabetically.
 */
export const LOCALE_META: LocaleMeta[] = [
  { id: 'zh-CN', nativeName: '简体中文', intlLocale: 'zh-CN', shortLabel: '中' },
  { id: 'en', nativeName: 'English', intlLocale: 'en', shortLabel: 'EN' },
  { id: 'ja', nativeName: '日本語', intlLocale: 'ja-JP', shortLabel: '日' },
];

export function isLocale(value: unknown): value is Locale {
  return typeof value === 'string' && SUPPORTED_LOCALES.indexOf(value as Locale) !== -1;
}

/**
 * Maps a WeChat/system language code to a supported Folda locale.
 * Unsupported languages intentionally fall back to Simplified Chinese.
 */
export function normalizeLocale(language?: string | null): Locale | null {
  if (!language) return null;
  const value = String(language).trim().toLowerCase().replace(/_/g, '-');
  if (!value) return null;
  if (value === 'zh' || value.indexOf('zh-') === 0) return 'zh-CN';
  if (value === 'en' || value.indexOf('en-') === 0) return 'en';
  if (value === 'ja' || value.indexOf('ja-') === 0) return 'ja';
  return null;
}

export function detectLocaleFromSystem(language?: string | null): Locale {
  return normalizeLocale(language) || DEFAULT_LOCALE;
}

export function getLocaleMeta(locale: Locale): LocaleMeta {
  return LOCALE_META.find((item) => item.id === locale) || LOCALE_META[0];
}

export function getIntlLocale(locale: Locale): string {
  return getLocaleMeta(locale).intlLocale;
}
