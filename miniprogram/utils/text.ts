import { Locale } from '../models/index';

export function truncate(text: string, maxLength: number): string {
  const value = String(text || '').replace(/\s+/g, ' ').trim();
  if (value.length <= maxLength) return value;
  return `${value.slice(0, Math.max(0, maxLength - 1)).trim()}…`;
}

export function excerpt(text: string, maxLength = 120): string {
  return truncate(text, maxLength);
}

export function stripEmptyLines(text: string): string {
  return String(text || '')
    .split(/\r?\n/)
    .map((line) => line.replace(/[ \t]+$/g, ''))
    .filter((line, index, lines) => line.trim().length > 0 || lines[index - 1]?.trim().length > 0)
    .join('\n')
    .trim();
}

export function parseTags(input: string): string[] {
  const seen: Record<string, boolean> = {};
  return String(input || '')
    .split(/[,，、\n]/)
    .map((tag) => tag.trim().replace(/^#/, '').slice(0, 24))
    .filter((tag) => {
      if (!tag) return false;
      const normalized = tag.toLowerCase();
      if (seen[normalized]) return false;
      seen[normalized] = true;
      return true;
    })
    .slice(0, 12);
}

export function tagsToInput(tags: string[]): string {
  return (tags || []).join('，');
}

export function hashString(value: string): number {
  let hash = 2166136261;
  const text = String(value || '');
  for (let index = 0; index < text.length; index += 1) {
    hash ^= text.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return Math.abs(hash >>> 0);
}

export function detectTextLanguage(text: string): Locale | null {
  const value = String(text || '');
  const japaneseKana = (value.match(/[぀-ヿ]/g) || []).length;
  const han = (value.match(/[一-鿿]/g) || []).length;
  const latin = (value.match(/[A-Za-z]/g) || []).length;
  if (japaneseKana > 1) return 'ja';
  if (han > 0 && latin <= han * 0.3) return 'zh-CN';
  if (latin > 2) return 'en';
  return null;
}

export function countWords(text: string, locale: Locale): number {
  const clean = String(text || '').trim();
  if (!clean) return 0;
  if (locale === 'en') {
    return clean.split(/\s+/).filter(Boolean).length;
  }
  // Chinese and Japanese readers count meaningful characters; ignore whitespace
  // and punctuation for a stable, modest estimate.
  return (clean.replace(/[\s　]/g, '').match(/[\p{L}\p{N}]/gu) || []).length;
}

export function normalizeSearchText(text: string): string {
  return String(text || '')
    .normalize('NFKC')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

export function safeJsonParse<T>(value: unknown, fallback: T): T {
  if (value === null || value === undefined) return fallback;
  if (typeof value !== 'string') return value as T;
  try {
    return JSON.parse(value) as T;
  } catch (error) {
    return fallback;
  }
}
