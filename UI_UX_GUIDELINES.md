# Folda — UI/UX Guidelines

## 1. Brand direction

Folda should feel like a personal memory object: bright paper, black marker ink, highlighter colour, generous margins, and a warm editorial voice. It is not a corporate dashboard, a social feed, or a clinical wellness product.

### Visual pillars

- **Warm paper white and near-black ink** with highlighter yellow as the confident accent.
- **Editorial typography** mixing a humanist serif display voice with a clean system sans for UI.
- **Rounded surfaces** and low-contrast borders rather than heavy drop shadows.
- **Photography-led moments** with calm supporting chrome.
- **One family of bold, rounded line-art icons.**
- **Quiet motion**: short fades and rises, a breathing circle, a recording waveform; nothing playful for its own sake.
- **Personal language** that is gentle, plain, and never diagnostic.

## 2. Color palette

Defined in `miniprogram/styles/themes.wxss` (default values mirrored in `app.wxss`):

| Token | Value | Use |
| --- | --- | --- |
| `--bg` | `#FFFDF4` | app background |
| `--bg-deep` | `#FFF7D1` | secondary background |
| `--card` | `#FFFFFF` | cards and sheets |
| `--card-soft` | `#FFFDF7` | inputs and quiet surfaces |
| `--ink` | `#171717` | primary text and ink outlines |
| `--ink-soft` | `#3D3D3D` | secondary text |
| `--muted` | `#6A6A6A` | captions, metadata |
| `--faint` | `#9A9A9A` | placeholders, low emphasis |
| `--sage` | `#FFD93D` | highlighter fill, indicators, selected day |
| `--sage-deep` | `#171717` | primary buttons, selected labels, card outlines |
| `--sage-deeper` | `#000000` | maximum contrast |
| `--sage-wash` | `#FFF3B0` | selected mood/soft action background |
| `--sage-line` | `#171717` | ink borders |
| `--warm` | `#FF8FA8` | pink highlights and gentle accents |
| `--warm-wash` | `#FFE3EC` | gratitude/gentle accent surfaces |
| `--danger` | `#D93A3F` | destructive actions |
| `--danger-wash` | `#FFE1E2` | destructive soft background |
| `--sky` / `--sky-deep` | `#7ED0B5` / `#1E7A5A` | mint data accent, breathing circle |
| `--sun` / `--sun-deep` | `#FFD93D` / `#8A6410` | highlighter fill, selected dates, energy data |
| `--coral` | `#FF8FA8` | difficult-mood data, pink highlights |
| `--violet` | `#B99CFF` | occasional lavender illustration accent |

Rules:

- White surfaces, near-black text and thick ink outlines carry the page; highlighter fills supply the colour.
- Yellow, pink, mint and lavender rotate across chart bars and stat values; a single mood icon never changes colour.
- Backgrounds are warm paper white with a soft highlighter glow; avoid muddy mid-greys.
- Cards are pure white with a 2 rpx ink border and a hard offset marker shadow, never flat grey.
- Section headers inside cards are highlighter-yellow pills with a 2 rpx ink outline; center them unless the card has a right-side count or action.
- Selection is indicated by tint + border + icon/text weight, not colour alone.

## 3. Typography

### Display

```css
font-family: -apple-system, BlinkMacSystemFont, "PingFang SC",
             "Hiragino Sans GB", "Noto Sans CJK SC", "Microsoft YaHei",
             sans-serif;
font-weight: 800;
```

Use for:

- greeting,
- page title,
- calendar month,
- entry titles,
- section titles,
- reflection prompts,
- empty-state/recap headlines.

Display sizes are large and loose. Do not uppercase CJK display text.

### UI

```css
font-family: -apple-system, BlinkMacSystemFont, "PingFang SC",
             "Hiragino Sans GB", "Noto Sans CJK SC", "Microsoft YaHei",
             sans-serif;
```

Use for controls, metadata, body support text, labels and settings.

### Scale guidance

- Hero display: 42–56 rpx depending on screen/section.
- Entry titles: 31–33 rpx at rest; 56 rpx on detail.
- Body copy: 29–30 rpx with 1.8–1.95 line-height.
- Support text: 20–26 rpx.
- Metadata: 18–22 rpx; nothing in running UI is smaller than 18 rpx.
- Letter spacing is tight on display text, open on overlines/eyebrows.

### Japanese and Chinese

- Avoid ultra-condensed letter spacing.
- Allow wrapping on titles and recap text.
- Use short tab labels for Japanese.
- Fixed-width only for times, counts, and date fragments.

## 4. Spacing, radius, elevation

- Page gutters: 32 rpx.
- Section gaps: 18–36 rpx.
- Card padding: 20–28 rpx.
- Primary radius: 24–32 rpx.
- Buttons and chips: fully rounded (`999rpx`).
- Mood cards: 18–20 rpx.
- Shadows are diffuse and low opacity: `0 8rpx 26rpx rgba(65,73,54,.05)`.
- Borders are 1 rpx at 6–12% opacity.
- Whitespace is a feature; do not fill every vertical gap.

## 5. Iconography

### General UI icons

- Custom PNG derivatives of authored SVG line icons.
- 24 × 24 source viewBox, rounded caps/joins, approximately 1.85 px stroke.
- Muted dark, highlighter, warm, cream and danger variants are generated in `scripts/generate-assets.mjs`.
- Icons sit in soft tinted containers or quiet circular buttons.
- Do not mix unrelated icon families.

### Mood illustration style — mandatory

Reference direction: **flat colored feeling faces** with black ink features, matching the supplied emoji sheet.

Mapping:

- Happy → yellow smile
- Excited → green tongue-out
- Calm → blue closed-eyes smile
- Grateful → pink soft surprised face
- Neutral → muted mauve flat face
- Tired → lavender sleepy face
- Anxious → purple worried face
- Sad → grey-blue tearful face
- Frustrated → orange flat frustrated face

Rules:

- No emoji glyphs; use the generated feeling faces in `assets/feelings/`.
- Consistent 160 px canvas with a black outline, flat pastel fill and simple features.
- One coherent feeling-face family; a mood always uses the same face and color.
- Selected state uses the highlighter tile/border; unselected faces remain full-color.

## 11. Do / don't

### Do

- Use warm paper backgrounds and generous whitespace.
- Let photographs carry emotional weight.
- Keep the feeling-face mood illustrations one bold family.
- Animate softly and briefly.
- Make local-only privacy visible in context.
- Keep destructive actions confirmed.
- Test long Japanese strings.
- Hide tab bar under modal sheets.

### Don't

- Use emoji for moods.
- Use a rainbow for mood categories.
- Add a dashboard of charts and dense stats.
- Use corporate blue/grey admin patterns.
- Put unrelated icon families side by side.
- Hide AI's local/mock nature.
- Trigger AI on save.
- Overwrite original text silently.
- Use generic gradients as the only visual identity.
- Upload or sync anything without explicit consent.

## 12. Visual QA checklist

- [x] Custom brand header and tab bar.
- [x] Calendar week/month states synchronized.
- [x] Diary timeline and media cards.
- [x] Nine custom feeling-face mood illustrations with no emoji glyphs.
- [x] Warm, consistent palette across all screens.
- [x] Chinese and Japanese layouts visually inspected.
- [x] Modal layer above tab bar.
- [x] Media detail display for photo, video, audio, handwriting.
- [ ] Physical-device typography/font-scale audit.
- [ ] 320 px device visual audit.
- [ ] Screen-reader audit.
