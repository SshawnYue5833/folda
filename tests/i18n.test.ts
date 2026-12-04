import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import zhCN from '../miniprogram/i18n/locales/zh-CN';
import en from '../miniprogram/i18n/locales/en';
import ja from '../miniprogram/i18n/locales/ja';
import {
  LOCALE_META,
  SUPPORTED_LOCALES,
  detectLocaleFromSystem,
  normalizeLocale,
} from '../miniprogram/i18n/language';
import { translate } from '../miniprogram/i18n/index';

const catalogs = { 'zh-CN': zhCN, en, ja } as const;

test('supported languages are in the required product order', () => {
  assert.deepEqual(SUPPORTED_LOCALES, ['zh-CN', 'en', 'ja']);
  assert.deepEqual(
    LOCALE_META.map((item) => item.nativeName),
    ['简体中文', 'English', '日本語']
  );
  assert.deepEqual(
    LOCALE_META.map((item) => item.intlLocale),
    ['zh-CN', 'en', 'ja-JP']
  );
});

test('system language mapping supports regions and falls back to Simplified Chinese', () => {
  assert.equal(normalizeLocale('zh_CN'), 'zh-CN');
  assert.equal(normalizeLocale('zh-Hans'), 'zh-CN');
  assert.equal(normalizeLocale('en-US'), 'en');
  assert.equal(normalizeLocale('ja-JP'), 'ja');
  assert.equal(normalizeLocale('fr-FR'), null);
  assert.equal(detectLocaleFromSystem('fr-FR'), 'zh-CN');
  assert.equal(detectLocaleFromSystem(''), 'zh-CN');
});

test('all three catalogs contain exactly the same keys', () => {
  const base = Object.keys(zhCN).sort();
  const enKeys = Object.keys(en).sort();
  const jaKeys = Object.keys(ja).sort();
  const missingEn = base.filter((key) => !(key in en));
  const missingJa = base.filter((key) => !(key in ja));
  const extraEn = enKeys.filter((key) => !(key in zhCN));
  const extraJa = jaKeys.filter((key) => !(key in zhCN));
  assert.deepEqual(missingEn, [], 'English must not miss translation keys');
  assert.deepEqual(missingJa, [], 'Japanese must not miss translation keys');
  assert.deepEqual(extraEn, [], 'English must not have keys absent from zh-CN');
  assert.deepEqual(extraJa, [], 'Japanese must not have keys absent from zh-CN');
  assert.ok(base.length > 300, 'catalog should cover the full application');
});

test('translation placeholders match across every language', () => {
  const placeholders = (value: string) =>
    Array.from(value.matchAll(/\{(\w+)\}/g))
      .map((match) => match[1])
      .sort();
  for (const key of Object.keys(zhCN)) {
    assert.deepEqual(
      placeholders(en[key] || ''),
      placeholders(zhCN[key]),
      `English placeholder mismatch for ${key}`
    );
    assert.deepEqual(
      placeholders(ja[key] || ''),
      placeholders(zhCN[key]),
      `Japanese placeholder mismatch for ${key}`
    );
  }
});

test('every explicit t() key used in application source exists in every catalog', () => {
  const files: string[] = [];
  const walk = (dir: string) => {
    for (const name of readdirSync(dir)) {
      const path = join(dir, name);
      const stat = statSync(path);
      if (stat.isDirectory()) walk(path);
      else if (name.endsWith('.ts') && path.indexOf('i18n') === -1) files.push(path);
    }
  };
  walk(join(process.cwd(), 'miniprogram'));
  const keys = new Set<string>();
  for (const file of files) {
    const source = readFileSync(file, 'utf8');
    for (const match of source.matchAll(/\bt\(\s*['"]([^'"]+)['"]/g)) keys.add(match[1]);
    for (const match of source.matchAll(/\btranslate\(\s*[^,]+,\s*['"]([^'"]+)['"]/g)) keys.add(match[1]);
  }
  const missing: Array<{ key: string; locales: string[] }> = [];
  for (const key of Array.from(keys).sort()) {
    const absent = Object.entries(catalogs)
      .filter(([, catalog]) => !(key in catalog))
      .map(([locale]) => locale);
    if (absent.length) missing.push({ key, locales: absent });
  }
  assert.deepEqual(missing, [], 'all statically referenced translation keys must exist');
});

test('mood labels contain no emoji in any language', () => {
  const emoji = /[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}]/u;
  for (const [locale, catalog] of Object.entries(catalogs)) {
    for (let index = 1; index <= 5; index += 1) {
      assert.equal(emoji.test(catalog[`moods.intensity${index}`]), false, `${locale} intensity emoji`);
    }
    for (const mood of ['happy', 'excited', 'calm', 'grateful', 'neutral', 'tired', 'anxious', 'sad', 'frustrated']) {
      assert.equal(emoji.test(catalog[`moods.${mood}`]), false, `${locale} ${mood} emoji`);
    }
  }
});

test('translate interpolates params and falls back predictably', () => {
  assert.equal(translate('en', 'common.entryCount', { count: 3 }), '3 entries');
  assert.equal(translate('zh-CN', 'common.entryCount', { count: 3 }), '3 篇日记');
  assert.equal(translate('ja', 'common.entryCount', { count: 3 }), '3件の日記');
  assert.equal(translate('en', 'unknown.key'), 'unknown.key');
});
