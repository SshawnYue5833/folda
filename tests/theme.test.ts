import test from 'node:test';
import assert from 'node:assert/strict';
import { installWxMock } from './helpers/mock-wx';
import { THEME_IDS } from '../miniprogram/models/index';
import { DEFAULT_THEME, THEME_DEFINITIONS, getActiveTheme, isThemeId } from '../miniprogram/theme/index';
import { LocalSettingsRepository } from '../miniprogram/services/settings-repository';
import zhCN from '../miniprogram/i18n/locales/zh-CN';
import en from '../miniprogram/i18n/locales/en';
import ja from '../miniprogram/i18n/locales/ja';

const catalogs = [zhCN, en, ja];

test('five default themes keep their product order and complete palette metadata', () => {
  assert.deepEqual(THEME_IDS, ['sage', 'clay', 'tide', 'lilac', 'honey']);
  assert.equal(DEFAULT_THEME, 'sage');
  assert.equal(THEME_DEFINITIONS.length, 5);
  assert.deepEqual(
    THEME_DEFINITIONS.map((theme) => theme.id),
    ['sage', 'clay', 'tide', 'lilac', 'honey']
  );
  for (const theme of THEME_DEFINITIONS) {
    assert.ok(theme.accent.match(/^#[0-9a-f]{6}$/i));
    assert.ok(theme.deep.match(/^#[0-9a-f]{6}$/i));
    assert.ok(theme.background.match(/^#[0-9a-f]{6}$/i));
    assert.ok(theme.wash.match(/^#[0-9a-f]{6}$/i));
    assert.ok(theme.labelKey);
  }
});

test('theme label keys exist in all three language catalogs', () => {
  for (const theme of THEME_DEFINITIONS) {
    for (const catalog of catalogs) {
      assert.ok(catalog[theme.labelKey], `missing ${theme.labelKey}`);
    }
  }
});

test('settings repository defaults to sage and persists a selected theme', () => {
  installWxMock();
  const settings = new LocalSettingsRepository();
  assert.equal(settings.get().theme, 'sage');
  assert.equal(getActiveTheme(), 'sage');
  settings.update({ theme: 'tide' });
  assert.equal(settings.get().theme, 'tide');
  assert.equal(getActiveTheme(), 'tide');
  assert.equal(isThemeId('tide'), true);
  assert.equal(isThemeId('midnight'), false);
  assert.equal(isThemeId(undefined), false);
  settings.update({ theme: 'invalid' as any });
  assert.equal(settings.get().theme, 'sage');
});
