import automator from 'miniprogram-automator';

const mp = await automator.connect({ wsEndpoint: 'ws://127.0.0.1:9420' });
const data = await mp.evaluate(function () {
  const journal = JSON.parse(wx.getStorageSync('folda.journal.v1') || '[]');
  const moods = JSON.parse(wx.getStorageSync('folda.moods.v1') || '[]');
  const draft = wx.getStorageSync('folda.draft.v1');
  const tests = journal.filter(function (entry) { return /Celebration|Fullscreen|E2E|Draft restoration/.test((entry.title || '') + ' ' + (entry.content || '')); });
  return {
    tests: tests.map(function (entry) { return { id: entry.id, title: entry.title, content: (entry.content || '').slice(0, 60), deleted: entry.deleted, date: entry.diaryDate }; }),
    entries: journal.map(function (entry) {
      return {
        id: entry.id,
        title: entry.title,
        content: (entry.content || '').slice(0, 100),
        diaryDate: entry.diaryDate,
        deleted: entry.deleted,
        deletedAt: entry.deletedAt,
      };
    }),
    moods: moods.map(function (mood) {
      return { id: mood.id, date: mood.date, mood: mood.mood, note: mood.note, source: mood.source, entryId: mood.entryId };
    }),
    draft: draft ? String(draft).slice(0, 250) : null,
  };
});
console.log(JSON.stringify(data, null, 2));
mp.disconnect();
