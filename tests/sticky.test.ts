import test from 'node:test';
import assert from 'node:assert/strict';
import { assignStickyStyles, STICKY_STYLE_COUNT } from '../miniprogram/utils/sticky';

test('sticky styles are stable, in range and unique per day', () => {
  const ids = ['entry-a', 'entry-b', 'entry-c', 'entry-d', 'entry-e'];
  const first = assignStickyStyles(ids);
  assert.deepEqual(assignStickyStyles(ids), first);
  assert.equal(new Set(first).size, ids.length);
  first.forEach((style) => assert.ok(style >= 0 && style < STICKY_STYLE_COUNT));
});

test('sticky styles cover every style before repeating', () => {
  const ids = Array.from({ length: 16 }, (_, index) => `entry-${index}`);
  const styles = assignStickyStyles(ids);
  assert.equal(new Set(styles.slice(0, STICKY_STYLE_COUNT)).size, STICKY_STYLE_COUNT);
  assert.equal(new Set(styles).size, STICKY_STYLE_COUNT);
});
