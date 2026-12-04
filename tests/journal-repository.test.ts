import test from 'node:test';
import assert from 'node:assert/strict';
import { installWxMock } from './helpers/mock-wx';
import { LocalJournalRepository } from '../miniprogram/services/journal-repository';

function input(overrides: Record<string, unknown> = {}) {
  return {
    title: 'Morning',
    content: 'Coffee by the river.',
    diaryDate: '2026-11-30',
    diaryTime: '2026-11-30T07:40:00.000Z',
    tags: ['morning', 'coffee'],
    favorite: false,
    media: [],
    ...overrides,
  };
}

test('journal create, update, sort and count', () => {
  installWxMock();
  const repo = new LocalJournalRepository();
  const later = repo.create(input({ title: 'Evening', diaryTime: '2026-11-30T20:00:00.000Z' }));
  const earlier = repo.create(input({ title: 'Morning', diaryTime: '2026-11-30T07:40:00.000Z' }));
  repo.create(input({ diaryDate: '2026-12-01', diaryTime: '2026-12-01T09:00:00.000Z' }));
  assert.deepEqual(repo.listByDate('2026-11-30').map((entry) => entry.id), [later.id, earlier.id]);
  assert.deepEqual(repo.getDateCounts('2026-11-01', '2026-12-31'), {
    '2026-11-30': 2,
    '2026-12-01': 1,
  });
  const updated = repo.update(earlier.id, { title: 'A slower morning', mood: 'calm' });
  assert.equal(updated?.title, 'A slower morning');
  assert.equal(updated?.mood, 'calm');
  assert.ok(repo.getById(earlier.id)?.updatedAt);
  const favorite = repo.toggleFavorite(earlier.id);
  assert.equal(favorite?.favorite, true);
  const stats = repo.getStats();
  assert.equal(stats.totalEntries, 3);
  assert.equal(stats.writingDays, 2);
  assert.equal(stats.favorites, 1);
});

test('journal search works offline across text and filters', () => {
  installWxMock();
  const repo = new LocalJournalRepository();
  repo.create(input({ title: 'Rain', content: 'I recorded the rain on the window.', tags: ['rain'], mood: 'tired' }));
  repo.create(
    input({
      title: 'Coffee',
      content: 'A book and a flat white.',
      tags: ['coffee', 'reading'],
      favorite: true,
      media: [
        {
          id: 'm1',
          type: 'photo',
          localPath: '/local/photo.jpg',
          createdAt: '2026-11-30T07:40:00.000Z',
        },
      ],
    })
  );
  assert.equal(repo.search('rain').length, 1);
  assert.equal(repo.search('coffee').length, 1);
  assert.equal(repo.search('2026-11').length, 2);
  assert.equal(repo.search('', { favoritesOnly: true }).length, 1);
  assert.equal(repo.search('', { mood: 'tired' }).length, 1);
  assert.equal(repo.search('', { mediaTypes: ['photo'] }).length, 1);
  assert.equal(repo.search('', { dateFrom: '2026-12-01' }).length, 0);
});

test('soft delete, restore and permanent delete maintain state', () => {
  installWxMock();
  const repo = new LocalJournalRepository();
  const entry = repo.create(input());
  const deleted = repo.softDelete(entry.id);
  assert.equal(deleted?.deleted, true);
  assert.ok(deleted?.deletedAt);
  assert.equal(repo.listAll().length, 0);
  assert.equal(repo.listDeleted().length, 1);
  assert.equal(repo.restore(entry.id)?.deleted, false);
  assert.equal(repo.listAll().length, 1);
  const removed = repo.softDelete(entry.id);
  assert.ok(removed);
  const purged = repo.permanentlyDelete(entry.id);
  assert.equal(purged?.id, entry.id);
  assert.equal(repo.getById(entry.id), null);
});

test('drafts persist separately and are cleared with repository data', () => {
  installWxMock();
  const repo = new LocalJournalRepository();
  repo.saveDraft({
    id: 'draft',
    dateKey: '2026-11-30',
    title: 'Unfinished',
    content: 'A beginning.',
    media: [],
    tags: [],
    location: '',
    time: '09:12',
    updatedAt: new Date().toISOString(),
  });
  assert.equal(repo.getDraft()?.title, 'Unfinished');
  repo.clearDraft();
  assert.equal(repo.getDraft(), null);
});

test('referenced media protection follows active, deleted and draft entries', () => {
  installWxMock();
  const repo = new LocalJournalRepository();
  const entry = repo.create(
    input({
      media: [
        {
          id: 'm1',
          type: 'photo',
          localPath: '/local/one.jpg',
          thumbPath: '/local/one-thumb.jpg',
          createdAt: '2026-11-30T07:40:00.000Z',
        },
      ],
    })
  );
  assert.equal(repo.isPathReferenced('/local/one.jpg'), true);
  assert.equal(repo.isPathReferenced('/local/one-thumb.jpg'), true);
  repo.softDelete(entry.id);
  assert.equal(repo.isPathReferenced('/local/one.jpg'), true);
  repo.permanentlyDelete(entry.id);
  assert.equal(repo.isPathReferenced('/local/one.jpg'), false);
});
