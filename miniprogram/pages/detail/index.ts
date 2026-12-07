import { container } from '../../services/container';
import { getCurrentLocale, getLocaleNativeName, moodLabel, t } from '../../i18n/index';
import { AIAnalysis, AIAnalysisResult, JournalEntry, Locale, MediaAttachment, MoodId } from '../../models/index';
import { formatDateHeader, formatDuration, formatTime } from '../../utils/dates';
import { openEditorForEntry, safeBack } from '../../services/navigation';
import { getPageThemeData, syncPageTheme } from '../../theme/index';

interface DetailUi {
  navTitle: string;
  more: string;
  edit: string;
  favorite: string;
  unfavorite: string;
  delete: string;
  timeLabel: string;
  mediaTitle: string;
  emptyContent: string;
  aiTitle: string;
  aiSubtitle: string;
  aiGenerate: string;
  aiRegenerate: string;
  aiProcessing: string;
  aiProcessingHint: string;
  aiFailed: string;
  aiFailedBody: string;
  aiNotAnalyzed: string;
  aiSummary: string;
  aiTopics: string;
  aiKeyEvents: string;
  aiQuestions: string;
  aiSuggestions: string;
  aiSuggestedMood: string;
  aiUseMood: string;
  aiManualMoodPreserved: string;
  aiOutdated: string;
  aiRegenerateHint: string;
  aiDisclaimer: string;
  aiCompare: string;
  aiOriginal: string;
  aiImproved: string;
  aiApply: string;
  aiRevert: string;
  missingMedia: string;
  missingMediaBody: string;
  fileUnavailable: string;
  close: string;
  tags: string;
  location: string;
}

interface DetailMedia {
  id: string;
  type: string;
  localPath: string;
  displayPath: string;
  poster: string;
  isPhoto: boolean;
  isVideo: boolean;
  isAudio: boolean;
  isHandwriting: boolean;
  missing: boolean;
  durationSeconds: number;
  durationLabel: string;
  typeLabel: string;
}

