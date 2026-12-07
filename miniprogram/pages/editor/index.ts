import { container } from '../../services/container';
import { getCurrentLocale, t } from '../../i18n/index';
import { JournalDraft, MediaAttachment, MediaType, MoodId, Locale } from '../../models/index';
import {
  combineDateAndTime,
  extractTimeParts,
  formatDateHeader,
  formatDuration,
  isValidDateKey,
  todayKey,
} from '../../utils/dates';
import { parseTags, tagsToInput } from '../../utils/text';
import { getActiveTheme, getPageThemeData, syncPageTheme } from '../../theme/index';

interface EditorUi {
  newTitle: string;
  editTitle: string;
  save: string;
  saving: string;
  titleLabel: string;
  titlePlaceholder: string;
  contentLabel: string;
  contentPlaceholder: string;
  moodLabel: string;
  moodHint: string;
  mediaLabel: string;
  mediaHint: string;
  whenLabel: string;
  dateLabel: string;
  timeLabel: string;
  addPhotos: string;
  takePhoto: string;
  addVideo: string;
  recordVoice: string;
  handwriting: string;
  tagsLabel: string;
  tagsPlaceholder: string;
  locationLabel: string;
  locationPlaceholder: string;
  recordingTitle: string;
  recordingHint: string;
  recordingStartHint: string;
  recordingStop: string;
  recordingPause: string;
  recordingResume: string;
  recordingCancel: string;
  maxRecording: string;
  mockDictation: string;
  mockDictationHint: string;
  draftSaved: string;
  removeMedia: string;
  localNote: string;
  audio: string;
  celebrationTitle: string;
  celebrationMessage: string;
}

interface PreparedMedia {
  id: string;
  type: MediaType;
  localPath: string;
  displayPath: string;
  isAudio: boolean;
  isVideo: boolean;
  isHandwriting: boolean;
  typeLabel: string;
  durationLabel: string;
  durationSeconds: number;
  missing: boolean;
}

interface MediaAction {
  key: string;
  label: string;
  icon: string;
}

const MAX_MEDIA = 12;
const MAX_PHOTO_BYTES = 25 * 1024 * 1024;
const MAX_VIDEO_BYTES = 60 * 1024 * 1024;
const MAX_VIDEO_SECONDS = 15;
const MAX_RECORDING_SECONDS = 300;

