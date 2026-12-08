import { container } from '../../services/container';
import { getCurrentLocale, entryCountLabel, moodLabel, t } from '../../i18n/index';
import { JournalEntry, Locale, MediaAttachment, MoodId } from '../../models/index';
import {
  addDaysKey,
  addMonthsClamped,
  buildMonthGrid,
  formatDateHeader,
  formatFullDate,
  formatMonthYear,
  formatTime,
  getHourGreetingKey,
  getWeekdayShort,
  getWeekdayStrip,
  isValidDateKey,
  parseDateKey,
  todayKey,
} from '../../utils/dates';
import { excerpt } from '../../utils/text';
import { assignStickyStyles } from '../../utils/sticky';
import { openEditor, openEntry, openSearch } from '../../services/navigation';
import { getPageThemeData, syncPageTheme } from '../../theme/index';

interface DayCell {
  dateKey: string;
  day: number;
  weekday: string;
  isToday: boolean;
  selected: boolean;
  hasEntry: boolean;
  inCurrentMonth?: boolean;
  a11y: string;
}

interface PreviewTile {
  id: string;
  type: string;
  path: string;
  overlay: string;
  audio: boolean;
  durationLabel: string;
}

interface EntryCard {
  id: string;
  timeLabel: string;
  title: string;
  preview: string;
  mood?: MoodId;
  moodLabel: string;
  favorite: boolean;
  previews: PreviewTile[];
  moreCount: number;
  mediaChips: Array<{ type: string; icon: string; label: string }>;
  sticky: number;
}

interface DiaryUi {
  greeting: string;
  intro: string;
  searchA11y: string;
  expandMonth: string;
  collapseMonth: string;
  weekView: string;
  previous: string;
  next: string;
  today: string;
  noEntriesTitle: string;
  noEntriesBody: string;
  createEntry: string;
  newEntry: string;
  newEntryA11y: string;
  todayBadge: string;
  favoriteA11y: string;
  unfavoriteA11y: string;
  swipeHint: string;
  timeline: string;
  dayWithEntry: string;
  monthCalendar: string;
}

