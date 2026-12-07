import { container } from '../../services/container';
import { entryCountLabel, getCurrentLocale, moodLabel, t } from '../../i18n/index';
import { JournalEntry, JournalFilters, Locale, MediaType, MOOD_IDS, MoodId } from '../../models/index';
import { formatDateHeader, formatTime, isValidDateKey, todayKey } from '../../utils/dates';
import { excerpt } from '../../utils/text';
import { openEntry } from '../../services/navigation';
import { getActiveTheme, getPageThemeData, syncPageTheme } from '../../theme/index';

interface SearchUi {
  title: string;
  placeholder: string;
  filters: string;
  filterTitle: string;
  dateRange: string;
  fromDate: string;
  toDate: string;
  moodLabel: string;
  allMoods: string;
  favoritesOnly: string;
  mediaType: string;
  photo: string;
  video: string;
  audio: string;
  handwriting: string;
  applyFilters: string;
  clearAll: string;
  noResultsTitle: string;
  noResultsBody: string;
  startTitle: string;
  startBody: string;
  hint: string;
  dateHint: string;
  clearQuery: string;
  filtersActive: string;
  close: string;
}

interface ResultItem {
  id: string;
  title: string;
  dateLabel: string;
  timeLabel: string;
  excerpt: string;
  mood: MoodId | '';
  moodLabel: string;
  favorite: boolean;
  thumb: string;
  hasThumb: boolean;
  mediaIcons: string[];
}

interface MoodChip {
  id: MoodId | '';
  label: string;
  selected: boolean;
}

interface MediaOption {
  type: MediaType;
  label: string;
  icon: string;
  checked: boolean;
}

const MEDIA_TYPES: MediaType[] = ['photo', 'video', 'audio', 'handwriting'];

