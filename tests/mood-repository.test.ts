import test from 'node:test';
import assert from 'node:assert/strict';
import { installWxMock } from './helpers/mock-wx';
import { LocalMoodRepository } from '../miniprogram/services/mood-repository';
import { LocalJournalRepository } from '../miniprogram/services/journal-repository';
import { todayKey } from '../miniprogram/utils/dates';

test('mood records support multiple manual entries per day and editing', () => {
  installWxMock();
  const repo = new LocalMoodRepository();
  const date = todayKey();
  const first = repo.add({
    date,
    timestamp: new Date().toISOString(),
    mood: 'calm',
    intensity: 3,
    source: 'manual',
    note: 'A moment of quiet.',
  });
  const second = repo.add({
    date,
    timestamp: new Date().toISOString(),
    mood: 'happy',
    intensity: 4,
    source: 'manual',
  });
  assert.equal(repo.listByDate(date).length, 2);
  const updated = repo.update(first.id, { mood: 'grateful', intensity: 5, note: 'Changed my mind.' });
  assert.equal(updated?.mood, 'grateful');
  assert.equal(updated?.intensity, 5);
  assert.equal(repo.getById(second.id)?.mood, 'happy');
  assert.equal(repo.remove(second.id), true);
  assert.equal(repo.listByDate(date).length, 1);
});

test('AI-inferred mood records remain separate from manual distribution', () => {
  installWxMock();
  const repo = new LocalMoodRepository();
  const date = todayKey();
  repo.add({ date, timestamp: new Date().toISOString(), mood: 'calm', intensity: 3, source: 'manual' });
  repo.add({ date, timestamp: new Date().toISOString(), mood: 'happy', intensity: 3, source: 'ai' });
  const manual = repo.getDistribution(7, false);
  const all = repo.getDistribution(7, true);
  assert.equal(manual.find((item) => item.mood === 'calm')?.count, 1);
  assert.equal(manual.find((item) => item.mood === 'happy')?.count, 0);
  assert.equal(all.find((item) => item.mood === 'happy')?.count, 1);
});

test('entry mood synchronisation does not create duplicates and respects source', () => {
  installWxMock();
  const journal = new LocalJournalRepository();
  const moods = new LocalMoodRepository();
  const entry = journal.create({
    title: 'Mood',
    content: 'A day.',
    diaryDate: todayKey(),
    diaryTime: new Date().toISOString(),
    mood: 'calm',
    moodSource: 'manual',
    moods: undefined,
  } as any);
  const first = moods.upsertEntryMood(entry);
  assert.equal(first?.source, 'manual');
  const updated = journal.update(entry.id, { mood: 'happy' });
  const second = moods.upsertEntryMood(updated!);
  assert.equal(second?.mood, 'happy');
  assert.equal(moods.listByDate(todayKey()).length, 1);
  journal.update(entry.id, { mood: undefined });
  const refreshed = journal.getById(entry.id)!;
  moods.upsertEntryMood(refreshed);
  assert.equal(moods.listByDate(todayKey()).length, 0);
});
