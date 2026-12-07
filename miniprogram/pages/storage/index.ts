import { container } from '../../services/container';
import { getCurrentLocale, t } from '../../i18n/index';
import { Locale } from '../../models/index';
import { formatStorageSize } from '../../utils/dates';
import { getPageThemeData, syncPageTheme } from '../../theme/index';

interface StorageUi {
  title: string;
  intro: string;
  metadataTitle: string;
  metadataSubtitle: string;
  mediaTitle: string;
  mediaSubtitle: string;
  totalTitle: string;
  ofLimit: string;
  localOnlyNote: string;
  refresh: string;
  cleanOrphans: string;
  cleanOrphansTitle: string;
  cleanOrphansBody: string;
  cleanDone: string;
  noOrphans: string;
  cleanFailed: string;
  calculating: string;
  fileCount: string;
  retentionNote: string;
  notDeviceSync: string;
  metadataSize: string;
  mediaSize: string;
  storageError: string;
  cleanupHint: string;
  close: string;
}

Page({
  data: {
    ...getPageThemeData(),
    locale: 'zh-CN' as Locale,
    ui: {} as StorageUi,
    calculating: true,
    hasUsage: false,
    totalLabel: '0 B',
    metadataLabel: '0 B',
    mediaLabel: '0 B',
    filesLabel: '',
    limitLabel: '',
    metadataShare: 0,
    mediaShare: 0,
    quotaPercent: 0,
    hasFiles: false,
  },

  onLoad() {
    this.setupUi(getCurrentLocale());
    this.loadUsage();
  },

  onShow() {
    syncPageTheme(this);
    const locale = getCurrentLocale();
    if (locale !== this.data.locale) this.setupUi(locale);
    this.loadUsage();
  },

  setupUi(locale: Locale) {
    this.setData({
      locale,
      ui: {
        title: t('storage.title'),
        intro: t('storage.intro'),
        metadataTitle: t('storage.metadataTitle'),
        metadataSubtitle: t('storage.metadataSubtitle'),
        mediaTitle: t('storage.mediaTitle'),
        mediaSubtitle: t('storage.mediaSubtitle', { count: 0 }),
        totalTitle: t('storage.totalTitle'),
        ofLimit: t('storage.ofLimit', { limit: '—' }),
        localOnlyNote: t('storage.localOnlyNote'),
        refresh: t('storage.refresh'),
        cleanOrphans: t('storage.cleanOrphans'),
        cleanOrphansTitle: t('storage.cleanOrphansTitle'),
        cleanOrphansBody: t('storage.cleanOrphansBody'),
        cleanDone: t('storage.cleanDone', { count: 0, size: '0 B' }),
        noOrphans: t('storage.noOrphans'),
        cleanFailed: t('storage.cleanFailed'),
        calculating: t('storage.calculating'),
        fileCount: t('storage.fileCount', { count: 0 }),
        retentionNote: t('storage.retentionNote'),
        notDeviceSync: t('storage.notDeviceSync'),
        metadataSize: t('storage.metadataSize'),
        mediaSize: t('storage.mediaSize'),
        storageError: t('storage.storageError'),
        cleanupHint: t('storage.cleanupHint'),
        close: t('common.close'),
      },
    });
    this.loadUsage();
  },

  async loadUsage() {
    const locale = this.data.locale as Locale;
    this.setData({ calculating: true });
    try {
      const usage = await container.media.getUsage();
      const total = usage.totalBytes || 0;
      const metadataShare = total > 0 ? Math.round((usage.metadataBytes / total) * 100) : 0;
      const mediaShare = total > 0 ? Math.max(0, 100 - metadataShare) : 0;
      const limitText =
        usage.storageLimitBytes > 0 ? formatStorageSize(usage.storageLimitBytes, locale) : t('common.unknown');
      this.setData({
        calculating: false,
        hasUsage: true,
        hasFiles: usage.mediaFiles > 0,
        totalLabel: formatStorageSize(total, locale),
        metadataLabel: formatStorageSize(usage.metadataBytes, locale),
        mediaLabel: formatStorageSize(usage.mediaBytes, locale),
        filesLabel: t('storage.fileCount', { count: usage.mediaFiles }),
        limitLabel: t('storage.ofLimit', { limit: limitText }),
        metadataShare,
        mediaShare,
        quotaPercent:
          usage.storageLimitBytes > 0 ? Math.min(100, Math.round((total / usage.storageLimitBytes) * 100)) : 0,
        ui: {
          ...(this.data.ui as StorageUi),
          mediaSubtitle: t('storage.mediaSubtitle', { count: usage.mediaFiles }),
        },
      });
    } catch (error) {
      this.setData({ calculating: false, hasUsage: false });
      wx.showToast({ title: t('storage.storageError'), icon: 'none' });
    }
  },

  onRefresh() {
    this.loadUsage();
  },

  onCleanOrphans() {
    wx.showModal({
      title: this.data.ui.cleanOrphansTitle,
      content: this.data.ui.cleanOrphansBody,
      confirmText: t('common.confirm'),
      cancelText: t('common.cancel'),
      success: async (res) => {
        if (!res.confirm) return;
        wx.showLoading({ title: t('common.loading'), mask: true });
        try {
          const referenced = container.getReferencedMediaPaths();
          const result = await container.media.cleanupOrphans(referenced, 10);
          wx.hideLoading();
          if (result.count > 0) {
            wx.showModal({
              title: t('common.done'),
              content: t('storage.cleanDone', {
                count: result.count,
                size: formatStorageSize(result.bytes, this.data.locale as Locale),
              }),
              showCancel: false,
              confirmText: t('common.close'),
            });
          } else {
            wx.showToast({ title: t('storage.noOrphans'), icon: 'none' });
          }
          this.loadUsage();
        } catch (error) {
          wx.hideLoading();
          wx.showToast({ title: t('storage.cleanFailed'), icon: 'none' });
        }
      },
    });
  },
});
