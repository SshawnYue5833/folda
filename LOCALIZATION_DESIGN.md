# Folda — Localization Design

## 1. Supported languages and order

Exactly three locales are supported:

| Order | Locale | Native name | Intl locale |
| --- | --- | --- | --- |
| 1 | `zh-CN` | 简体中文 | `zh-CN` |
| 2 | `en` | English | `en` |
| 3 | `ja` | 日本語 | `ja-JP` |

The order is fixed by `LOCALE_META` and is always used in Settings → Language. It is not alphabetical and must not be sorted.

## 2. Language detection

On first launch, `initI18n` checks local storage for a previously selected locale. If none exists, it reads the WeChat/system language through `wx.getAppBaseInfo().language` (falling back to `wx.getSystemInfoSync().language`), maps it via `normalizeLocale`, and persists the result.

Mapping:

- anything beginning `zh` → `zh-CN`
- anything beginning `en` → `en`
- anything beginning `ja` → `ja`
- unsupported or missing → `zh-CN` fallback

A detected locale is persisted immediately. A manual selection overwrites it and always wins on later launches.

## 3. Immediate switching

Settings → Language calls `setLocale(locale)`, which:

1. updates the in-memory locale;
2. persists `folda.locale.v1`;
3. bumps `getApp().globalData.localeVersion`;
4. notifies subscribers.

The Settings page rebuilds its own labels immediately, including the custom app header title and section labels. Custom tab labels are read by `custom-tab-bar.refresh()` when each tab page next appears. This avoids a restart and avoids showing stale labels on other tabs.

A change of interface language never touches entry text, titles, tags, mood records, media, or AI output.

## 4. Translation architecture

```
miniprogram/i18n/
├─ index.ts          initI18n, setLocale, getCurrentLocale, t, moodLabel
├─ language.ts       locale metadata, supported order, detection/fallback
├─ types.ts
└─ locales/
   ├─ zh-CN.ts       complete catalog
   ├─ en.ts          complete catalog
   └─ ja.ts          complete catalog
```

All catalogs are flat maps of stable keys. Example:

```ts
'diary.noEntriesTitle': '这一天还很安静',
'diary.noEntriesBody': '记录一点此刻，日后它会成为一份温柔的礼物。',
```

Runtime lookup:

```ts
t('common.entryCount', { count: 3 })
// "3 篇日记" / "3 entries" / "3件の日記"
```

If a key is missing in the active locale, English and then Simplified Chinese are fallbacks; in development, key parity tests prevent missing keys from shipping. Interpolation replaces `{name}` tokens and preserves unknown tokens.

## 5. Coverage rules

All user-facing text is sourced from catalogs:

- page headers and custom navigation labels;
- tab labels;
- buttons, chips, dialogs, toasts and validation;
- empty states, placeholders and accessibility labels;
- mood labels and intensity labels;
- calendar months/weekdays and selected-date labels;
- source labels such as manual/AI mood;
- counts and interpolated phrases;
- memory/storage/export language;
- privacy, permissions, limitations and safety copy.

WXML pages do not contain hardcoded user-facing display strings. Pages build localized view-model fields (`ui`, prepared lists, labels) in TypeScript and bind those to WXML. This also keeps component rendering predictable.

## 6. Date and number formatting

`utils/dates.ts` provides explicit formatters rather than relying on platform-dependent `toLocaleDateString` output:

- **Simplified Chinese:** `2026年十一月`, `11月30日 · 星期一`, 24-hour time
- **English:** `November 2026`, `Monday, November 30`, 12-hour AM/PM time
- **Japanese:** `2026年11月`, `11月30日（月）`, 24-hour time
- Week starts Monday for the calendar; localized weekday initials/short labels are used.
- Relative labels (Today/Yesterday) come from translation keys.
- Storage sizes use localized number formatting with B/KB/MB/GB units.
- Duration uses a stable `m:ss` format independent of language.

The month title uses a locale-specific month name array (Chinese “十一月” intentionally reads naturally in the editorial design).

## 7. Diary content is separate from interface language

- User content is stored exactly as entered and never translated.
- Changing language only changes surrounding UI.
- Searching does not translate content.
- AI output separately selects a response language.
- Demo content is seeded in the detected language at first seed time, then remains fixed like user content.

Validated in the simulator: an English entry remained English while the interface was switched to Chinese and Japanese.

Theme names and the new-entry celebration copy are fully translated in all three catalogs. Theme labels use the order Marker, Clay, Tide, Lilac, Honey in the active interface language; theme choices never alter diary content.

## 8. AI response language policy

Settings offers:

- Auto (follow entry or interface language)
- 简体中文
- English
- 日本語

When generating:

1. an explicit AI language selection wins;
2. otherwise, the mock service detects CJK kana/Han/Latin content to choose Japanese, Chinese, or English;
3. otherwise, it uses the current interface language.

The AI analysis card displays the language used for the response. An AI revision keeps the user's original content language; only explanatory/generated copy changes with the AI language setting.

## 9. Layout and typography for each language

- Typefaces use platform system fonts with CJK fallbacks and a serif display stack for titles.
- Component labels use max-width, overflow and ellipsis where appropriate.
- Japanese tab labels are short enough for the 4-column tab bar: 日記 / こころ / 気づき / マイページ.
- Japanese settings/profile labels were reviewed in simulator screenshots for clipping and line wrapping.
- Mood card labels allow ellipsis and use small, controlled sizes; all nine labels fit in three columns.
- Buttons use flexible widths and wrapping rather than fixed text widths.
- Long English and Japanese entry titles wrap; primary titles use `word-break`.
- Dates avoid forced fixed widths except in dense search rows.

## 10. Language list interaction

Settings shows native names, never translated names:

1. 简体中文
2. English
3. 日本語

The selected row uses a highlighter-yellow background and a check icon. Selecting a row applies immediately and shows a localized “Language changed” toast. No restart is needed.

## 11. Testing

Unit tests verify:

- supported locale order and native names;
- mapping of regional codes and unsupported-language fallback;
- exact key parity across all three catalogs;
- placeholder parity across all languages;
- all statically referenced translation keys exist;
- no emoji in mood labels;
- interpolation and unknown-key fallback.

Simulator tests verify:

- first render in the system language (English in the test environment);
- manual switch to Simplified Chinese;
- immediate re-render of Settings, custom header and tab labels;
- switch to Japanese and layout inspection;
- return to English;
- persistence across `reLaunch` and a full project close/reopen;
- diary content remaining unchanged through language switches.

Screenshots are stored in `e2e-shots/11-settings-zh.png`, `12-diary-zh.png`, `13-settings-ja.png`, `14-diary-ja.png`, `130-settings-check.png`, and `170-restart-zh.png` (language restart verification).

## 12. Adding or changing translations

1. Add the key to all three catalogs in the same change.
2. Preserve placeholder names exactly.
3. Run `npm test` to enforce key/placeholder parity and static usage.
4. Check the longest language (Japanese) in the simulator for clipping.
5. Never place diary content strings into catalogs unless they are UI/assistant copy.
6. Do not translate user-generated content.

## 13. Known localization limitations

- WeChat platform permission dialogs and DevTools chrome are outside the Mini Program's localization control. App-level guidance around them is localized.
- WeChat's font-size/accessibility scaling may alter tight layouts; hardware testing with enlarged system fonts is still required.
- AI/test-account/DevTools UI language is not part of the product UI.
- The mock AI's keyword set is intentionally modest and not a language classification system.