Page({
  data: {
    ...getPageThemeData(),
    locale: 'zh-CN' as Locale,
    loaded: false,
    entryId: '',
    ui: {} as DetailUi,
    title: '',
    displayTitle: '',
    content: '',
    hasContent: false,
    dateLabel: '',
    timeLabel: '',
    mood: '' as MoodId | '',
    moodLabel: '',
    favorite: false,
    tags: [] as string[],
    location: '',
    media: [] as DetailMedia[],
    missingCount: 0,
    aiStatus: 'none' as 'none' | 'processing' | 'completed' | 'failed',
    aiSummary: '',
    aiRefinedText: '',
    aiHasRefined: false,
    aiTopics: [] as string[],
    aiKeyEvents: [] as string[],
    aiQuestions: [] as string[],
    aiSuggestions: [] as string[],
    aiSuggestedMood: '' as MoodId | '',
    aiSuggestedMoodLabel: '',
    aiOutdated: false,
    aiLanguageLabel: '',
    aiCanUseMood: false,
    aiManualMoodPreserved: false,
    aiCanRevert: false,
    compareVisible: false,
    compareOriginal: '',
    compareImproved: '',
    hasTags: false,
    hasLocation: false,
  },

  onLoad(options: Record<string, string>) {
    if (!container.auth.getCurrentUser() && container.auth.isLoggedOut()) {
      wx.reLaunch({ url: '/pages/welcome/index' });
      return;
    }
    const id = options && options.id;
    if (!id) {
      wx.showModal({
        title: t('errors.entryNotFound'),
        content: t('errors.genericBody'),
        showCancel: false,
        success: () => safeBack(),
      });
      return;
    }
    this.setupUi(getCurrentLocale());
    this.setData({ entryId: id });
    this.loadEntry(true);
  },

  onShow() {
    syncPageTheme(this);
    if (!this.data.entryId) return;
    const locale = getCurrentLocale();
    if (locale !== this.data.locale) {
      this.setupUi(locale);
    }
    if (this.data.loaded) {
      this.loadEntry(false);
    }
  },

  setupUi(locale: Locale) {
    const ui: DetailUi = {
      navTitle: t('detail.title'),
      more: t('detail.more'),
      edit: t('detail.edit'),
      favorite: t('detail.favorite'),
      unfavorite: t('detail.unfavorite'),
      delete: t('detail.delete'),
      timeLabel: t('detail.timeLabel'),
      mediaTitle: t('detail.mediaTitle'),
      emptyContent: t('detail.emptyContent'),
      aiTitle: t('detail.ai.title'),
      aiSubtitle: t('detail.ai.subtitle'),
      aiGenerate: t('detail.ai.generate'),
      aiRegenerate: t('detail.ai.regenerate'),
      aiProcessing: t('detail.ai.processing'),
      aiProcessingHint: t('detail.ai.processingHint'),
      aiFailed: t('detail.ai.failed'),
      aiFailedBody: t('detail.ai.failedBody'),
      aiNotAnalyzed: t('detail.ai.notAnalyzed'),
      aiSummary: t('detail.ai.summary'),
      aiTopics: t('detail.ai.topics'),
      aiKeyEvents: t('detail.ai.keyEvents'),
      aiQuestions: t('detail.ai.questions'),
      aiSuggestions: t('detail.ai.suggestions'),
      aiSuggestedMood: t('detail.ai.suggestedMood'),
      aiUseMood: t('detail.ai.useMood'),
      aiManualMoodPreserved: t('detail.ai.manualMoodPreserved'),
      aiOutdated: t('detail.ai.outdated'),
      aiRegenerateHint: t('detail.ai.regenerateHint'),
      aiDisclaimer: t('detail.ai.disclaimer'),
      aiCompare: t('detail.ai.compare'),
      aiOriginal: t('detail.ai.original'),
      aiImproved: t('detail.ai.improved'),
      aiApply: t('detail.ai.apply'),
      aiRevert: t('detail.ai.revert'),
      missingMedia: t('detail.missingMedia', { count: 0 }),
      missingMediaBody: t('detail.missingMediaBody'),
      fileUnavailable: t('detail.missingFile'),
      close: t('common.close'),
      tags: t('common.tags'),
      location: t('common.location'),
    };
    this.setData({ ui, locale });
  },

  loadEntry(scrollToTop: boolean) {
    const entry = container.journal.getById(this.data.entryId);
    if (!entry || entry.deleted) {
      if (scrollToTop) {
        wx.showModal({
          title: t('errors.entryNotFound'),
          content: t('errors.genericBody'),
          showCancel: false,
          success: () => safeBack(),
        });
      } else {
        safeBack();
      }
      return;
    }
    const locale = this.data.locale as Locale;
    const prepared = this.prepareMedia(entry.media, locale);
    const missingCount = prepared.filter((item) => item.missing).length;
    this.setData(
      {
        loaded: true,
        title: entry.title,
        displayTitle: entry.title || t('common.untitled'),
        content: entry.content,
        hasContent: Boolean(entry.content && entry.content.trim()),
        dateLabel: formatDateHeader(entry.diaryDate, locale),
        timeLabel: formatTime(entry.diaryTime, locale),
        mood: entry.mood || '',
        moodLabel: entry.mood ? moodLabel(entry.mood, locale) : '',
        favorite: entry.favorite,
        tags: entry.tags || [],
        hasTags: Boolean(entry.tags && entry.tags.length),
        location: entry.location || '',
        hasLocation: Boolean(entry.location),
        media: prepared,
        missingCount,
        ui: {
          ...(this.data.ui as DetailUi),
          missingMedia:
            missingCount > 0
              ? t('detail.missingMedia', { count: missingCount })
              : '',
        },
      },
      () => {
        this.applyAIState(entry.ai, entry);
        if (scrollToTop) wx.pageScrollTo({ scrollTop: 0, duration: 0 });
      }
    );
  },

  prepareMedia(media: MediaAttachment[], locale: Locale): DetailMedia[] {
    return (media || []).map((item) => ({
      id: item.id,
      type: item.type,
      localPath: item.localPath,
      displayPath: item.thumbPath || item.localPath,
      poster: item.thumbPath || '',
      isPhoto: item.type === 'photo',
      isVideo: item.type === 'video',
      isAudio: item.type === 'audio',
      isHandwriting: item.type === 'handwriting',
      missing: !container.media.exists(item.localPath),
      durationSeconds: Number(item.durationSeconds) || 0,
      durationLabel: item.durationSeconds ? formatDuration(item.durationSeconds) : '',
      typeLabel: t(`common.${item.type === 'audio' ? 'audio' : item.type}`),
    }));
  },

  applyAIState(ai: AIAnalysis | undefined, entry: JournalEntry) {
    if (!ai || !ai.status || ai.status === 'idle') {
      this.setData({ aiStatus: 'none' });
      return;
    }
    if (ai.status === 'processing') {
      // A saved processing state can only be stale after an interrupted run.
      this.setData({ aiStatus: 'failed' });
      return;
    }
    if (ai.status === 'failed') {
      this.setData({ aiStatus: 'failed' });
      return;
    }
    const locale = this.data.locale as Locale;
    const language = ai.language || locale;
    this.setData({
      aiStatus: 'completed',
      aiSummary: ai.summary || '',
      aiRefinedText: ai.refinedText || '',
      aiHasRefined: Boolean(ai.refinedText),
      aiTopics: ai.topics || [],
      aiKeyEvents: ai.keyEvents || [],
      aiQuestions: ai.reflectionQuestions || [],
      aiSuggestions: ai.suggestions || [],
      aiSuggestedMood: ai.suggestedMood || '',
      aiSuggestedMoodLabel: ai.suggestedMood ? moodLabel(ai.suggestedMood, locale) : '',
      aiOutdated: Boolean(ai.outdated),
      aiLanguageLabel: t('ai.responseLanguage', { language: getLocaleNativeName(language) }),
      aiCanUseMood: Boolean(ai.suggestedMood && !entry.mood),
      aiManualMoodPreserved: Boolean(ai.suggestedMood && entry.mood),
      aiCanRevert: Boolean(ai.previousContent && entry.content === ai.refinedText),
    });
  },

  onMore() {
    const ui = this.data.ui as DetailUi;
    const actions = [ui.edit, this.data.favorite ? ui.unfavorite : ui.favorite, ui.delete];
    wx.showActionSheet({
      itemList: actions,
      success: (res) => {
        if (res.tapIndex === 0) this.onEdit();
        if (res.tapIndex === 1) this.onToggleFavorite();
        if (res.tapIndex === 2) this.onDelete();
      },
    });
  },

  onEdit() {
    openEditorForEntry(this.data.entryId);
  },

  onToggleFavorite() {
    const entry = container.journal.toggleFavorite(this.data.entryId);
    if (!entry) return;
    this.setData({ favorite: entry.favorite });
    wx.showToast({
      title: entry.favorite ? t('detail.favoriteAdded') : t('detail.favoriteRemoved'),
      icon: 'none',
    });
  },

  onDelete() {
    wx.showModal({
      title: t('detail.deleteTitle'),
      content: t('detail.deleteBody'),
      confirmText: t('common.delete'),
      confirmColor: '#B46455',
      cancelText: t('common.cancel'),
      success: (res) => {
        if (!res.confirm) return;
        const entry = container.journal.getById(this.data.entryId);
        const deleted = container.journal.softDelete(this.data.entryId);
        if (!deleted) return;
        getApp<IAppOption>().globalData.pendingDiaryDate = entry ? entry.diaryDate : undefined;
        wx.showToast({ title: t('detail.deletedToast'), icon: 'success' });
        setTimeout(() => wx.switchTab({ url: '/pages/diary/index' }), 450);
      },
    });
  },

  onPreviewImage(event: WechatMiniprogram.TouchEvent) {
    const path = event.currentTarget.dataset.path as string;
    if (!path) return;
    const images = (this.data.media as DetailMedia[])
      .filter((item) => (item.isPhoto || item.isHandwriting) && !item.missing)
      .map((item) => item.localPath);
    if (!images.length) {
      wx.showToast({ title: t('common.fileUnavailable'), icon: 'none' });
      return;
    }
    wx.previewImage({
      urls: images,
      current: path,
      fail: () => wx.showToast({ title: t('common.fileUnavailable'), icon: 'none' }),
    });
  },

  async onGenerateAI() {
    if (this.data.aiStatus === 'processing') return;
    const entry = container.journal.getById(this.data.entryId);
    if (!entry) return;
    const capturedContent = entry.content;
    const capturedTitle = entry.title;
    this.setData({
      aiStatus: 'processing',
      compareVisible: false,
    });
    try {
      const settings = container.settings.get();
      const result: AIAnalysisResult = await container.ai.analyze({
        title: entry.title,
        content: entry.content,
        mood: entry.mood,
        locale: this.data.locale as Locale,
        responseLanguage: settings.aiLanguage,
      });
      const current = container.journal.getById(this.data.entryId);
      if (!current) return;
      const ai: AIAnalysis = {
        status: 'completed',
        summary: result.summary,
        refinedText: result.refinedText,
        suggestedMood: result.suggestedMood,
        topics: result.topics,
        keyEvents: result.keyEvents,
        reflectionQuestions: result.reflectionQuestions,
        suggestions: result.suggestions,
        generatedAt: result.generatedAt,
        language: result.language,
        outdated: current.content !== capturedContent || current.title !== capturedTitle,
      };
      container.journal.update(this.data.entryId, { ai });
      this.loadEntry(false);
    } catch (error) {
      this.setData({ aiStatus: 'failed' });
    }
  },

  openCompare() {
    if (!this.data.aiHasRefined) return;
    this.setData({
      compareVisible: true,
      compareOriginal: this.data.content,
      compareImproved: this.data.aiRefinedText,
    });
  },

  closeCompare() {
    this.setData({ compareVisible: false });
  },

  onApplyRefined() {
    wx.showModal({
      title: t('detail.ai.applyTitle'),
      content: t('detail.ai.applyBody'),
      confirmText: t('detail.ai.applyConfirm'),
      cancelText: t('common.cancel'),
      success: (res) => {
        if (!res.confirm) return;
        const entry = container.journal.getById(this.data.entryId);
        if (!entry) return;
        const oldContent = entry.content;
        const ai: AIAnalysis = {
          ...(entry.ai || { status: 'completed' }),
          status: 'completed',
          previousContent: oldContent,
          appliedAt: new Date().toISOString(),
          outdated: false,
        };
        container.journal.update(this.data.entryId, {
          content: this.data.aiRefinedText,
          ai,
        });
        this.setData({ compareVisible: false });
        this.loadEntry(false);
        wx.showToast({ title: t('detail.ai.applied'), icon: 'success' });
      },
    });
  },

  onRevertRefined() {
    wx.showModal({
      title: t('detail.ai.revertTitle'),
      content: t('detail.ai.revertBody'),
      confirmText: t('detail.ai.revertConfirm'),
      cancelText: t('common.cancel'),
      success: (res) => {
        if (!res.confirm) return;
        const entry = container.journal.getById(this.data.entryId);
        if (!entry || !entry.ai || !entry.ai.previousContent) return;
        const restored = entry.ai.previousContent;
        const ai: AIAnalysis = { ...entry.ai };
        delete ai.previousContent;
        delete ai.appliedAt;
        container.journal.update(this.data.entryId, { content: restored, ai });
        this.loadEntry(false);
        wx.showToast({ title: t('detail.ai.reverted'), icon: 'success' });
      },
    });
  },

  onUseSuggestedMood() {
    const mood = this.data.aiSuggestedMood as MoodId;
    if (!mood) return;
    const entry = container.journal.getById(this.data.entryId);
    if (!entry) return;
    if (entry.mood) {
      wx.showToast({ title: t('detail.ai.manualMoodPreserved'), icon: 'none' });
      return;
    }
    const updated = container.journal.update(this.data.entryId, {
      mood,
      moodSource: 'ai',
      moodIntensity: 3,
    });
    if (updated) {
      container.moods.upsertEntryMood(updated);
      this.loadEntry(false);
      wx.showToast({ title: t('detail.ai.moodApplied'), icon: 'success' });
    }
  },

  noop() {},
});
