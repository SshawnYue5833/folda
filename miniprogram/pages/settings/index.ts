import { container } from '../../services/container';
import { getCurrentLocale, getLocaleNativeName, setLocale, t } from '../../i18n/index';
import { LOCALE_META } from '../../i18n/language';
import { AppSettings, Locale } from '../../models/index';
import { openPrivacy, openStorage } from '../../services/navigation';
import { getPageThemeData, syncPageTheme } from '../../theme/index';

interface SettingsUi {
  title: string;
  intro: string;
  languageTitle: string;
  languageSubtitle: string;
  languageHint: string;
  aiTitle: string;
  aiLanguage: string;
  aiLanguageSubtitle: string;
  notificationsTitle: string;
  notificationsSubtitle: string;
  notificationsEnabled: string;
  morningReminder: string;
  eveningReminder: string;
  notificationsDemoHint: string;
  localDataTitle: string;
  localDataSubtitle: string;
  storage: string;
  privacy: string;
  aboutFolda: string;
  aboutBody: string;
  version: string;
  localOnlyNote: string;
  close: string;
}

interface LanguageOption {
  id: Locale;
  nativeName: string;
  selected: boolean;
}

Page({
  data: {
    ...getPageThemeData(),
    locale: 'zh-CN' as Locale,
    ui: {} as SettingsUi,
    languageOptions: [] as LanguageOption[],
    settings: {} as AppSettings,
    aiLanguageLabel: '',
  },

  onLoad() {
    this.setupUi(getCurrentLocale());
    this.refreshSettings();
  },

  onShow() {
    syncPageTheme(this);
    const locale = getCurrentLocale();
    if (locale !== this.data.locale) {
      this.setupUi(locale);
    }
    this.refreshSettings();
  },

  setupUi(locale: Locale) {
    const ui: SettingsUi = {
      title: t('settings.title'),
      intro: t('settings.intro'),
      languageTitle: t('settings.languageTitle'),
      languageSubtitle: t('settings.languageSubtitle'),
      languageHint: t('settings.languageOrderHint'),
      aiTitle: t('settings.aiTitle'),
      aiLanguage: t('settings.aiLanguage'),
      aiLanguageSubtitle: t('settings.aiLanguageSubtitle'),
      notificationsTitle: t('settings.notificationsTitle'),
      notificationsSubtitle: t('settings.notificationsSubtitle'),
      notificationsEnabled: t('settings.notificationsEnabled'),
      morningReminder: t('settings.morningReminder'),
      eveningReminder: t('settings.eveningReminder'),
      notificationsDemoHint: t('settings.notificationsDemoHint'),
      localDataTitle: t('settings.localDataTitle'),
      localDataSubtitle: t('settings.localDataSubtitle'),
      storage: t('settings.storage'),
      privacy: t('settings.privacy'),
      aboutFolda: t('settings.aboutFolda'),
      aboutBody: t('settings.aboutBody'),
      version: t('settings.version'),
      localOnlyNote: t('settings.localOnlyNote'),
      close: t('common.close'),
    };
    this.setData({
      locale,
      ui,
      languageOptions: LOCALE_META.map((meta) => ({
        id: meta.id,
        nativeName: meta.nativeName,
        selected: meta.id === locale,
      })),
    });
  },

  refreshSettings() {
    const settings = container.settings.get();
    this.setData({
      settings,
      aiLanguageLabel: this.formatAiLanguage(settings.aiLanguage),
    });
  },

  formatAiLanguage(value: AppSettings['aiLanguage']): string {
    if (value === 'auto') return t('settings.aiAuto');
    return getLocaleNativeName(value);
  },

  onSelectLanguage(event: WechatMiniprogram.TouchEvent) {
    const locale = event.currentTarget.dataset.locale as Locale;
    if (!locale || locale === this.data.locale) return;
    container.settings.setLanguage(locale);
    this.setupUi(locale);
    this.refreshSettings();
    wx.showToast({ title: t('settings.languageChanged'), icon: 'success' });
  },

  onSelectAiLanguage() {
    const options = [
      t('settings.aiAuto'),
      '简体中文',
      'English',
      '日本語',
    ];
    wx.showActionSheet({
      itemList: options,
      success: (res) => {
        const values: Array<AppSettings['aiLanguage']> = ['auto', 'zh-CN', 'en', 'ja'];
        const value = values[res.tapIndex];
        if (!value) return;
        container.settings.update({ aiLanguage: value });
        this.refreshSettings();
        wx.showToast({ title: t('settings.aiLanguageChanged'), icon: 'success' });
      },
    });
  },

  onToggleNotifications(event: WechatMiniprogram.SwitchChange) {
    const enabled = Boolean(event.detail.value);
    container.settings.update({
      notificationsEnabled: enabled,
      morningReminder: enabled ? this.data.settings.morningReminder : false,
      eveningReminder: enabled ? this.data.settings.eveningReminder : false,
    });
    this.refreshSettings();
    wx.showToast({ title: t('settings.notificationsUpdated'), icon: 'none' });
  },

  onToggleMorning(event: WechatMiniprogram.SwitchChange) {
    container.settings.update({ morningReminder: Boolean(event.detail.value) });
    this.refreshSettings();
  },

  onToggleEvening(event: WechatMiniprogram.SwitchChange) {
    container.settings.update({ eveningReminder: Boolean(event.detail.value) });
    this.refreshSettings();
  },

  onOpenStorage() {
    openStorage();
  },

  onOpenPrivacy() {
    openPrivacy();
  },

  onAbout() {
    wx.showModal({
      title: this.data.ui.aboutFolda,
      content: `${this.data.ui.aboutBody}\n\n${this.data.ui.version}\n\n${this.data.ui.localOnlyNote}`,
      showCancel: false,
      confirmText: this.data.ui.close,
    });
  },
});
