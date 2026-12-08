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

### Mood icon style — mandatory

Reference direction: **bold, rounded, monochrome line-art faces**, like the supplied reference.

Rules:

- No emoji, no stickers, no cartoon expressions.
- Consistent 36 × 36 source canvas, rendered at 28–34 CSS px.
- Approximately 2.9 px stroke on the 36 canvas (bold and rounded).
- Round line caps and joins.
- One coherent family.
- Expressions must remain distinguishable at small size.
- Selected state uses a black ink outline and highlighter fill; unselected is muted grey.
- Selected card: highlighter-yellow wash, black border, stronger label.
- Do not assign a unique bright colour to each mood.

Current set:

| Mood | Visual expression |
| --- | --- |
| Happy | smiling eyes + broad smile |
| Excited | bright dot eyes + open smile |
| Calm | relaxed closed eyes + gentle smile |
| Grateful | bold heart with a gentle face |
| Neutral | dot eyes + straight mouth |
| Tired | closed/drooping eyes, under-eye lines, flat mouth |
| Anxious | raised inner brows + wavy mouth |
| Sad | raised inner brows + frown |
| Frustrated | tense brows/eyes + angular frown |

Source SVG is authored in `scripts/generate-assets.mjs`; PNGs live in `miniprogram/assets/moods/`.

## 6. Core screen patterns

### 6.1 Custom header

- Status bar respected; WeChat capsule inset reserved on the right.
- Brand mode: leaf mark + Folda wordmark.
- Stack pages: back + centered localized title.
- Header is fixed; a spacer prevents content underneath.
- Back can be intercepted for unsaved editor work.

### 6.2 Calendar

- Week strip is default to preserve vertical writing space.
- Selected date: highlighter-yellow square, black outline, black number.
- Today: pale blue background/ring when not selected.
- Entry dot only; no counts or content in cells.
- Month view: six-row Monday-first grid, adjacent-month days muted.
- Month title and footer toggle both expand/collapse.
- Horizontal swipe is supported in week view.
- Controls have at least 56 rpx touch areas.
- Don't require a confirm button when selecting a date.

### 6.3 Diary timeline

- Left time column with a thin timeline/leaf dot.
- Card contains mood, title, excerpt, media strip, favourite.
- Diary entry cards are pastel sticky notes with twelve paper/tape combinations; each entry receives a stable pseudo-random style via a hash of its id, with collision resolution so entries on the same day stay distinct (up to twelve). Notes use patterned tape or a metal clip, a curled bottom corner, slight rotation and a soft shadow; titles stay marker, excerpts stay clean sans.
- Media preview capped at three tiles; remainder is a `+N` badge.
- Timeline cards animate in with small staggered rises.
- Empty state uses the custom line-art open-book illustration and a clear CTA.

### 6.4 Floating new entry

- Large circular yellow FAB with a black outline above the tab bar.
- Cream plus icon.
- Sits above safe-area and never covers the active tab labels.
- Additional bottom padding on tab pages.

### 6.5 Editor

- Local-only note at top.
- Date/time sheet, then title/content canvas.
- Dictation is explicitly labelled demo.
- Mood is a 3 × 3 custom selector.
- Media actions: Photos, Camera, Video, Voice, Draw.
- Media grid and audio players.
- Tags/location in a separate details card.
- Save in header and at bottom; autosave draft status is subtle.
- Recording uses a bottom sheet with live timer and bold waveform; tab bar is not present on editor.

### 6.6 Detail

- Editorial article: date/time, large serif title, mood, body, tags, place.
- Media frames: full-width photos, native video with poster, audio player, handwriting with width-following image.
- AI card is visually distinct with sparkle mark and soft highlighter wash.
- AI “compare writing” opens a bottom sheet with original vs revision and explicit apply.
- More actions via a single overflow menu.

### 6.7 Wellbeing

- Gentle check-in card first.
- 9 mood cards, intensity slider, optional note.
- Distribution and history below.
- Reflection/gratitude cards with warm accents.
- Breathing circle animates scale/duration; stop control always available.
- Mood edit uses a bottom sheet; hide the tab bar behind it.
- Disclaimer visible near the end of the page.

### 6.8 Insights

- Segmented week/month toggle.
- Four-stat strip.
- Activity bar chart with quiet green bars.
- Mood “weather” bars: blue for uplift, sun for steady, coral for difficult.
- Recap in a pale highlighter quote card.
- On this day, themes, favourites, year card.
- No judgemental language or diagnoses.

### 6.9 Settings/Profile

