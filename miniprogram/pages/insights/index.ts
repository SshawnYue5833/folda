import { container } from '../../services/container';
import { getCurrentLocale, moodLabel, t } from '../../i18n/index';
import { JournalEntry, Locale, MOOD_SENTIMENT, MoodId, MoodRecord } from '../../models/index';
import {
  addDaysKey,
  formatDateHeader,
  formatNumber,
  formatShortDate,
  getWeekdayShort,
  isSameMonthDay,
  parseDateKey,
  todayKey,
} from '../../utils/dates';
import { countWords, excerpt } from '../../utils/text';
import { openEditor, openEntry } from '../../services/navigation';
import { getPageThemeData, syncPageTheme } from '../../theme/index';

type Period = 'week' | 'month';

interface InsightsUi {
  title: string;
  intro: string;
  week: string;
  month: string;
  activityTitle: string;
  activitySubtitle: string;
  moodTrendTitle: string;
  moodTrendSubtitle: string;
  noMoodTrend: string;
  recapTitle: string;
  thisDayTitle: string;
  thisDaySubtitle: string;
  thisDayEmpty: string;
  topicsTitle: string;
  topicsSubtitle: string;
  noTopics: string;
  favoriteTitle: string;
  favoriteSubtitle: string;
  noFavorites: string;
  yearlyTitle: string;
  yearlySubtitle: string;
  emptyTitle: string;
  emptyBody: string;
  disclaimer: string;
  write: string;
}

interface ActivityBar {
  key: string;
  label: string;
  height: number;
  count: number;
  hasData: boolean;
  a11y: string;
}

interface MoodBar {
  key: string;
  label: string;
  height: number;
  level: string;
  hasData: boolean;
  a11y: string;
}

interface StatTile {
  key: string;
  value: string;
  label: string;
}

interface SimpleMoment {
  id: string;
  title: string;
  dateLabel: string;
  excerpt: string;
  mood: MoodId | '';
  moodLabel: string;
}

