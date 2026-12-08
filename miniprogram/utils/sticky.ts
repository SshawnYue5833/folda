export const STICKY_STYLE_COUNT = 12;

/** Stable pseudo-random seed so an entry keeps the same note across renders. */
function seed(id: string): number {
  let hash = 2166136261;
  for (let index = 0; index < id.length; index += 1) {
    hash ^= id.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

/**
 * Picks a pseudo-random sticky-note style per entry and avoids repeats while
 * styles remain available. Falls back to reuse only past STICKY_STYLE_COUNT.
 */
export function assignStickyStyles(ids: string[]): number[] {
  const used = new Set<number>();
  return ids.map((id) => {
    let style = seed(id) % STICKY_STYLE_COUNT;
    let attempts = 0;
    while (used.has(style) && attempts < STICKY_STYLE_COUNT) {
      style = (style + 1) % STICKY_STYLE_COUNT;
      attempts += 1;
    }
    used.add(style);
    return style;
  });
}