Page({
  data: {
    ...getPageThemeData(),
    locale: 'zh-CN' as Locale,
    ui: {} as SearchUi,
    query: '',
    filterVisible: false,
    pendingDateFrom: '',
    pendingDateTo: '',
    pendingMood: '' as MoodId | '',
    pendingFavorites: false,
    pendingMediaTypes: [] as MediaType[],
    appliedDateFrom: '',
    appliedDateTo: '',
    appliedMood: '' as MoodId | '',
    appliedFavorites: false,
    appliedMediaTypes: [] as MediaType[],
    moodChips: [] as MoodChip[],
    mediaOptions: [] as MediaOption[],
    results: [] as ResultItem[],
    hasSearched: false,
    resultCountText: '',
    hasResults: false,
    activeFilterCount: 0,
    todayDate: '',
  },

  onLoad(options: Record<string, string>) {
    const locale = getCurrentLocale();
    const favorites = options && options.favorites === '1';
    this.setupUi(locale);
    this.setData({
      appliedFavorites: favorites,
      pendingFavorites: favorites,
      todayDate: todayKey(),
    });
    this.syncFilterChips();
    if (favorites) {
      this.runSearch();
    }
  },

  onShow() {
    syncPageTheme(this);
    const locale = getCurrentLocale();
    if (locale !== this.data.locale) {
      this.setupUi(locale);
      this.syncFilterChips();
      if (this.data.hasSearched) this.runSearch();
    }
  },

  onUnload() {
    const timer = (this as any)._searchTimer;
    if (timer) clearTimeout(timer);
  },

  setupUi(locale: Locale) {
    const ui: SearchUi = {
      title: t('search.title'),
      placeholder: t('search.placeholder'),
      filters: t('search.filters'),
      filterTitle: t('search.filterTitle'),
      dateRange: t('search.dateRange'),
      fromDate: t('search.fromDate'),
      toDate: t('search.toDate'),
      moodLabel: t('search.moodLabel'),
      allMoods: t('search.allMoods'),
      favoritesOnly: t('search.favoritesOnly'),
      mediaType: t('search.mediaType'),
      photo: t('search.photo'),
      video: t('search.video'),
      audio: t('search.audio'),
      handwriting: t('search.handwriting'),
      applyFilters: t('search.applyFilters'),
      clearAll: t('search.clearAll'),
      noResultsTitle: t('search.noResultsTitle'),
      noResultsBody: t('search.noResultsBody'),
      startTitle: t('search.startTitle'),
      startBody: t('search.startBody'),
      hint: t('search.hint'),
      dateHint: t('search.dateHint'),
      clearQuery: t('search.clearQuery'),
      filtersActive: t('search.filtersActive'),
      close: t('common.close'),
    };
    this.setData({ locale, ui, todayDate: todayKey() });
  },

  syncFilterChips() {
    const locale = this.data.locale as Locale;
    const pendingMood = this.data.pendingMood as MoodId | '';
    const pendingMedia = this.data.pendingMediaTypes as MediaType[];
    const moodChips: MoodChip[] = [
      { id: '', label: t('search.allMoods'), selected: !pendingMood },
      ...MOOD_IDS.map((id) => ({
        id,
        label: moodLabel(id, locale),
        selected: pendingMood === id,
      })),
    ];
    const mediaLabels: Record<MediaType, string> = {
      photo: t('search.photo'),
      video: t('search.video'),
      audio: t('search.audio'),
      handwriting: t('search.handwriting'),
    };
    const mediaOptions: MediaOption[] = MEDIA_TYPES.map((type) => ({
      type,
      label: mediaLabels[type],
      icon: `${type === 'audio' ? 'mic' : type}-${pendingMedia.indexOf(type) >= 0 ? (this.data.themeAccent || getActiveTheme()) : 'muted'}`,
      checked: pendingMedia.indexOf(type) >= 0,
    }));
    this.setData({
      moodChips,
      mediaOptions,
      activeFilterCount: this.countActiveFilters(),
    });
  },

  countActiveFilters(): number {
    let count = 0;
    if (this.data.appliedDateFrom || this.data.appliedDateTo) count += 1;
    if (this.data.appliedMood) count += 1;
    if (this.data.appliedFavorites) count += 1;
    if ((this.data.appliedMediaTypes as MediaType[]).length) count += 1;
    return count;
  },

  onQueryInput(event: WechatMiniprogram.Input) {
    this.setData({ query: event.detail.value });
    const timer = (this as any)._searchTimer;
    if (timer) clearTimeout(timer);
    (this as any)._searchTimer = setTimeout(() => this.runSearch(), 220);
  },

  onClearQuery() {
    this.setData({ query: '' });
    this.runSearch();
  },

  onToggleFilters() {
    const next = !this.data.filterVisible;
    if (next) {
      this.setData({
        filterVisible: true,
        pendingDateFrom: this.data.appliedDateFrom,
        pendingDateTo: this.data.appliedDateTo,
        pendingMood: this.data.appliedMood,
        pendingFavorites: this.data.appliedFavorites,
        pendingMediaTypes: (this.data.appliedMediaTypes as MediaType[]).slice(),
      });
      this.syncFilterChips();
    } else {
      this.setData({ filterVisible: false });
    }
  },

  onFilterDateFrom(event: WechatMiniprogram.PickerChange) {
    this.setData({ pendingDateFrom: String(event.detail.value) });
  },

  onFilterDateTo(event: WechatMiniprogram.PickerChange) {
    this.setData({ pendingDateTo: String(event.detail.value) });
  },

  onClearDate(event: WechatMiniprogram.TouchEvent) {
    const which = event.currentTarget.dataset.which as string;
    if (which === 'from') this.setData({ pendingDateFrom: '' });
    else this.setData({ pendingDateTo: '' });
  },

  onSelectMood(event: WechatMiniprogram.TouchEvent) {
    const mood = (event.currentTarget.dataset.mood || '') as MoodId | '';
    this.setData({ pendingMood: mood });
    this.syncFilterChips();
  },

  onToggleFavorites(event: WechatMiniprogram.SwitchChange) {
    this.setData({ pendingFavorites: Boolean(event.detail.value) });
  },

  onToggleMedia(event: WechatMiniprogram.TouchEvent) {
    const type = event.currentTarget.dataset.type as MediaType;
    if (!type) return;
    const current = (this.data.pendingMediaTypes as MediaType[]).slice();
    const index = current.indexOf(type);
    if (index >= 0) current.splice(index, 1);
    else current.push(type);
    this.setData({ pendingMediaTypes: current });
    this.syncFilterChips();
  },

  onApplyFilters() {
    const from = this.data.pendingDateFrom;
    const to = this.data.pendingDateTo;
    if (from && !isValidDateKey(from)) {
      wx.showToast({ title: t('errors.invalidDate'), icon: 'none' });
      return;
    }
    if (to && !isValidDateKey(to)) {
      wx.showToast({ title: t('errors.invalidDate'), icon: 'none' });
      return;
    }
    if (from && to && from > to) {
      wx.showToast({ title: t('errors.invalidDate'), icon: 'none' });
      return;
    }
    const activeCount =
      (from || to ? 1 : 0) +
      (this.data.pendingMood ? 1 : 0) +
      (this.data.pendingFavorites ? 1 : 0) +
      ((this.data.pendingMediaTypes as MediaType[]).length ? 1 : 0);
    this.setData({
      appliedDateFrom: from,
      appliedDateTo: to,
      appliedMood: this.data.pendingMood,
      appliedFavorites: this.data.pendingFavorites,
      appliedMediaTypes: (this.data.pendingMediaTypes as MediaType[]).slice(),
      filterVisible: false,
      activeFilterCount: activeCount,
    });
    this.runSearch();
  },

  onResetFilters() {
    this.setData({
      pendingDateFrom: '',
      pendingDateTo: '',
      pendingMood: '',
      pendingFavorites: false,
      pendingMediaTypes: [],
    });
    this.syncFilterChips();
  },

  onClearAll() {
    this.setData({
      query: '',
      pendingDateFrom: '',
      pendingDateTo: '',
      pendingMood: '',
      pendingFavorites: false,
      pendingMediaTypes: [],
      appliedDateFrom: '',
      appliedDateTo: '',
      appliedMood: '',
      appliedFavorites: false,
      appliedMediaTypes: [],
      filterVisible: false,
      results: [],
      hasSearched: false,
      hasResults: false,
      activeFilterCount: 0,
    });
    this.syncFilterChips();
  },

  runSearch() {
    const query = String(this.data.query || '').trim();
    const hasFilters =
      Boolean(this.data.appliedDateFrom) ||
      Boolean(this.data.appliedDateTo) ||
      Boolean(this.data.appliedMood) ||
      Boolean(this.data.appliedFavorites) ||
      (this.data.appliedMediaTypes as MediaType[]).length > 0;
    this.setData({ activeFilterCount: this.countActiveFilters() });
    if (!query && !hasFilters) {
      this.setData({ hasSearched: false, results: [], hasResults: false, resultCountText: '' });
      return;
    }
    const filters: JournalFilters = {
      mood: (this.data.appliedMood || undefined) as MoodId | undefined,
      favoritesOnly: this.data.appliedFavorites,
      mediaTypes: this.data.appliedMediaTypes as MediaType[],
      dateFrom: this.data.appliedDateFrom || undefined,
      dateTo: this.data.appliedDateTo || undefined,
    };
    const entries = container.journal.search(query, filters);
    const results = entries.map((entry) => this.toResult(entry, this.data.locale as Locale));
    this.setData({
      hasSearched: true,
      results,
      hasResults: results.length > 0,
      resultCountText: entries.length === 1 ? t('search.resultCountOne') : t('search.resultCount', { count: entries.length }),
    });
  },

  toResult(entry: JournalEntry, locale: Locale): ResultItem {
    const firstImage = entry.media.find(
      (item) => item.type === 'photo' || item.type === 'video' || item.type === 'handwriting'
    );
    const icons: string[] = [];
    if (entry.media.some((item) => item.type === 'photo')) icons.push('photo-muted');
    if (entry.media.some((item) => item.type === 'video')) icons.push('video-muted');
    if (entry.media.some((item) => item.type === 'audio')) icons.push('mic-muted');
    if (entry.media.some((item) => item.type === 'handwriting')) icons.push('pen-muted');
    return {
      id: entry.id,
      title: entry.title || t('common.untitled'),
      dateLabel: formatDateHeader(entry.diaryDate, locale),
      timeLabel: formatTime(entry.diaryTime, locale),
      excerpt: entry.content ? excerpt(entry.content, 110) : t('diary.previewNoText'),
      mood: entry.mood || '',
      moodLabel: entry.mood ? moodLabel(entry.mood, locale) : '',
      favorite: entry.favorite,
      thumb: firstImage ? firstImage.thumbPath || firstImage.localPath : '',
      hasThumb: Boolean(firstImage),
      mediaIcons: icons,
    };
  },

  onOpenResult(event: WechatMiniprogram.TouchEvent) {
    const id = event.currentTarget.dataset.id as string;
    if (id) openEntry(id);
  },

  noop() {},
});