- Native language names preserve the required order.
- Check icon marks selected language.
- Future sync/subscription use lock/“Coming soon” treatment.
- Dangerous actions (logout/reset) are separated and confirmed.
- Local data/privacy visible without hunting.

## 6.10 Color themes

Profile includes a five-swatch Color Theme card. Each swatch previews the theme background, primary accent and secondary warm accent; selected state uses a deep accent border, tinted row and check icon. The five palettes are Marker (default), Clay, Tide, Lilac and Honey, all set on white surfaces with bright highlighter accents. Theme changes update page canvas, cards, accent icons, active mood art, tab-bar active icon, and native slider/switch colours. Brand illustrations and the fold mark remain fixed brand elements.

Keep the theme selector in Profile; do not add a second settings source. Selection applies immediately with a light haptic and localized confirmation toast.

## 6.11 New-entry celebration

When a new diary is saved, show a full-viewport confetti shower:

- no card, panel, button or video surface;
- 56 falling confetti pieces across the whole screen, using the active theme accent plus warm festive colors;
- a very large, heavy, centered headline set directly on the background, followed by a quieter muted supporting sentence — the same typographic contrast as the reference design;
- copy sits in the lower third of the screen with generous side margins, rising gently into place;
- subtle full-screen wash and initial light flash;
- tap anywhere to dismiss, or automatic dismissal after about 3.8 seconds.

Default copy: “Congrats on finishing another diary entry!” with “Every entry is a gift you leave for your future self.” beneath it, localized for Chinese and Japanese. The celebration should feel like a light, celebratory layer over the app, not a modal dialog.

## 7. Motion

- Page/card entry: 300–420 ms fade/translate.
- Calendar month view: short fade/rise, not a jarring layout jump.
- Mood selection: 150 ms colour/border/scale response.
- Recording waveform: intentional continuous animation only while recording.
- Breathing: 4 s inhale, 4 s hold, 6 s exhale scale transitions.
- Audio progress updates via native context; no custom heavy loop.
- Respect WeChat/device reduced-motion behavior where possible; CSS includes a reduced-motion media query for the global entry animations.
- Avoid long or blocking animations during save, delete, or AI processing.

## 8. Responsive and safe-area rules

- Design at 750 rpx with a 320–430 CSS px target.
- Use `env(safe-area-inset-bottom)` on tab bar and fixed footers.
- Tab page content has bottom padding so the last card is never hidden.
- Custom nav uses actual status-bar/menu-button metrics.
- Avoid fixed widths on text-heavy controls.
- Test at least a narrow iPhone layout and a taller modern iPhone layout in DevTools.
- Long Japanese labels use wrapping/ellipsis.
- Keyboard: inputs use `cursor-spacing`; editor content scrolls above keyboard.
- Media thumbnails use `aspectFill`; handwriting uses `widthFix` to preserve marks.

## 9. Accessibility

- Every icon-only control has an `aria-label`.
- Tab items have `aria-role="tab"` and selected state.
- Mood cards have label, role and checked state.
- Calendar cells include date, today and entry-count descriptions where feasible.
- Minimum running text size is 18 rpx; tab labels are 24 rpx.
- Selected state is not conveyed by colour alone (border/background/check/dot/label weight).
- Native `switch`, `slider` and `picker` controls are used where appropriate.
- Audio player exposes play/pause labels and seek slider.
- Disclaimer and AI safety copy remain visible/available.

Remaining accessibility work: screen-reader walk-through on a physical device, dynamic font scaling, contrast audit against WCAG, keyboard focus in DevTools, reduced-motion verification.

## 10. Voice and copy

- Calm, specific, non-clinical.
- Avoid “optimise”, “streak pressure”, “diagnose”, “disorder”, “fix yourself”.
- Use invitations: “Would you like to…”, “A little…”, “You can…”
- AI must never claim feelings, therapy, or medical authority.
- Empty states are gentle, never scolding.
- Destructive copy is plain about consequences.
- Use local-language punctuation (Japanese 「」, Chinese “”, English “”).

## 11. Do / don't

### Do

- Use warm paper backgrounds and generous whitespace.
- Let photographs carry emotional weight.
- Keep the mood icons one bold family.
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
- [x] Nine custom mood icons with no emoji.
- [x] Warm, consistent palette across all screens.
- [x] Chinese and Japanese layouts visually inspected.
- [x] Modal layer above tab bar.
- [x] Media detail display for photo, video, audio, handwriting.
- [ ] Physical-device typography/font-scale audit.
- [ ] 320 px device visual audit.
- [ ] Screen-reader audit.
