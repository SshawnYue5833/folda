import { container } from '../../services/container';
import { getCurrentLocale, intensityLabel, moodLabel, t } from '../../i18n/index';
import { Locale, MOOD_IDS, MoodId, MoodRecord } from '../../models/index';
import {
  addDaysKey,
  formatDeletedDate,
  formatDuration,
  formatShortDate,
  formatTime,
  parseDateKey,
  todayKey,
} from '../../utils/dates';
import { openCompanion, openEditor } from '../../services/navigation';
import { getPageThemeData, syncPageTheme } from '../../theme/index';

interface WellbeingUi {
  title: string;
  intro: string;
  checkInTitle: string;
  checkInSubtitle: string;
  overviewTitle: string;
  overviewSubtitle: string;
  historyTitle: string;
  historySubtitle: string;
  reflectionTitle: string;
  morningReflection: string;
  eveningReflection: string;
  promptLabel: string;
  refreshPrompt: string;
  writePrompt: string;
  breathingTitle: string;
  breathingSubtitle: string;
  breathingStart: string;
  breathingStop: string;
  inhale: string;
  hold: string;
  exhale: string;
  ready: string;
  breathingHint: string;
  gratitudeTitle: string;
  gratitudeSubtitle: string;
  refreshGratitude: string;
  companionTitle: string;
  companionSubtitle: string;
  openCompanion: string;
  disclaimer: string;
  saveMood: string;
  intensity: string;
  notePlaceholder: string;
  noHistory: string;
  noData: string;
  distribution: string;
  last7: string;
  editTitle: string;
  update: string;
  delete: string;
  cancel: string;
  close: string;
  aiSource: string;
  manualSource: string;
}

interface MoodHistoryItem {
  id: string;
  mood: MoodId;
  moodLabel: string;
  dateLabel: string;
  timeLabel: string;
  intensity: number;
  dots: boolean[];
  note: string;
  sourceLabel: string;
  isAi: boolean;
  entryId?: string;
}

interface DistributionItem {
  mood: MoodId;
  label: string;
  count: number;
  width: number;
}