Page({
  data: {
    ...getPageThemeData(),
    locale: 'zh-CN' as Locale,
    ui: {} as InsightsUi,
    period: 'week' as Period,
    periodToggle: [] as Array<{ key: Period; label: string }>,
    stats: [] as StatTile[],
    hasPeriodEntries: false,
    activityBars: [] as ActivityBar[],
    activityMaxLabel: '',
    activityAxisStart: '',
    activityAxisEnd: '',
    activityA11y: '',
    moodBars: [] as MoodBar[],
    hasMoodTrend: false,
    recapTitle: '',
    recapText: '',
    thisDay: [] as SimpleMoment[],
    hasThisDay: false,
    topics: [] as Array<{ label: string; count: number }>,
    hasTopics: false,
    favorites: [] as SimpleMoment[],
    hasFavorites: false,
    yearlyStats: '',
    yearlyWords: '',
    yearlyPhotos: '',
    showWeekLabels: true,
  },

  onLoad() {
    this.setupUi(getCurrentLocale());
    this.refreshData();
  },

  onShow() {
    syncPageTheme(this);
    if (!container.auth.getCurrentUser() && container.auth.isLoggedOut()) {
      wx.reLaunch({ url: '/pages/welcome/index' });
      return;
    }
    const locale = getCurrentLocale();
    if (locale !== this.data.locale) {
      this.setupUi(locale);
    }
    this.refreshData();
    this.refreshTabBar(2);
  },

  setupUi(locale: Locale) {
    const period = this.data.period as Period;
    const ui: InsightsUi = {
      title: t('insights.title'),
      intro: t('insights.intro'),
      week: t('insights.week'),
      month: t('insights.month'),
      activityTitle: t('insights.activityTitle'),
      activitySubtitle: t('insights.activitySubtitle'),
      moodTrendTitle: t('insights.moodTrendTitle'),
      moodTrendSubtitle: t('insights.moodTrendSubtitle'),
      noMoodTrend: t('insights.noMoodTrend'),
      recapTitle: period === 'week' ? t('insights.weeklyRecap') : t('insights.monthlyRecap'),
      thisDayTitle: t('insights.thisDayTitle'),
      thisDaySubtitle: t('insights.thisDaySubtitle'),
      thisDayEmpty: t('insights.thisDayEmpty'),
      topicsTitle: t('insights.topicsTitle'),
      topicsSubtitle: t('insights.topicsSubtitle'),
      noTopics: t('insights.noTopics'),
      favoriteTitle: t('insights.favoriteTitle'),
      favoriteSubtitle: t('insights.favoriteSubtitle'),
      noFavorites: t('insights.noFavorites'),
      yearlyTitle: t('insights.yearlyTitle'),
      yearlySubtitle: t('insights.yearlySubtitle'),
      emptyTitle: t('insights.emptyTitle'),
      emptyBody: t('insights.emptyBody'),
      disclaimer: t('insights.disclaimer'),
      write: t('diary.newEntry'),
    };
    this.setData({
      locale,
      ui,
      recapTitle: ui.recapTitle,
      periodToggle: [
        { key: 'week', label: t('insights.week') },
        { key: 'month', label: t('insights.month') },
      ],
    });
  },

  refreshData() {
    const locale = (this.data.locale as Locale) || getCurrentLocale();
    const period = this.data.period as Period;
    const today = todayKey();
    const days = period === 'week' ? 7 : 30;
    const from = addDaysKey(today, -(days - 1));
    const allEntries = container.journal.listAll();
    const periodEntries = allEntries.filter((entry) => entry.diaryDate >= from && entry.diaryDate <= today);
    const counts: Record<string, number> = {};
    periodEntries.forEach((entry) => {
      counts[entry.diaryDate] = (counts[entry.diaryDate] || 0) + 1;
    });
    const writingDays = Object.keys(counts).length;
    const photos = periodEntries.reduce(
      (total, entry) => total + entry.media.filter((media) => media.type === 'photo').length,
      0
    );
    const favoritesInPeriod = periodEntries.filter((entry) => entry.favorite).length;
    const stats: StatTile[] = [
      {
        key: 'entries',
        value: formatNumber(periodEntries.length, locale),
        label: t('insights.entriesMetric'),
      },
      {
        key: 'days',
        value: formatNumber(writingDays, locale),
        label: t('insights.daysMetric'),
      },
      {
        key: 'favorites',
        value: formatNumber(favoritesInPeriod, locale),
        label: t('insights.favoritesMetric'),
      },
      {
        key: 'photos',
        value: formatNumber(photos, locale),
        label: t('insights.photosMetric'),
      },
    ];

    const activityBars = this.buildActivity(period, today, counts, locale);
    const activityA11y = t('insights.activitySubtitle');
    const moodBars = this.buildMoodTrend(period, locale);
    const hasMoodTrend = moodBars.some((bar) => bar.hasData);
    const recap = this.buildRecap(periodEntries, writingDays, period, locale);
    const thisDay = this.buildThisDay(allEntries, locale);
    const favorites = allEntries
      .filter((entry) => entry.favorite)
      .sort((a, b) => (a.diaryDate < b.diaryDate ? 1 : -1))
      .slice(0, 3)
      .map((entry) => this.toMoment(entry, locale));
    const topics = this.buildTopics(periodEntries);
    const yearStats = this.buildYear(allEntries, locale);

    this.setData({
      stats,
      hasPeriodEntries: periodEntries.length > 0,
      activityBars,
      activityMaxLabel: t('insights.weekDayEntries', { count: Math.max(0, ...Object.values(counts)) }),
      activityAxisStart: formatShortDate(from, locale),
      activityAxisEnd: formatShortDate(today, locale),
      activityA11y,
      moodBars,
      hasMoodTrend,
      recapTitle: period === 'week' ? t('insights.weeklyRecap') : t('insights.monthlyRecap'),
      recapText: recap,
      thisDay,
      hasThisDay: thisDay.length > 0,
      topics,
      hasTopics: topics.length > 0,
      favorites,
      hasFavorites: favorites.length > 0,
      yearlyStats: yearStats.stats,
      yearlyWords: yearStats.words,
      yearlyPhotos: yearStats.photos,
      showWeekLabels: period === 'week',
    });
  },

  buildActivity(
    period: Period,
    today: string,
    counts: Record<string, number>,
    locale: Locale
  ): ActivityBar[] {
    const days = period === 'week' ? 7 : 30;
    const maxCount = Math.max(1, ...Object.values(counts));
    const bars: ActivityBar[] = [];
    for (let index = days - 1; index >= 0; index -= 1) {
      const key = addDaysKey(today, -index);
      const count = counts[key] || 0;
      const date = parseDateKey(key);
      let label = '';
      if (period === 'week') {
        label = getWeekdayShort(key, locale);
      } else if (index === days - 1 || index === 0 || index % 7 === 0) {
        label = String(date.getDate());
      }
      bars.push({
        key,
        label,
        height: count > 0 ? Math.max(16, Math.round((count / maxCount) * 100)) : 8,
        count,
        hasData: count > 0,
        a11y: `${formatDateHeader(key, locale)}: ${count}`,
      });
    }
    return bars;
  },

  buildMoodTrend(period: Period, locale: Locale): MoodBar[] {
    const today = todayKey();
    const days = period === 'week' ? 7 : 30;
    const bucketSize = period === 'week' ? 1 : 3;
    const from = addDaysKey(today, -(days - 1));
    const records = container.moods.listRange(from, today).filter((record) => record.source === 'manual');
    if (!records.length) return [];
    const bars: MoodBar[] = [];
    for (let offset = days - bucketSize; offset >= 0; offset -= bucketSize) {
      const startKey = addDaysKey(today, -offset);
      const endKey = addDaysKey(startKey, bucketSize - 1);
      const bucketRecords = records.filter((record) => record.date >= startKey && record.date <= endKey);
      const date = parseDateKey(startKey);
      const label = period === 'week' ? getWeekdayShort(startKey, locale) : String(date.getDate());
      if (!bucketRecords.length) {
        bars.push({
          key: startKey,
          label,
          height: 12,
          level: 'none',
          hasData: false,
          a11y: `${formatShortDate(startKey, locale)}`,
        });
        continue;
      }
      const average =
        bucketRecords.reduce((total, record) => total + MOOD_SENTIMENT[record.mood], 0) / bucketRecords.length;
      const normalized = Math.max(-2, Math.min(2, average));
      bars.push({
        key: startKey,
        label,
        height: Math.round(38 + ((normalized + 2) / 4) * 58),
        level: normalized > 0.45 ? 'up' : normalized < -0.45 ? 'down' : 'neutral',
        hasData: true,
        a11y: `${formatShortDate(startKey, locale)}: ${moodLabel(bucketRecords[0].mood, locale)}`,
      });
    }
    return bars;
  },

  buildRecap(entries: JournalEntry[], writingDays: number, period: Period, locale: Locale): string {
    const uniqueDays = new Set(entries.map((entry) => entry.diaryDate)).size || writingDays;
    if (!entries.length) return t('insights.recapEmpty');
    const moodCounts: Record<string, number> = {};
    entries.forEach((entry) => {
      if (entry.mood) moodCounts[entry.mood] = (moodCounts[entry.mood] || 0) + 1;
    });
    const top = Object.entries(moodCounts).sort((a, b) => b[1] - a[1])[0];
    if (top) {
      return t('insights.recapSentence', {
        days: uniqueDays,
        entries: entries.length,
        mood: moodLabel(top[0] as MoodId, locale),
      });
    }
    return t('insights.recapSentenceNoMood', { days: uniqueDays, entries: entries.length });
  },

  buildThisDay(entries: JournalEntry[], locale: Locale): SimpleMoment[] {
    const today = parseDateKey(todayKey());
    return entries
      .filter((entry) => {
        const date = parseDateKey(entry.diaryDate);
        return date.getFullYear() < today.getFullYear() && isSameMonthDay(entry.diaryDate, todayKey());
      })
      .sort((a, b) => (a.diaryDate < b.diaryDate ? 1 : -1))
      .slice(0, 3)
      .map((entry) => this.toMoment(entry, locale));
  },

  buildTopics(entries: JournalEntry[]): Array<{ label: string; count: number }> {
    const map: Record<string, { label: string; count: number }> = {};
    entries.forEach((entry) => {
      const values = [...(entry.tags || []), ...((entry.ai && entry.ai.topics) || [])];
      values.forEach((value) => {
        const label = String(value || '').trim();
        if (!label) return;
        const key = label.toLowerCase();
        if (!map[key]) map[key] = { label, count: 0 };
        map[key].count += 1;
      });
    });
    return Object.values(map)
      .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label))
      .slice(0, 6);
  },

  buildYear(entries: JournalEntry[], locale: Locale) {
    const year = new Date().getFullYear();
    const yearEntries = entries.filter((entry) => parseDateKey(entry.diaryDate).getFullYear() === year);
    const writingDays = new Set(yearEntries.map((entry) => entry.diaryDate)).size;
    const words = yearEntries.reduce((total, entry) => total + countWords(entry.content, locale), 0);
    const photos = yearEntries.reduce(
      (total, entry) => total + entry.media.filter((media) => media.type === 'photo').length,
      0
    );
    return {
      stats: t('insights.yearlyStats', {
        entries: formatNumber(yearEntries.length, locale),
        days: formatNumber(writingDays, locale),
      }),
      words: t('insights.totalWords', { count: formatNumber(words, locale) }),
      photos: t('insights.photos', { count: formatNumber(photos, locale) }),
    };
  },

  toMoment(entry: JournalEntry, locale: Locale): SimpleMoment {
    return {
      id: entry.id,
      title: entry.title || t('common.untitled'),
      dateLabel: formatDateHeader(entry.diaryDate, locale),
      excerpt: entry.content ? excerpt(entry.content, 84) : t('diary.previewNoText'),
      mood: entry.mood || '',
      moodLabel: entry.mood ? moodLabel(entry.mood, locale) : '',
    };
  },

  onTogglePeriod(event: WechatMiniprogram.TouchEvent) {
    const period = event.currentTarget.dataset.period as Period;
    if (!period || period === this.data.period) return;
    this.setData({ period });
    this.refreshData();
  },

  onOpenEntry(event: WechatMiniprogram.TouchEvent) {
    const id = event.currentTarget.dataset.id as string;
    if (id) openEntry(id);
  },

  onWrite() {
    openEditor(todayKey());
  },

  refreshTabBar(index: number) {
    try {
      const tabBar = (this as any).getTabBar && (this as any).getTabBar();
      if (tabBar && tabBar.refresh) tabBar.refresh(index);
    } catch (error) {
      // The tab bar might not be ready yet.
    }
  },
});