Page({
  data: {
    ...getPageThemeData(),
    locale: 'zh-CN' as Locale,
    ui: {} as DiaryUi,
    selectedDate: '',
    selectedDateLabel: '',
    monthLabel: '',
    isToday: true,
    viewMode: 'week' as 'week' | 'month',
    weekdayHeaders: [] as string[],
    weekDays: [] as DayCell[],
    monthDays: [] as DayCell[],
    entries: [] as EntryCard[],
    entryCountText: '',
    hasEntries: false,
    todayDate: '',
    monthToggleLabel: '',
    touchStartX: 0,
    touchStartY: 0,
  },

  onLoad(options: Record<string, string>) {
    const locale = getCurrentLocale();
    const requested = options && options.date;
    const selected = requested && isValidDateKey(requested) ? requested : todayKey();
    this.localeCache = locale;
    this.setData({
      locale,
      selectedDate: selected,
    });
    this.setupChrome();
    this.refreshData();
  },

  onShow() {
    syncPageTheme(this);
    const user = container.auth.getCurrentUser() || (!container.auth.isLoggedOut() ? container.auth.ensureSession() : null);
    if (!user) {
      wx.reLaunch({ url: '/pages/welcome/index' });
      return;
    }
    const app = getApp<IAppOption>();
    if (app.globalData.pendingDiaryDate) {
      this.setData({ selectedDate: app.globalData.pendingDiaryDate });
      app.globalData.pendingDiaryDate = undefined;
    }
    const locale = getCurrentLocale();
    if (locale !== this.localeCache) {
      this.localeCache = locale;
      this.setData({ locale });
      this.setupChrome();
    }
    this.refreshData();
    this.refreshTabBar(0);
  },

  localeCache: '' as Locale,

  setupChrome() {
    const locale = getCurrentLocale();
    const ui: DiaryUi = {
      greeting: t(getHourGreetingKey()),
      intro: modeIntro('diary'),
      searchA11y: t('diary.searchA11y'),
      expandMonth: t('diary.expandMonth'),
      collapseMonth: t('diary.collapseMonth'),
      weekView: t('diary.weekView'),
      previous: t('diary.previousWeek'),
      next: t('diary.nextWeek'),
      today: t('diary.today'),
      noEntriesTitle: t('diary.noEntriesTitle'),
      noEntriesBody: t('diary.noEntriesBody'),
      createEntry: t('diary.createEntry'),
      newEntry: t('diary.newEntry'),
      newEntryA11y: t('diary.newEntry'),
      todayBadge: t('common.todayBadge'),
      favoriteA11y: t('diary.favoriteA11y'),
      unfavoriteA11y: t('diary.unfavoriteA11y'),
      swipeHint: t('diary.swipeHint'),
      timeline: t('diary.timeline'),
      dayWithEntry: t('diary.dayWithEntry'),
      monthCalendar: t('diary.monthCalendar'),
    };
    this.setData({
      ui,
      locale,
      weekdayHeaders: getWeekdayStrip(locale),
    });
  },

  refreshData() {
    const locale = (this.data.locale as Locale) || getCurrentLocale();
    const selectedDate = this.data.selectedDate || todayKey();
    const today = todayKey();
    const weekDateKeys = Array.from({ length: 7 }, (_, index) => addDaysKey(selectedDate, index - 3));
    // The strip should always begin on Monday. Start from Monday of this week.
    const selectedWeekday = (parseDateKey(selectedDate).getDay() + 6) % 7;
    const weekKeys = weekDateKeys.map((_, index) => addDaysKey(selectedDate, index - selectedWeekday));
    const weekFrom = weekKeys[0];
    const weekTo = weekKeys[6];
    const weekCounts = container.journal.getDateCounts(weekFrom, weekTo);
    const weekDays = weekKeys.map((key) =>
      this.makeDayCell(key, countsValue(weekCounts, key), today, selectedDate, locale, true)
    );

    const date = parseDateKey(selectedDate);
    const grid = buildMonthGrid(date.getFullYear(), date.getMonth());
    const monthFrom = grid[0].dateKey;
    const monthTo = grid[grid.length - 1].dateKey;
    const monthCounts = container.journal.getDateCounts(monthFrom, monthTo);
    const monthDays = grid.map((cell) =>
      this.makeDayCell(cell.dateKey, countsValue(monthCounts, cell.dateKey), today, selectedDate, locale, cell.inCurrentMonth)
    );

    const entries = container.journal.listByDate(selectedDate).map((entry) => this.toCard(entry, locale));
    const stickyStyles = assignStickyStyles(entries.map((entry) => entry.id));
    entries.forEach((entry, index) => {
      entry.sticky = stickyStyles[index];
    });
    const monthLabel = formatMonthYear(selectedDate, locale);
    const entryCount = container.journal.listByDate(selectedDate).length;
    const viewMode = this.data.viewMode as 'week' | 'month';
    this.setData({
      selectedDate,
      weekDays,
      monthDays,
      monthLabel,
      selectedDateLabel: formatDateHeader(selectedDate, locale),
      isToday: selectedDate === today,
      todayDate: today,
      weekdayHeaders: getWeekdayStrip(locale),
      entries,
      hasEntries: entries.length > 0,
      entryCountText: entryCountLabel(entryCount),
      monthToggleLabel:
        viewMode === 'month'
          ? t('diary.weekView')
          : t('diary.expandMonth'),
    });
  },

  makeDayCell(
    key: string,
    count: number,
    today: string,
    selected: string,
    locale: Locale,
    inCurrentMonth?: boolean
  ): DayCell {
    const date = parseDateKey(key);
    let a11y = formatFullDate(key, locale, false);
    if (key === today) a11y += `, ${t('common.today')}`;
    if (count > 0) a11y += `, ${count === 1 ? t('common.entryCountOne') : t('common.entryCount', { count })}`;
    return {
      dateKey: key,
      day: date.getDate(),
      weekday: getWeekdayShort(key, locale),
      isToday: key === today,
      selected: key === selected,
      hasEntry: count > 0,
      inCurrentMonth,
      a11y,
    };
  },

  toCard(entry: JournalEntry, locale: Locale): EntryCard {
    const images = entry.media.filter((media) => media.type !== 'audio');
    const previews = entry.media.slice(0, 3).map((media) => this.toPreview(media, locale));
    const chips: Array<{ type: string; icon: string; label: string }> = [];
    const photoCount = entry.media.filter((media) => media.type === 'photo').length;
    const videoCount = entry.media.filter((media) => media.type === 'video').length;
    const audioCount = entry.media.filter((media) => media.type === 'audio').length;
    const handwritingCount = entry.media.filter((media) => media.type === 'handwriting').length;
    if (photoCount > 0) chips.push({ type: 'photo', icon: 'photo-muted', label: `${photoCount}` });
    if (videoCount > 0) chips.push({ type: 'video', icon: 'video-muted', label: `${videoCount}` });
    if (audioCount > 0) chips.push({ type: 'audio', icon: 'mic-muted', label: `${audioCount}` });
    if (handwritingCount > 0) chips.push({ type: 'handwriting', icon: 'pen-muted', label: `${handwritingCount}` });
    return {
      id: entry.id,
      timeLabel: formatTime(entry.diaryTime, locale),
      title: entry.title || t('common.untitled'),
      preview: entry.content ? excerpt(entry.content, 118) : t('diary.previewNoText'),
      mood: entry.mood,
      moodLabel: entry.mood ? moodLabel(entry.mood, locale) : '',
      favorite: entry.favorite,
      previews,
      moreCount: Math.max(0, entry.media.length - 3),
      mediaChips: chips,
      sticky: 0,
    };
  },

  toPreview(media: MediaAttachment, locale: Locale): PreviewTile {
    if (media.type === 'audio') {
      return {
        id: media.id,
        type: media.type,
        path: '',
        overlay: 'mic',
        audio: true,
        durationLabel: media.durationSeconds ? formatSeconds(media.durationSeconds) : '',
      };
    }
    return {
      id: media.id,
      type: media.type,
      path: media.thumbPath || media.localPath,
      overlay: media.type === 'video' ? 'play' : '',
      audio: false,
      durationLabel: media.type === 'video' && media.durationSeconds ? formatSeconds(media.durationSeconds) : '',
    };
  },

  refreshTabBar(index: number) {
    try {
      const tabBar = (this as any).getTabBar && (this as any).getTabBar();
      if (tabBar && tabBar.refresh) tabBar.refresh(index);
    } catch (error) {
      // The custom tab bar may not be mounted during early boot.
    }
  },

  onSearch() {
    openSearch();
  },

  onToggleMonth() {
    const nextMode = this.data.viewMode === 'week' ? 'month' : 'week';
    this.setData({
      viewMode: nextMode,
      monthToggleLabel: nextMode === 'month' ? t('diary.weekView') : t('diary.expandMonth'),
    });
    this.refreshData();
  },

  onPrevious() {
    if (this.data.viewMode === 'month') {
      this.setData({ selectedDate: addMonthsClamped(this.data.selectedDate, -1) });
    } else {
      this.setData({ selectedDate: addDaysKey(this.data.selectedDate, -7) });
    }
    this.refreshData();
  },

  onNext() {
    if (this.data.viewMode === 'month') {
      this.setData({ selectedDate: addMonthsClamped(this.data.selectedDate, 1) });
    } else {
      this.setData({ selectedDate: addDaysKey(this.data.selectedDate, 7) });
    }
    this.refreshData();
  },

  onToday() {
    this.setData({ selectedDate: todayKey() });
    this.refreshData();
  },

  onSelectDate(event: WechatMiniprogram.TouchEvent) {
    const date = event.currentTarget.dataset.date as string;
    if (!date) return;
    if (this.data.viewMode === 'month') {
      const currentMonth = parseDateKey(this.data.selectedDate).getMonth();
      const tappedMonth = parseDateKey(date).getMonth();
      if (tappedMonth !== currentMonth) {
        // Tapping a trailing/leading day naturally moves the month cursor too.
      }
    }
    this.setData({ selectedDate: date });
    this.refreshData();
  },

  onNewEntry() {
    openEditor(this.data.selectedDate);
  },

  onEntryTap(event: WechatMiniprogram.TouchEvent) {
    const id = event.currentTarget.dataset.id as string;
    if (id) openEntry(id);
  },

  onToggleFavorite(event: WechatMiniprogram.TouchEvent) {
    const id = event.currentTarget.dataset.id as string;
    if (!id) return;
    container.journal.toggleFavorite(id);
    if (wx.vibrateShort) {
      try {
        wx.vibrateShort({ type: 'light' });
      } catch (error) {
        // Optional feedback.
      }
    }
    this.refreshData();
  },

  onTouchStart(event: WechatMiniprogram.TouchEvent) {
    const touch = event.touches && event.touches[0];
    if (!touch) return;
    this.setData({ touchStartX: touch.clientX, touchStartY: touch.clientY });
  },

  onTouchEnd(event: WechatMiniprogram.TouchEvent) {
    if (this.data.viewMode !== 'week') return;
    const touch = event.changedTouches && event.changedTouches[0];
    if (!touch) return;
    const dx = touch.clientX - Number(this.data.touchStartX);
    const dy = touch.clientY - Number(this.data.touchStartY);
    if (Math.abs(dx) < 46 || Math.abs(dx) < Math.abs(dy) * 1.2) return;
    this.setData({ selectedDate: addDaysKey(this.data.selectedDate, dx > 0 ? -7 : 7) });
    this.refreshData();
  },

  onEmptyAction() {
    openEditor(this.data.selectedDate);
  },
});

function countsValue(map: Record<string, number>, key: string): number {
  return Number(map[key]) || 0;
}

function formatSeconds(seconds: number): string {
  const total = Math.max(0, Math.round(seconds));
  const minutes = Math.floor(total / 60);
  const rest = total % 60;
  return `${minutes}:${rest < 10 ? '0' : ''}${rest}`;
}

function modeIntro(kind: 'diary'): string {
  const key = `intro.${kind}`;
  return t(key);
}