Page({
  data: {
    ...getPageThemeData(),
    locale: 'zh-CN' as Locale,
    ui: {} as WellbeingUi,
    checkinMood: '' as MoodId | '',
    checkinIntensity: 3,
    checkinIntensityLabel: '',
    checkinNote: '',
    distribution: [] as DistributionItem[],
    hasDistribution: false,
    history: [] as MoodHistoryItem[],
    hasHistory: false,
    weekRecordText: '',
    reflectionPrompt: '',
    reflectionTitle: '',
    gratitudePrompt: '',
    breathingActive: false,
    breathingPhase: 'idle' as 'idle' | 'inhale' | 'hold' | 'exhale',
    breathingPhaseLabel: '',
    breathingCountdown: 0,
    breathingCycles: 0,
    breathingCyclesLabel: '',
    editMoodVisible: false,
    editingRecordId: '',
    editMood: '' as MoodId | '',
    editIntensity: 3,
    editIntensityLabel: '',
    editNote: '',
    waveDots: Array.from({ length: 7 }, (_, index) => index),
  },

  onLoad() {
    this.setupUi(getCurrentLocale());
    this.refreshData();
    this.refreshPrompts(true);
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
      this.refreshData();
      this.refreshPrompts(true);
    } else {
      this.refreshData();
    }
    this.refreshTabBar(1);
  },

  onHide() {
    this.stopBreathing();
  },

  onUnload() {
    this.stopBreathing();
    this.setTabBarHidden(false);
  },

  setupUi(locale: Locale) {
    const hour = new Date().getHours();
    const reflectionTitle = hour < 12 ? t('wellbeing.morningReflection') : t('wellbeing.eveningReflection');
    const ui: WellbeingUi = {
      title: t('wellbeing.title'),
      intro: t('wellbeing.intro'),
      checkInTitle: t('wellbeing.checkInTitle'),
      checkInSubtitle: t('wellbeing.checkInSubtitle'),
      overviewTitle: t('wellbeing.overviewTitle'),
      overviewSubtitle: t('wellbeing.overviewSubtitle'),
      historyTitle: t('wellbeing.historyTitle'),
      historySubtitle: t('wellbeing.historySubtitle'),
      reflectionTitle,
      morningReflection: t('wellbeing.morningReflection'),
      eveningReflection: t('wellbeing.eveningReflection'),
      promptLabel: t('wellbeing.promptLabel'),
      refreshPrompt: t('wellbeing.refreshPrompt'),
      writePrompt: t('wellbeing.writePrompt'),
      breathingTitle: t('wellbeing.breathingTitle'),
      breathingSubtitle: t('wellbeing.breathingSubtitle'),
      breathingStart: t('wellbeing.breathingStart'),
      breathingStop: t('wellbeing.breathingStop'),
      inhale: t('wellbeing.inhale'),
      hold: t('wellbeing.hold'),
      exhale: t('wellbeing.exhale'),
      ready: t('wellbeing.ready'),
      breathingHint: t('wellbeing.breathingHint'),
      gratitudeTitle: t('wellbeing.gratitudeTitle'),
      gratitudeSubtitle: t('wellbeing.gratitudeSubtitle'),
      refreshGratitude: t('wellbeing.refreshGratitude'),
      companionTitle: t('wellbeing.companionTitle'),
      companionSubtitle: t('wellbeing.companionSubtitle'),
      openCompanion: t('wellbeing.openCompanion'),
      disclaimer: t('wellbeing.disclaimer'),
      saveMood: t('moods.save'),
      intensity: t('moods.intensity'),
      notePlaceholder: t('common.optionalNote'),
      noHistory: t('moods.noHistory'),
      noData: t('moods.noData'),
      distribution: t('moods.distribution'),
      last7: t('moods.last7Days'),
      editTitle: t('moods.editTitle'),
      update: t('moods.update'),
      delete: t('moods.delete'),
      cancel: t('common.cancel'),
      close: t('common.close'),
      aiSource: t('moods.aiSource'),
      manualSource: t('moods.manual'),
    };
    this.setData({
      locale,
      ui,
      checkinIntensityLabel: intensityLabel(this.data.checkinIntensity),
      editIntensityLabel: intensityLabel(this.data.editIntensity),
      reflectionTitle,
      breathingPhaseLabel: this.breathingLabel(this.data.breathingPhase, ui),
    });
  },

  refreshData() {
    const locale = (this.data.locale as Locale) || getCurrentLocale();
    const distributionRaw = container.moods.getDistribution(7, false);
    const maxCount = Math.max(1, ...distributionRaw.map((item) => item.count));
    const distribution = distributionRaw
      .filter((item) => item.count > 0)
      .map((item) => ({
        mood: item.mood,
        label: moodLabel(item.mood, locale),
        count: item.count,
        width: Math.max(12, Math.round((item.count / maxCount) * 100)),
      }));
    const records = container.moods.listAll().slice(0, 12);
    const history = records.map((record) => this.toHistoryItem(record, locale));
    const weekFrom = addDaysKey(todayKey(), -6);
    const weekRecords = container.moods.listRange(weekFrom, todayKey());
    this.setData({
      distribution,
      hasDistribution: distribution.length > 0,
      history,
      hasHistory: history.length > 0,
      weekRecordText: t('wellbeing.moodRecords', { count: weekRecords.length }),
    });
  },

  toHistoryItem(record: MoodRecord, locale: Locale): MoodHistoryItem {
    const today = todayKey();
    const yesterday = addDaysKey(today, -1);
    const dateLabel =
      record.date === today
        ? t('common.today')
        : record.date === yesterday
          ? t('common.yesterday')
          : formatShortDate(record.date, locale);
    return {
      id: record.id,
      mood: record.mood,
      moodLabel: moodLabel(record.mood, locale),
      dateLabel,
      timeLabel: formatTime(record.timestamp, locale),
      intensity: record.intensity,
      dots: Array.from({ length: 5 }, (_, index) => index < record.intensity),
      note: record.note || '',
      sourceLabel: record.source === 'ai' ? t('moods.aiSource') : t('moods.manual'),
      isAi: record.source === 'ai',
      entryId: record.entryId,
    };
  },

  refreshPrompts(resetIndex = false) {
    const now = new Date();
    const daySeed = Math.floor(
      (parseDateKey(todayKey()).getTime() - new Date(now.getFullYear(), 0, 0).getTime()) / 86400000
    );
    if (resetIndex || !this.data.reflectionPrompt) {
      const index = Math.abs(daySeed) % 5;
      this.setData({ reflectionPrompt: this.promptAt(this.isMorning() ? 'morning' : 'evening', index) });
    }
    if (resetIndex || !this.data.gratitudePrompt) {
      const index = Math.abs(daySeed + 2) % 5;
      this.setData({ gratitudePrompt: this.promptAt('gratitude', index) });
    }
  },

  isMorning(): boolean {
    return new Date().getHours() < 12;
  },

  promptAt(kind: 'morning' | 'evening' | 'gratitude', index: number): string {
    return t(`prompts.${kind}.${index % 5}`);
  },

  onCheckinMood(event: WechatMiniprogram.CustomEvent) {
    this.setData({ checkinMood: event.detail.mood || '' });
  },

  onIntensityChange(event: WechatMiniprogram.SliderChange) {
    const intensity = Math.max(1, Math.min(5, Number(event.detail.value) || 3));
    this.setData({ checkinIntensity: intensity, checkinIntensityLabel: intensityLabel(intensity) });
  },

  onCheckinNote(event: WechatMiniprogram.Input) {
    this.setData({ checkinNote: event.detail.value });
  },

  onSaveMood() {
    const mood = this.data.checkinMood as MoodId;
    if (!mood) {
      wx.showToast({ title: t('moods.needMood'), icon: 'none' });
      return;
    }
    const now = new Date();
    container.moods.add({
      date: todayKey(),
      timestamp: now.toISOString(),
      mood,
      intensity: this.data.checkinIntensity,
      note: String(this.data.checkinNote || '').trim() || undefined,
      source: 'manual',
    });
    this.setData({
      checkinMood: '',
      checkinIntensity: 3,
      checkinIntensityLabel: intensityLabel(3),
      checkinNote: '',
    });
    this.refreshData();
    wx.showToast({ title: t('moods.saved'), icon: 'success' });
  },

  onRefreshReflection() {
    const current = this.data.reflectionPrompt;
    let next = current;
    for (let attempt = 0; attempt < 5; attempt += 1) {
      const candidate = this.promptAt(this.isMorning() ? 'morning' : 'evening', Math.floor(Math.random() * 5));
      if (candidate !== current) {
        next = candidate;
        break;
      }
    }
    this.setData({ reflectionPrompt: next });
  },

  onRefreshGratitude() {
    const current = this.data.gratitudePrompt;
    let next = current;
    for (let attempt = 0; attempt < 5; attempt += 1) {
      const candidate = this.promptAt('gratitude', Math.floor(Math.random() * 5));
      if (candidate !== current) {
        next = candidate;
        break;
      }
    }
    this.setData({ gratitudePrompt: next });
  },

  onWriteReflection() {
    if (!this.data.reflectionPrompt) return;
    openEditor(todayKey(), this.data.reflectionPrompt);
  },

  onWriteGratitude() {
    if (!this.data.gratitudePrompt) return;
    openEditor(todayKey(), this.data.gratitudePrompt);
  },

  onOpenCompanion() {
    openCompanion();
  },

  breathingLabel(phase: string, ui?: WellbeingUi): string {
    const labels = ui || (this.data.ui as WellbeingUi);
    if (phase === 'inhale') return labels.inhale;
    if (phase === 'hold') return labels.hold;
    if (phase === 'exhale') return labels.exhale;
    return labels.ready;
  },

  onToggleBreathing() {
    if (this.data.breathingActive) {
      this.stopBreathing();
    } else {
      this.startBreathing();
    }
  },

  startBreathing() {
    this.clearBreathingTimer();
    const timers = (this as any)._timers || {};
    (this as any)._timers = timers;
    (this as any)._breathePhase = 'inhale';
    (this as any)._breatheLeft = 4;
    (this as any)._breatheCycles = 0;
    this.setData({
      breathingActive: true,
      breathingPhase: 'inhale',
      breathingPhaseLabel: this.breathingLabel('inhale'),
      breathingCountdown: 4,
      breathingCycles: 0,
      breathingCyclesLabel: t('wellbeing.cycles', { count: 0 }),
    });
    timers.breathe = setInterval(() => this.tickBreathing(), 1000);
  },

  tickBreathing() {
    const phase = (this as any)._breathePhase as 'inhale' | 'hold' | 'exhale';
    let left = Number((this as any)._breatheLeft) || 0;
    let cycles = Number((this as any)._breatheCycles) || 0;
    left -= 1;
    if (left <= 0) {
      if (phase === 'inhale') {
        (this as any)._breathePhase = 'hold';
        left = 4;
      } else if (phase === 'hold') {
        (this as any)._breathePhase = 'exhale';
        left = 6;
      } else {
        cycles += 1;
        (this as any)._breathePhase = 'inhale';
        left = 4;
      }
    }
    (this as any)._breatheLeft = left;
    (this as any)._breatheCycles = cycles;
    const nextPhase = (this as any)._breathePhase as 'inhale' | 'hold' | 'exhale';
    this.setData({
      breathingPhase: nextPhase,
      breathingPhaseLabel: this.breathingLabel(nextPhase),
      breathingCountdown: left,
      breathingCycles: cycles,
      breathingCyclesLabel: t('wellbeing.cycles', { count: cycles }),
    });
  },

  clearBreathingTimer() {
    const timers = (this as any)._timers || {};
    if (timers.breathe) {
      clearInterval(timers.breathe);
      timers.breathe = null;
    }
  },

  stopBreathing() {
    this.clearBreathingTimer();
    if (!this.data.breathingActive) return;
    (this as any)._breathePhase = 'idle';
    (this as any)._breatheLeft = 0;
    this.setData({
      breathingActive: false,
      breathingPhase: 'idle',
      breathingPhaseLabel: this.breathingLabel('idle'),
      breathingCountdown: 0,
      breathingCyclesLabel: '',
    });
  },

  onOpenMoodEditor(event: WechatMiniprogram.TouchEvent) {
    const id = event.currentTarget.dataset.id as string;
    const record = container.moods.getById(id);
    if (!record) return;
    this.setData({
      editMoodVisible: true,
      editingRecordId: id,
      editMood: record.mood,
      editIntensity: record.intensity,
      editIntensityLabel: intensityLabel(record.intensity),
      editNote: record.note || '',
    });
    this.setTabBarHidden(true);
  },

  onCloseMoodEditor() {
    this.setData({ editMoodVisible: false, editingRecordId: '' });
    this.setTabBarHidden(false);
  },

  onEditMoodChange(event: WechatMiniprogram.CustomEvent) {
    this.setData({ editMood: event.detail.mood || '' });
  },

  onEditIntensityChange(event: WechatMiniprogram.SliderChange) {
    const intensity = Math.max(1, Math.min(5, Number(event.detail.value) || 3));
    this.setData({ editIntensity: intensity, editIntensityLabel: intensityLabel(intensity) });
  },

  onEditNote(event: WechatMiniprogram.Input) {
    this.setData({ editNote: event.detail.value });
  },

  onSaveMoodEdit() {
    const id = this.data.editingRecordId;
    if (!id) return;
    const mood = this.data.editMood as MoodId;
    if (!mood) {
      wx.showToast({ title: t('moods.needMood'), icon: 'none' });
      return;
    }
    const record = container.moods.getById(id);
    const updated = container.moods.update(id, {
      mood,
      intensity: this.data.editIntensity,
      note: String(this.data.editNote || '').trim() || undefined,
      source: 'manual',
    });
    if (updated && updated.entryId) {
      const entry = container.journal.getById(updated.entryId);
      if (entry) {
        container.journal.update(updated.entryId, {
          mood,
          moodSource: 'manual',
          moodIntensity: this.data.editIntensity,
        });
      }
    }
    this.setData({ editMoodVisible: false, editingRecordId: '' });
    this.setTabBarHidden(false);
    this.refreshData();
    wx.showToast({ title: t('moods.updated'), icon: 'success' });
  },

  onDeleteMoodEdit() {
    const id = this.data.editingRecordId;
    if (!id) return;
    wx.showModal({
      title: t('moods.deleteTitle'),
      content: t('moods.deleteBody'),
      confirmText: t('moods.delete'),
      confirmColor: '#B46455',
      cancelText: t('common.cancel'),
      success: (res) => {
        if (!res.confirm) return;
        const record = container.moods.getById(id);
        const removed = container.moods.remove(id);
        if (removed && record && record.entryId) {
          const entry = container.journal.getById(record.entryId);
          if (entry) {
            container.journal.update(record.entryId, {
              mood: undefined,
              moodSource: undefined,
              moodIntensity: undefined,
            });
          }
        }
        this.setData({ editMoodVisible: false, editingRecordId: '' });
        this.setTabBarHidden(false);
        this.refreshData();
        wx.showToast({ title: t('moods.deleted'), icon: 'success' });
      },
    });
  },

  setTabBarHidden(hidden: boolean) {
    try {
      const tabBar = (this as any).getTabBar && (this as any).getTabBar();
      if (tabBar && tabBar.setHidden) tabBar.setHidden(hidden);
      else if (tabBar && tabBar.setData) tabBar.setData({ hidden });
    } catch (error) {
      // The tab bar may not be mounted yet.
    }
  },

  refreshTabBar(index: number) {
    try {
      const tabBar = (this as any).getTabBar && (this as any).getTabBar();
      if (tabBar && tabBar.refresh) tabBar.refresh(index);
    } catch (error) {
      // The custom tab bar may not be mounted yet.
    }
  },

  noop() {},
});