Page({
  data: {
    ...getPageThemeData(),
    locale: 'zh-CN' as Locale,
    ui: {} as EditorUi,
    isEditing: false,
    entryId: '',
    formReady: false,
    saving: false,
    isDirty: false,
    title: '',
    content: '',
    mood: '' as MoodId | '',
    tagsInput: '',
    location: '',
    dateKey: '',
    timeValue: '09:00',
    dateDisplay: '',
    media: [] as MediaAttachment[],
    preparedMedia: [] as PreparedMedia[],
    mediaActions: [] as MediaAction[],
    draftStatus: '',
    recordingVisible: false,
    recordingState: 'idle' as 'idle' | 'starting' | 'recording' | 'paused' | 'stopping',
    recordingSeconds: 0,
    recordingTimeLabel: '0:00',
    dictating: false,
    showCelebration: false,
    celebrationConfetti: [] as Array<{
      id: number;
      left: number;
      delay: number;
      duration: number;
      width: number;
      height: number;
      color: string;
      round: boolean;
    }>,
    lastMediaError: '',
    waveBars: Array.from({ length: 21 }, (_, index) => index + 1),
  },

  onLoad(options: Record<string, string>) {
    if (!container.auth.getCurrentUser() && container.auth.isLoggedOut()) {
      wx.reLaunch({ url: '/pages/welcome/index' });
      return;
    }
    const locale = getCurrentLocale();
    this.setupUi(locale);
    this.setupRecorder();
    const id = options && options.id ? options.id : '';
    if (id) {
      this.loadExistingEntry(id);
    } else {
      const requestedDate = options && options.date && isValidDateKey(options.date) ? options.date : todayKey();
      const now = new Date();
      const timeValue = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
      const prompt = options && options.prompt ? decodeURIComponent(options.prompt) : '';
      this.setData(
        {
          locale,
          isEditing: false,
          dateKey: requestedDate,
          timeValue,
          dateDisplay: formatDateHeader(requestedDate, locale),
          content: prompt ? `${prompt}\n\n` : '',
        },
        () => {
          this.setData({ formReady: true });
          if (prompt) this.markDirty();
          this.maybeOfferDraft();
        }
      );
    }
  },

  onShow() {
    syncPageTheme(this);
    const locale = getCurrentLocale();
    if (locale !== this.data.locale) {
      this.setupUi(locale);
      const dateKey = this.data.dateKey || todayKey();
      this.setData({
        locale,
        dateDisplay: formatDateHeader(dateKey, locale),
      });
    }
    if (!this.data.isEditing && this.data.formReady && this.data.isDirty) {
      this.saveDraftNow();
    }
  },

  onHide() {
    if (this.data.recordingVisible) {
      this.cancelRecording();
    }
  },

  onUnload() {
    this.clearRecordingTimer();
    if (this.data.recordingVisible) {
      const recorder = (this as any)._recorder;
      try {
        (this as any)._discardRecording = true;
        recorder && recorder.stop();
      } catch (error) {
        // Nothing else to clean up if the recorder never started.
      }
    }
    const timers = (this as any)._timers || {};
    if (timers.draft) clearTimeout(timers.draft);
    if (timers.draftStatus) clearTimeout(timers.draftStatus);
    if (timers.celebration) clearTimeout(timers.celebration);
    this.detachRecorder();
  },

  setupUi(locale: Locale) {
    const ui: EditorUi = {
      newTitle: t('editor.newEntryTitle'),
      editTitle: t('editor.editEntryTitle'),
      save: t('common.save'),
      saving: t('common.saving'),
      titleLabel: t('editor.titleLabel'),
      titlePlaceholder: t('editor.titlePlaceholder'),
      contentLabel: t('editor.contentLabel'),
      contentPlaceholder: t('editor.contentPlaceholder'),
      moodLabel: t('editor.moodLabel'),
      moodHint: t('editor.moodHint'),
      mediaLabel: t('editor.mediaLabel'),
      mediaHint: t('editor.mediaHint'),
      whenLabel: t('editor.whenLabel'),
      dateLabel: t('editor.dateLabel'),
      timeLabel: t('editor.timeLabel'),
      addPhotos: t('editor.addPhotos'),
      takePhoto: t('editor.takePhoto'),
      addVideo: t('editor.addVideo'),
      recordVoice: t('editor.recordVoice'),
      handwriting: t('editor.handwriting'),
      tagsLabel: t('editor.tagsLabel'),
      tagsPlaceholder: t('editor.tagsPlaceholder'),
      locationLabel: t('editor.locationLabel'),
      locationPlaceholder: t('editor.locationPlaceholder'),
      recordingTitle: t('editor.recordingTitle'),
      recordingHint: t('editor.recordingHint'),
      recordingStartHint: t('editor.recordingStartHint'),
      recordingStop: t('editor.recordingStop'),
      recordingPause: t('editor.recordingPause'),
      recordingResume: t('editor.recordingResume'),
      recordingCancel: t('editor.recordingCancel'),
      maxRecording: t('editor.maxRecording'),
      mockDictation: t('editor.mockDictation'),
      mockDictationHint: t('editor.mockDictationHint'),
      draftSaved: t('editor.draftSaved'),
      removeMedia: t('editor.removeMediaA11y'),
      localNote: t('editor.mediaHint'),
      audio: t('common.audio'),
      celebrationTitle: t('editor.celebrationTitle'),
      celebrationMessage: t('editor.celebrationSubtitle'),
    };
    this.setData({
      locale,
      ui,
      mediaActions: [
        { key: 'photos', label: ui.addPhotos, icon: `photo-${getActiveTheme()}` },
        { key: 'camera', label: ui.takePhoto, icon: `camera-${getActiveTheme()}` },
        { key: 'video', label: ui.addVideo, icon: `video-${getActiveTheme()}` },
        { key: 'voice', label: ui.recordVoice, icon: `mic-${getActiveTheme()}` },
        { key: 'draw', label: ui.handwriting, icon: `pen-${getActiveTheme()}` },
      ],
    });
  },

  loadExistingEntry(id: string) {
    const entry = container.journal.getById(id);
    if (!entry || entry.deleted) {
      wx.showModal({
        title: t('errors.entryNotFound'),
        content: t('errors.genericBody'),
        showCancel: false,
        success: () => wx.navigateBack(),
      });
      return;
    }
    const locale = this.data.locale as Locale;
    const time = extractTimeParts(entry.diaryTime);
    const tagsSeparator = locale === 'en' ? ', ' : locale === 'ja' ? '、' : '，';
    this.setData(
      {
        isEditing: true,
        entryId: id,
        formReady: false,
        title: entry.title || '',
        content: entry.content || '',
        mood: entry.mood || '',
        tagsInput: entry.tags.join(tagsSeparator),
        location: entry.location || '',
        dateKey: entry.diaryDate,
        timeValue: `${time.hours}:${time.minutes}`,
        dateDisplay: formatDateHeader(entry.diaryDate, locale),
        media: entry.media,
        isDirty: false,
      },
      () => {
        this.prepareMedia();
        this.setData({ formReady: true });
      }
    );
  },

  prepareMedia() {
    const prepared = (this.data.media as MediaAttachment[]).map((media) => ({
      id: media.id,
      type: media.type,
      localPath: media.localPath,
      displayPath: media.thumbPath || media.localPath,
      isAudio: media.type === 'audio',
      isVideo: media.type === 'video',
      isHandwriting: media.type === 'handwriting',
      typeLabel: t(`common.${media.type === 'audio' ? 'audio' : media.type}`),
      durationLabel: media.durationSeconds ? formatDuration(media.durationSeconds) : '',
      durationSeconds: Number(media.durationSeconds) || 0,
      missing: Boolean(media.missing),
    }));
    this.setData({ preparedMedia: prepared });
  },

  setupRecorder() {
    if ((this as any)._recorder) return;
    const recorder = wx.getRecorderManager();
    const timers = (this as any)._timers || {};
    (this as any)._timers = timers;
    const onStart = () => {
      if (!this.data.recordingVisible) return;
      (this as any)._recordingElapsed = 0;
      (this as any)._segmentStartedAt = Date.now();
      this.setData({
        recordingState: 'recording',
        recordingSeconds: 0,
        recordingTimeLabel: '0:00',
      });
      this.startRecordingTimer();
    };
    const onStop = (result: WechatMiniprogram.OnStopListenerResult) => {
      this.clearRecordingTimer();
      const discard = (this as any)._discardRecording;
      const durationMs = Number(result && result.duration) || Number((this as any)._recordingElapsed) || 0;
      const tempPath = result && result.tempFilePath;
      (this as any)._discardRecording = false;
      this.setData({
        recordingVisible: false,
        recordingState: 'idle',
        recordingSeconds: 0,
        recordingTimeLabel: '0:00',
      });
      if (discard || !tempPath) return;
      if (durationMs < 700) {
        wx.showToast({ title: t('editor.recordingTooShort'), icon: 'none' });
        return;
      }
      this.addRecordedAudio(tempPath, durationMs / 1000);
    };
    const onError = () => {
      this.clearRecordingTimer();
      this.setData({
        recordingVisible: false,
        recordingState: 'idle',
        recordingSeconds: 0,
        recordingTimeLabel: '0:00',
      });
      wx.showModal({
        title: t('editor.recordingFailed'),
        content: t('errors.recordPermission'),
        confirmText: t('editor.openSettings'),
        cancelText: t('common.cancel'),
        success: (res) => {
          if (res.confirm) wx.openSetting();
        },
      });
    };
    const onPause = () => {
      if (this.data.recordingState === 'recording') {
        this.setData({ recordingState: 'paused' });
      }
    };
    const onResume = () => {
      if (this.data.recordingState === 'paused') {
        this.setData({ recordingState: 'recording' });
      }
    };
    recorder.onStart(onStart);
    recorder.onStop(onStop);
    recorder.onError(onError);
    recorder.onPause(onPause);
    recorder.onResume(onResume);
    (this as any)._recorder = recorder;
    (this as any)._recorderHandlers = { onStart, onStop, onError, onPause, onResume };
  },

  detachRecorder() {
    const recorder = (this as any)._recorder;
    const handlers = (this as any)._recorderHandlers;
    if (!recorder || !handlers) return;
    try {
      (recorder as any).offStart && (recorder as any).offStart(handlers.onStart);
      (recorder as any).offStop && (recorder as any).offStop(handlers.onStop);
      (recorder as any).offError && (recorder as any).offError(handlers.onError);
      (recorder as any).offPause && (recorder as any).offPause(handlers.onPause);
      (recorder as any).offResume && (recorder as any).offResume(handlers.onResume);
    } catch (error) {
      // Older base libraries may not support removing recorder listeners.
    }
    (this as any)._recorder = null;
    (this as any)._recorderHandlers = null;
  },

  startRecordingTimer() {
    this.clearRecordingTimer();
    const timers = (this as any)._timers || {};
    (this as any)._timers = timers;
    timers.record = setInterval(() => {
      if (this.data.recordingState !== 'recording') return;
      const base = Number((this as any)._recordingElapsed) || 0;
      const segment = Number((this as any)._segmentStartedAt) || Date.now();
      const ms = base + (Date.now() - segment);
      const seconds = Math.min(MAX_RECORDING_SECONDS, Math.floor(ms / 1000));
      this.setData({ recordingSeconds: seconds, recordingTimeLabel: formatDuration(seconds) });
      if (seconds >= MAX_RECORDING_SECONDS) {
        this.finishRecording();
      }
    }, 250);
  },

  clearRecordingTimer() {
    const timers = (this as any)._timers || {};
    if (timers.record) {
      clearInterval(timers.record);
      timers.record = null;
    }
  },

  onTitleInput(event: WechatMiniprogram.Input) {
    this.setData({ title: event.detail.value });
    this.markDirty();
  },

  onContentInput(event: WechatMiniprogram.Input) {
    this.setData({ content: event.detail.value });
    this.markDirty();
  },

  onTagsInput(event: WechatMiniprogram.Input) {
    this.setData({ tagsInput: event.detail.value });
    this.markDirty();
  },

  onLocationInput(event: WechatMiniprogram.Input) {
    this.setData({ location: event.detail.value });
    this.markDirty();
  },

  onMoodChange(event: WechatMiniprogram.CustomEvent) {
    const mood = (event.detail && event.detail.mood) || '';
    this.setData({ mood });
    this.markDirty();
  },

  onDateChange(event: WechatMiniprogram.PickerChange) {
    const dateKey = String(event.detail.value);
    this.setData({
      dateKey,
      dateDisplay: formatDateHeader(dateKey, this.data.locale as Locale),
    });
    this.markDirty();
  },

  onTimeChange(event: WechatMiniprogram.PickerChange) {
    this.setData({ timeValue: String(event.detail.value) });
    this.markDirty();
  },

  markDirty() {
    if (!this.data.formReady) return;
    this.setData({ isDirty: true });
    this.scheduleDraft();
  },

  scheduleDraft() {
    if (this.data.isEditing) return;
    const timers = (this as any)._timers || {};
    (this as any)._timers = timers;
    if (timers.draft) clearTimeout(timers.draft);
    timers.draft = setTimeout(() => this.saveDraftNow(), 450);
  },

  saveDraftNow() {
    if (this.data.isEditing || !this.data.formReady) return;
    const hasSomething =
      Boolean(this.data.title.trim()) ||
      Boolean(this.data.content.trim()) ||
      (this.data.media as MediaAttachment[]).length > 0 ||
      Boolean(this.data.mood) ||
      Boolean(this.data.location.trim());
    if (!hasSomething) {
      container.journal.clearDraft();
      return;
    }
    const draft: JournalDraft = {
      id: 'draft',
      dateKey: this.data.dateKey,
      title: this.data.title,
      content: this.data.content,
      mood: (this.data.mood || undefined) as MoodId | undefined,
      media: this.data.media,
      tags: parseTags(this.data.tagsInput),
      location: this.data.location,
      time: this.data.timeValue,
      updatedAt: new Date().toISOString(),
    };
    try {
      container.journal.saveDraft(draft);
      this.showDraftStatus();
    } catch (error) {
      // Autosave is best-effort; a manual save will surface any storage error.
    }
  },

  showDraftStatus() {
    const timers = (this as any)._timers || {};
    (this as any)._timers = timers;
    this.setData({ draftStatus: t('editor.draftSaved') });
    if (timers.draftStatus) clearTimeout(timers.draftStatus);
    timers.draftStatus = setTimeout(() => this.setData({ draftStatus: '' }), 1800);
  },

  maybeOfferDraft() {
    let draft: JournalDraft | null = null;
    try {
      draft = container.journal.getDraft();
    } catch (error) {
      draft = null;
    }
    if (!draft) return;
    const updated = new Date(draft.updatedAt).getTime();
    if (Number.isNaN(updated) || Date.now() - updated > 7 * 86400000) {
      this.discardDraftData(draft);
      return;
    }
    setTimeout(() => {
      wx.showModal({
        title: t('editor.draftFoundTitle'),
        content: t('editor.draftFoundBody'),
        confirmText: t('editor.restoreDraft'),
        cancelText: t('editor.discardDraft'),
        success: (res) => {
          if (res.confirm) {
            this.restoreDraft(draft!);
          } else {
            this.discardDraftData(draft!);
          }
        },
      });
    }, 260);
  },

  restoreDraft(draft: JournalDraft) {
    const locale = this.data.locale as Locale;
    const tagsSeparator = locale === 'en' ? ', ' : locale === 'ja' ? '、' : '，';
    this.setData(
      {
        dateKey: draft.dateKey,
        dateDisplay: formatDateHeader(draft.dateKey, locale),
        timeValue: draft.time,
        title: draft.title || '',
        content: draft.content || '',
        mood: draft.mood || '',
        tagsInput: (draft.tags || []).join(tagsSeparator),
        location: draft.location || '',
        media: draft.media || [],
        isDirty: true,
      },
      () => {
        this.prepareMedia();
        this.showDraftStatus();
      }
    );
  },

  async discardDraftData(draft: JournalDraft) {
    container.journal.clearDraft();
    const paths: string[] = [];
    (draft.media || []).forEach((media) => {
      if (media.localPath) paths.push(media.localPath);
      if (media.thumbPath) paths.push(media.thumbPath);
    });
    for (const path of paths) {
      if (!container.journal.isPathReferenced(path)) {
        await container.media.deleteByPath(path);
      }
    }
    this.setData({ draftStatus: '' });
  },

  onMediaAction(event: WechatMiniprogram.TouchEvent) {
    const action = event.currentTarget.dataset.action as string;
    if (this.data.media.length >= MAX_MEDIA) {
      wx.showToast({ title: t('editor.mediaLimit', { count: MAX_MEDIA }), icon: 'none' });
      return;
    }
    switch (action) {
      case 'photos':
        this.choosePhotos('album');
        break;
      case 'camera':
        this.choosePhotos('camera');
        break;
      case 'video':
        this.chooseVideo();
        break;
      case 'voice':
        this.beginRecordingFlow();
        break;
      case 'draw':
        this.openHandwriting();
        break;
      default:
        break;
    }
  },

  choosePhotos(source: 'album' | 'camera') {
    const remaining = MAX_MEDIA - this.data.media.length;
    if (remaining <= 0) return;
    const count = source === 'album' ? Math.min(9, remaining) : 1;
    wx.chooseMedia({
      count,
      mediaType: ['image'],
      sourceType: [source],
      sizeType: ['original', 'compressed'],
      camera: 'back',
      success: (res) => {
        this.persistChosenPhotos(res.tempFiles || []);
      },
      fail: (error) => this.handleMediaError(error, source === 'camera' ? 'camera' : 'album'),
    });
  },

  async persistChosenPhotos(files: any[]) {
    if (!files.length) return;
    wx.showLoading({ title: t('editor.addingMedia'), mask: true });
    const added: MediaAttachment[] = [];
    let failed = false;
    try {
      for (const file of files) {
        if (Number(file.size) > MAX_PHOTO_BYTES) {
          failed = true;
          continue;
        }
        try {
          const attachment = await container.media.persistTempFile(file.tempFilePath, 'photo', {
            width: file.width,
            height: file.height,
            sizeBytes: file.size,
          });
          added.push(attachment);
        } catch (error) {
          failed = true;
          const detail = String((error as any)?.message || (error as any)?.errMsg || error || 'photo failure');
          this.setData({ lastMediaError: detail });
          console.error('[Folda] photo persistence failed', detail, (error as any)?.code);
        }
      }
      if (added.length) {
        this.setData({ media: (this.data.media as MediaAttachment[]).concat(added) });
        this.prepareMedia();
        this.markDirty();
      }
    } finally {
      wx.hideLoading();
    }
    if (failed) {
      wx.showToast({ title: t('editor.mediaAddFailed'), icon: 'none' });
    }
  },

  chooseVideo() {
    wx.showActionSheet({
      itemList: [t('editor.fromAlbum'), t('editor.recordVideo')],
      success: (res) => {
        const source = res.tapIndex === 0 ? 'album' : 'camera';
        wx.chooseMedia({
          count: 1,
          mediaType: ['video'],
          sourceType: [source],
          maxDuration: MAX_VIDEO_SECONDS,
          camera: 'back',
          success: (result) => {
            const file = (result.tempFiles || [])[0];
            if (!file) return;
            if (Number(file.duration) > MAX_VIDEO_SECONDS) {
              wx.showModal({
                title: t('errors.genericTitle'),
                content: t('editor.videoTooLong', { seconds: MAX_VIDEO_SECONDS }),
                showCancel: false,
              });
              return;
            }
            if (Number(file.size) > MAX_VIDEO_BYTES) {
              wx.showModal({
                title: t('errors.genericTitle'),
                content: t('editor.fileTooLarge', { size: '60 MB' }),
                showCancel: false,
              });
              return;
            }
            this.persistChosenVideo(file);
          },
          fail: (error) => this.handleMediaError(error, source === 'camera' ? 'camera' : 'album'),
        });
      },
      fail: () => undefined,
    });
  },

  async persistChosenVideo(file: any) {
    wx.showLoading({ title: t('editor.addingMedia'), mask: true });
    try {
      const attachment = await container.media.persistTempFile(file.tempFilePath, 'video', {
        durationSeconds: Number(file.duration) || 0,
        width: file.width,
        height: file.height,
        sizeBytes: file.size,
        thumbTempPath: file.thumbTempFilePath,
      });
      this.setData({ media: (this.data.media as MediaAttachment[]).concat([attachment]) });
      this.prepareMedia();
      this.markDirty();
    } catch (error) {
      const detail = String((error as any)?.message || (error as any)?.errMsg || error || 'video failure');
      this.setData({ lastMediaError: detail });
      console.error('[Folda] video persistence failed', detail, (error as any)?.code);
      this.showMediaError(error);
    } finally {
      wx.hideLoading();
    }
  },

  openHandwriting() {
    wx.navigateTo({
      url: '/pages/handwriting/index',
      events: {
        handwritingSaved: (payload: { tempFilePath: string }) => {
          if (payload && payload.tempFilePath) {
            this.persistHandwriting(payload.tempFilePath);
          }
        },
      },
    });
  },

  async persistHandwriting(tempFilePath: string) {
    wx.showLoading({ title: t('editor.addingMedia'), mask: true });
    try {
      const attachment = await container.media.persistTempFile(tempFilePath, 'handwriting');
      this.setData({ media: (this.data.media as MediaAttachment[]).concat([attachment]) });
      this.prepareMedia();
      this.markDirty();
      wx.showToast({ title: t('handwriting.saved'), icon: 'success' });
    } catch (error) {
      console.error('[Folda] handwriting persistence failed', error);
      this.showMediaError(error);
    } finally {
      wx.hideLoading();
    }
  },

  onRemoveMedia(event: WechatMiniprogram.TouchEvent) {
    const id = event.currentTarget.dataset.id as string;
    const media = this.data.media as MediaAttachment[];
    const target = media.find((item) => item.id === id);
    if (!target) return;
    const removed = (this as any)._removedPaths || [];
    if (target.localPath) removed.push(target.localPath);
    if (target.thumbPath) removed.push(target.thumbPath);
    (this as any)._removedPaths = removed;
    this.setData({ media: media.filter((item) => item.id !== id) });
    this.prepareMedia();
    this.markDirty();
  },

  onPreviewMedia(event: WechatMiniprogram.TouchEvent) {
    const id = event.currentTarget.dataset.id as string;
    const media = this.data.media as MediaAttachment[];
    const target = media.find((item) => item.id === id);
    if (!target) return;
    if (!container.media.exists(target.localPath)) {
      wx.showToast({ title: t('common.fileUnavailable'), icon: 'none' });
      return;
    }
    if (target.type === 'video') {
      if (wx.previewMedia) {
        wx.previewMedia({
          sources: [{ url: target.localPath, type: 'video', poster: target.thumbPath }],
          current: 0,
        });
      }
      return;
    }
    if (target.type === 'photo' || target.type === 'handwriting') {
      const images = media
        .filter((item) => item.type === 'photo' || item.type === 'handwriting')
        .map((item) => item.localPath);
      wx.previewImage({ urls: images, current: target.localPath });
    }
  },

  handleMediaError(error: any, kind: 'album' | 'camera') {
    const message = String((error && (error.errMsg || error.message)) || '');
    if (/cancel/i.test(message)) return;
    if (/auth|deny|permission|privacy/i.test(message)) {
      this.showPermissionModal(kind === 'camera' ? 'errors.cameraPermission' : 'errors.albumPermission');
      return;
    }
    wx.showToast({ title: t('editor.mediaAddFailed'), icon: 'none' });
  },

  showMediaError(error: any) {
    const code = error && error.code;
    if (code === 'quota') {
      wx.showModal({
        title: t('errors.storageQuota'),
        content: t('storage.localOnlyNote'),
        showCancel: false,
      });
      return;
    }
    wx.showToast({ title: t('editor.mediaAddFailed'), icon: 'none' });
  },

  showPermissionModal(contentKey: string) {
    wx.showModal({
      title: t('errors.permissionDenied'),
      content: t(contentKey),
      confirmText: t('editor.openSettings'),
      cancelText: t('common.cancel'),
      success: (res) => {
        if (res.confirm) {
          wx.openSetting({
            fail: () => wx.showToast({ title: t('errors.openSettingsFailed'), icon: 'none' }),
          });
        }
      },
    });
  },

  async beginRecordingFlow() {
    if (this.data.recordingVisible) return;
    const allowed = await this.requestMicPermission();
    if (!allowed) return;
    const recorder = (this as any)._recorder || wx.getRecorderManager();
    (this as any)._recorder = recorder;
    (this as any)._discardRecording = false;
    (this as any)._recordingElapsed = 0;
    (this as any)._segmentStartedAt = Date.now();
    this.setData({
      recordingVisible: true,
      recordingState: 'starting',
      recordingSeconds: 0,
      recordingTimeLabel: '0:00',
    });
    try {
      recorder.start({
        duration: MAX_RECORDING_SECONDS * 1000,
        sampleRate: 44100,
        numberOfChannels: 1,
        encodeBitRate: 96000,
        format: 'mp3',
      });
    } catch (error) {
      this.setData({ recordingVisible: false, recordingState: 'idle' });
      this.showPermissionModal('errors.recordPermission');
    }
  },

  requestMicPermission(): Promise<boolean> {
    return new Promise((resolve) => {
      wx.getSetting({
        success: (res) => {
          const status = res.authSetting && res.authSetting['scope.record'];
          if (status === true) {
            resolve(true);
            return;
          }
          if (status === false) {
            this.showPermissionModal('errors.recordPermission');
            resolve(false);
            return;
          }
          wx.authorize({
            scope: 'scope.record',
            success: () => resolve(true),
            fail: () => {
              this.showPermissionModal('errors.recordPermission');
              resolve(false);
            },
          });
        },
        fail: () => resolve(true),
      });
    });
  },

  onPauseResumeRecording() {
    const recorder = (this as any)._recorder;
    if (!recorder) return;
    if (this.data.recordingState === 'recording') {
      const base = Number((this as any)._recordingElapsed) || 0;
      const segment = Number((this as any)._segmentStartedAt) || Date.now();
      (this as any)._recordingElapsed = base + (Date.now() - segment);
      recorder.pause();
      this.setData({ recordingState: 'paused' });
      return;
    }
    if (this.data.recordingState === 'paused') {
      (this as any)._segmentStartedAt = Date.now();
      recorder.resume();
      this.setData({ recordingState: 'recording' });
    }
  },

  finishRecording() {
    if (!this.data.recordingVisible) return;
    if (this.data.recordingState === 'stopping') return;
    const recorder = (this as any)._recorder;
    this.clearRecordingTimer();
    this.setData({ recordingState: 'stopping' });
    (this as any)._discardRecording = false;
    try {
      recorder && recorder.stop();
    } catch (error) {
      this.setData({ recordingVisible: false, recordingState: 'idle' });
    }
  },

  cancelRecording() {
    const recorder = (this as any)._recorder;
    (this as any)._discardRecording = true;
    this.clearRecordingTimer();
    this.setData({
      recordingVisible: false,
      recordingState: 'idle',
      recordingSeconds: 0,
      recordingTimeLabel: '0:00',
    });
    try {
      recorder && recorder.stop();
    } catch (error) {
      // If recording never started, there is nothing to stop.
    }
  },

  async addRecordedAudio(tempFilePath: string, durationSeconds: number) {
    wx.showLoading({ title: t('editor.addingMedia'), mask: true });
    try {
      const attachment = await container.media.persistTempFile(tempFilePath, 'audio', {
        durationSeconds,
      });
      this.setData({ media: (this.data.media as MediaAttachment[]).concat([attachment]) });
      this.prepareMedia();
      this.markDirty();
      wx.showToast({ title: t('editor.recordingSaved'), icon: 'success' });
    } catch (error) {
      this.showMediaError(error);
    } finally {
      wx.hideLoading();
    }
  },

  noop() {},

  async onMockDictation() {
    if (this.data.dictating) return;
    this.setData({ dictating: true });
    wx.showLoading({ title: t('editor.dictating'), mask: true });
    try {
      const text = await container.speech.transcribe(this.data.locale as Locale);
      const current = this.data.content as string;
      this.setData({ content: current ? `${current}\n\n${text}` : text });
      this.markDirty();
      wx.showToast({ title: t('editor.mockDictationHint'), icon: 'none', duration: 2400 });
    } catch (error) {
      wx.showToast({ title: t('errors.genericBody'), icon: 'none' });
    } finally {
      wx.hideLoading();
      this.setData({ dictating: false });
    }
  },

  onBack() {
    if (this.data.saving) return;
    if (this.data.recordingVisible) {
      this.cancelRecording();
      return;
    }
    if (!this.data.isDirty) {
      wx.navigateBack();
      return;
    }
    if (!this.data.isEditing) {
      this.saveDraftNow();
    }
    wx.showModal({
      title: t('editor.unsavedTitle'),
      content: this.data.isEditing ? t('editor.unsavedBody') : t('editor.changesMightBeLost'),
      confirmText: t('editor.keepEditing'),
      cancelText: t('editor.discardAndLeave'),
      success: (res) => {
        if (res.cancel) {
          if (!this.data.isEditing) this.saveDraftNow();
          wx.navigateBack();
        }
      },
    });
  },

  async onSave() {
    if (this.data.saving || !this.data.formReady) return;
    const content = String(this.data.content || '').trim();
    const media = this.data.media as MediaAttachment[];
    if (!content && !media.length) {
      wx.showToast({ title: t('editor.validationRequired'), icon: 'none' });
      return;
    }
    const title = String(this.data.title || '').trim();
    const tags = parseTags(this.data.tagsInput);
    const location = String(this.data.location || '').trim();
    const mood = (this.data.mood || undefined) as MoodId | undefined;
    const diaryTime = combineDateAndTime(this.data.dateKey, this.data.timeValue);
    const isNewEntry = !this.data.isEditing;
    this.setData({ saving: true });
    try {
      let saved = null;
      if (this.data.isEditing) {
        const existing = container.journal.getById(this.data.entryId);
        if (!existing) {
          throw new Error('missing entry');
        }
        const changed =
          existing.title !== title ||
          existing.content !== content ||
          existing.diaryDate !== this.data.dateKey ||
          existing.diaryTime !== diaryTime ||
          existing.location !== location ||
          existing.mood !== mood ||
          JSON.stringify(existing.tags) !== JSON.stringify(tags) ||
          JSON.stringify(existing.media.map((item) => item.id)) !== JSON.stringify(media.map((item) => item.id));
        const nextAi = existing.ai ? { ...existing.ai } : undefined;
        if (nextAi && changed && nextAi.status === 'completed') {
          nextAi.outdated = true;
        }
        const previousMoodSource = existing.mood === mood ? existing.moodSource : undefined;
        saved = container.journal.update(this.data.entryId, {
          title,
          content,
          diaryDate: this.data.dateKey,
          diaryTime,
          media,
          mood,
          moodSource: mood ? previousMoodSource || 'manual' : undefined,
          moodIntensity: mood ? existing.moodIntensity || 3 : undefined,
          tags,
          location,
          ai: nextAi,
        });
      } else {
        saved = container.journal.create({
          title,
          content,
          diaryDate: this.data.dateKey,
          diaryTime,
          media,
          mood,
          moodSource: mood ? 'manual' : undefined,
          moodIntensity: mood ? 3 : undefined,
          tags,
          location,
        });
      }
      if (!saved) throw new Error('save failed');
      container.moods.upsertEntryMood(saved);
      if (!this.data.isEditing) {
        container.journal.clearDraft();
      }
      await this.pruneRemovedMedia();
      const app = getApp<IAppOption>();
      app.globalData.pendingDiaryDate = saved.diaryDate;
      this.setData({ isDirty: false, saving: false });
      if (isNewEntry) {
        this.startCelebration();
      } else {
        wx.showToast({ title: t('editor.saved'), icon: 'success', duration: 900 });
        setTimeout(() => wx.navigateBack(), 480);
      }
    } catch (error) {
      this.setData({ saving: false });
      const code = (error as any) && (error as any).code;
      wx.showModal({
        title: code === 'quota' ? t('errors.storageQuota') : t('errors.saveFailed'),
        content: code === 'quota' ? t('storage.localOnlyNote') : t('errors.genericBody'),
        showCancel: false,
      });
    }
  },

  startCelebration() {
    const timers = (this as any)._timers || {};
    (this as any)._timers = timers;
    if (timers.celebration) clearTimeout(timers.celebration);
    const colors = [
      this.data.themeAccentColor || '#9BAF72',
      this.data.themeDeepColor || '#5F7447',
      '#C18A68',
      '#C6A15F',
      '#B85F55',
      '#7FA5A3',
      '#A18BAE',
    ];
    const confetti = Array.from({ length: 56 }, (_, index) => ({
      id: index,
      left: (index * 37 + 7) % 100,
      delay: -((index * 137) % 2100),
      duration: 1800 + (index % 7) * 210,
      width: index % 4 === 0 ? 7 + (index % 3) * 3 : 9 + (index % 4) * 3,
      height: index % 4 === 0 ? 18 + (index % 4) * 6 : 9 + (index % 3) * 3,
      color: colors[index % colors.length],
      round: index % 4 === 0,
    }));
    this.setData({
      showCelebration: true,
      celebrationConfetti: confetti,
    });
    timers.celebration = setTimeout(() => this.finishCelebration(), 3800);
  },

  finishCelebration() {
    if (!this.data.showCelebration) return;
    const timers = (this as any)._timers || {};
    if (timers.celebration) {
      clearTimeout(timers.celebration);
      timers.celebration = null;
    }
    this.setData({ showCelebration: false });
    setTimeout(() => wx.navigateBack(), 160);
  },

  async pruneRemovedMedia() {
    const removed = ((this as any)._removedPaths || []) as string[];
    for (const path of Array.from(new Set(removed))) {
      if (!container.journal.isPathReferenced(path)) {
        await container.media.deleteByPath(path);
      }
    }
    (this as any)._removedPaths = [];
  },
});
