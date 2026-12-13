# Folda — 本地化设计 / Localization Design

## 支持语言（仅两种）

1. 简体中文（`zh-CN`）
2. English（`en`）

**日语已被移除**：无 `ja.ts` 词典、无语言选项、无日语测试项。

## 架构

```
miniprogram/i18n/
├── types.ts          # Locale 类型 + Dict 全量键类型
├── language.ts       # current/currentVersion、detectLocale()、setLocale()、持久化(folda_locale)
└── index.ts          # initLocale()、t()（返回当前语言字典）、changeLocale()
```

- 词典 `Dict` 为**全键强类型**（i18n/types.ts），zh-CN 与 en 均必须实现全部键，缺键直接编译报错。
- 页面/组件在 `onShow`/`attached` 时取 `t()` 写入 data；WXML 一律引用 `t.xxx`，**无硬编码文案**。

## 首次启动检测

1. 读 storage `folda_locale` —— 已有手动选择则直接使用（**手动选择优先**）。
2. 否则 `wx.getAppBaseInfo().language`（兼容 `getSystemInfoSync`）小写化：
   - `zh*` → `zh-CN`
   - `en*` → `en`
   - 其它/空 → 默认 `zh-CN`
3. 检测结果写入 storage 持久化。

## 切换与持久化

- 入口 1：欢迎页语言切换；入口 2：我的 → 设置 → 语言（顺序固定：简体中文 → English）。
- `changeLocale()` 立即更新内存 + storage；所有 Tab 页 `onShow` 都会重取词典与 locale，切换返回后即时生效，无需重启。
- 语言切换**永不**修改用户日记正文。

## 日期 / 数字 / 大小

- `utils/dates.ts`：`monthTitle`（"2026年12月" / "Dec 2026"）、`fullDate`（含星期）、`relativeDay`（今天/昨天/N天前）、`weekdays/months` 取自词典；容量 `formatSize` 自适应 B/KB/MB。

## AI 回复语言

`aiResponseLocalePref`：auto（跟随界面语言）→ 显式选择 zh-CN / en。
