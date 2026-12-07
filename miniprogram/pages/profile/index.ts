import { container } from '../../services/container';
import { getCurrentLocale, getLocaleNativeName, t } from '../../i18n/index';
import { Locale, ThemeId } from '../../models/index';
import { formatFullDate, toDateKey } from '../../utils/dates';
import {
  openPrivacy,
  openSearch,
  openSettings,
  openStorage,
  openTrash,
  TAB_ROUTES,
} from '../../services/navigation';
import { getPageThemeData, syncPageTheme } from '../../theme/index';
import { THEME_DEFINITIONS, applyWindowTheme, getActiveTheme, isThemeId } from '../../theme/index';

interface MenuItem {
  key: string;
  label: string;
  subtitle: string;
  icon: string;
  locked: boolean;
}

interface ThemeOptionView {
  id: ThemeId;
  label: string;
  background: string;
  accent: string;
  deep: string;
  warm: string;
  selected: boolean;
}

interface ProfileUi {
  title: string;
  intro: string;
  demoAccount: string;
  demoAccountHint: string;
  statsEntries: string;
  statsDays: string;
  statsFavorites: string;
  spaceSection: string;
  preferencesSection: string;
  moreSection: string;
  about: string;
  aboutBody: string;
  logout: string;
  resetDemo: string;
  localFirst: string;
  openSettings: string;
  memberSince: string;
  comingSoon: string;
  version: string;
  tagline: string;
  themeTitle: string;
  themeSubtitle: string;
}

Page({
  data: {
    ...getPageThemeData(),
    locale: 'zh-CN' as Locale,
    ui: {} as ProfileUi,
    userName: '',
    userHandle: '',
    avatarUrl: '/assets/images/avatar.png',
    memberSince: '',
    joinedLabel: '',
    stats: { entries: 0, days: 0, favorites: 0 },
    currentLanguage: '',
    spaceItems: [] as MenuItem[],
    preferenceItems: [] as MenuItem[],
    moreItems: [] as MenuItem[],
    themes: [] as ThemeOptionView[],
    exporting: false,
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
    this.refreshTabBar(3);
  },

  setupUi(locale: Locale) {
    const activeTheme = getActiveTheme();
    const palette = THEME_DEFINITIONS.find((theme) => theme.id === activeTheme) || THEME_DEFINITIONS[0];
    const ui: ProfileUi = {
      title: t('profile.title'),
      intro: t('profile.intro'),
      demoAccount: t('profile.demoAccount'),
      demoAccountHint: t('profile.demoAccountHint'),
      statsEntries: t('profile.statsEntries'),
      statsDays: t('profile.statsDays'),
      statsFavorites: t('profile.statsFavorites'),
      spaceSection: t('profile.spaceSection'),
      preferencesSection: t('profile.preferencesSection'),
      moreSection: t('profile.moreSection'),
      about: t('profile.about'),
      aboutBody: t('profile.aboutBody'),
      logout: t('profile.logout'),
      resetDemo: t('profile.resetDemo'),
      localFirst: t('profile.localFirst'),
      openSettings: t('profile.openSettings'),
      memberSince: t('profile.demoAccount'),
      comingSoon: t('common.comingSoon'),
      version: t('common.version', { version: '1.0.0' }),
      tagline: t('common.brandTagline'),
      themeTitle: t('profile.themeTitle'),
      themeSubtitle: t('profile.themeSubtitle'),
    };
    this.setData({
      locale,
      theme: activeTheme,
      themeAccent: activeTheme,
      themeAccentColor: palette.accent,
      themeDeepColor: palette.deep,
      themeWashColor: palette.wash,
      ui,
      themes: THEME_DEFINITIONS.map((theme) => ({
        id: theme.id,
        label: t(theme.labelKey),
        background: theme.background,
        accent: theme.accent,
        deep: theme.deep,
        warm: theme.warm,
        selected: theme.id === activeTheme,
      })),
      spaceItems: [
        { key: 'search', label: t('profile.search'), subtitle: '', icon: `search-${activeTheme}`, locked: false },
        { key: 'favorites', label: t('profile.favorites'), subtitle: '', icon: `star-${activeTheme}`, locked: false },
        { key: 'trash', label: t('profile.trash'), subtitle: '', icon: `trash-${activeTheme}`, locked: false },
      ],
      preferenceItems: [
        {
          key: 'settings',
          label: t('profile.settings'),
          subtitle: getLocaleNativeName(locale),
          icon: `settings-${activeTheme}`,
          locked: false,
        },
        {
          key: 'storage',
          label: t('profile.storage'),
          subtitle: '',
          icon: `storage-${activeTheme}`,
          locked: false,
        },
        {
          key: 'privacy',
          label: t('profile.privacy'),
          subtitle: '',
          icon: `shield-${activeTheme}`,
          locked: false,
        },
      ],
      moreItems: [
        {
          key: 'export',
          label: t('profile.export'),
          subtitle: '',
          icon: `export-${activeTheme}`,
          locked: false,
        },
        {
          key: 'sync',
          label: t('profile.sync'),
          subtitle: t('profile.syncSubtitle'),
          icon: 'cloud-off-muted',
          locked: true,
        },
        {
          key: 'plus',
          label: t('profile.plus'),
          subtitle: t('profile.plusSubtitle'),
          icon: 'sparkles-warm',
          locked: true,
        },
      ],
    });
  },

  refreshData() {
    const locale = (this.data.locale as Locale) || getCurrentLocale();
    const user = container.auth.getCurrentUser();
    const stats = container.journal.getStats();
    const joined = user && user.joinedAt ? toDateKey(new Date(user.joinedAt)) : toDateKey(new Date());
    this.setData({
      userName: user ? user.name : 'Lin',
      userHandle: user ? user.handle : '@lin',
      avatarUrl: user ? user.avatarUrl : '/assets/images/avatar.png',
      joinedLabel: t('profile.memberSince', { date: formatFullDate(joined, locale, true) }),
      currentLanguage: getLocaleNativeName(locale),
      stats: {
        entries: stats.totalEntries,
        days: stats.writingDays,
        favorites: stats.favorites,
      },
      preferenceItems: (this.data.preferenceItems as MenuItem[]).map((item) =>
        item.key === 'settings' ? { ...item, subtitle: getLocaleNativeName(locale) } : item
      ),
    });
  },

  onMenuTap(event: WechatMiniprogram.TouchEvent) {
    const key = event.currentTarget.dataset.key as string;
    switch (key) {
      case 'search':
        openSearch();
        break;
      case 'favorites':
        wx.navigateTo({ url: '/pages/search/index?favorites=1' });
        break;
      case 'trash':
        openTrash();
        break;
      case 'settings':
        openSettings();
        break;
      case 'storage':
        openStorage();
        break;
      case 'privacy':
        openPrivacy();
        break;
      case 'export':
        this.onExport();
        break;
      case 'sync':
      case 'plus':
        this.showComingSoon();
        break;
      default:
        break;
    }
  },

  onSelectTheme(event: WechatMiniprogram.TouchEvent) {
    const theme = event.currentTarget.dataset.theme as ThemeId;
    if (!isThemeId(theme) || theme === this.data.theme) return;
    container.settings.update({ theme });
    applyWindowTheme(theme);
    this.setupUi(this.data.locale as Locale);
    this.refreshData();
    this.refreshTabBar(3);
    if (wx.vibrateShort) {
      try {
        wx.vibrateShort({ type: 'light' });
      } catch (error) {
        // Haptics are optional.
      }
    }
    wx.showToast({ title: t('profile.themeChanged'), icon: 'none' });
  },

  onOpenSettings() {
    openSettings();
  },

  onAbout() {
    wx.showModal({
      title: t('profile.about'),
      content: `${t('profile.aboutBody')}\n\n${t('settings.localOnlyNote')}\n\n${t('common.version', { version: '1.0.0' })}`,
      showCancel: false,
      confirmText: t('common.close'),
    });
  },

  showComingSoon() {
    wx.showModal({
      title: t('profile.comingSoonTitle'),
      content: t('profile.comingSoonBody'),
      showCancel: false,
      confirmText: t('common.close'),
    });
  },

  onExport() {
    if (this.data.exporting) return;
    wx.showModal({
      title: t('profile.exportConfirmTitle'),
      content: t('profile.exportConfirmBody'),
      confirmText: t('common.confirm'),
      cancelText: t('common.cancel'),
      success: async (res) => {
        if (!res.confirm) return;
        this.setData({ exporting: true });
        wx.showLoading({ title: t('profile.exportPreparing'), mask: true });
        try {
          const result = await container.exportService.exportData();
          wx.hideLoading();
          this.setData({ exporting: false });
          if (wx.shareFileMessage) {
            wx.shareFileMessage({
              filePath: result.filePath,
              fileName: result.fileName,
              success: () => wx.showToast({ title: t('profile.exportReady'), icon: 'success' }),
              fail: () => {
                wx.showModal({
                  title: t('profile.exportPathTitle'),
                  content: `${t('profile.exportPathBody', { path: result.filePath })}\n\n${t('profile.exportMetadataOnly')}`,
                  showCancel: false,
                  confirmText: t('common.close'),
                });
              },
            });
          } else {
            wx.showModal({
              title: t('profile.exportPathTitle'),
              content: `${t('profile.exportPathBody', { path: result.filePath })}\n\n${t('profile.exportMetadataOnly')}`,
              showCancel: false,
              confirmText: t('common.close'),
            });
          }
        } catch (error) {
          wx.hideLoading();
          this.setData({ exporting: false });
          wx.showModal({
            title: t('profile.exportFailed'),
            content: t('errors.genericBody'),
            showCancel: false,
            confirmText: t('common.close'),
          });
        }
      },
    });
  },

  onLogout() {
    wx.showModal({
      title: t('profile.logoutTitle'),
      content: t('profile.logoutBody'),
      confirmText: t('profile.logoutConfirm'),
      cancelText: t('common.cancel'),
      success: (res) => {
        if (!res.confirm) return;
        container.auth.logout();
        wx.reLaunch({ url: '/pages/welcome/index' });
      },
    });
  },

  onResetDemo() {
    wx.showModal({
      title: t('profile.resetTitle'),
      content: t('profile.resetBody'),
      confirmText: t('profile.resetConfirm'),
      confirmColor: '#B46455',
      cancelText: t('common.cancel'),
      success: async (res) => {
        if (!res.confirm) return;
        wx.showLoading({ title: t('common.loading'), mask: true });
        try {
          await container.resetDemoData(this.data.locale as Locale);
          wx.hideLoading();
          this.refreshData();
          wx.showToast({ title: t('profile.resetDone'), icon: 'success' });
        } catch (error) {
          wx.hideLoading();
          wx.showModal({
            title: t('common.error'),
            content: t('errors.genericBody'),
            showCancel: false,
          });
        }
      },
    });
  },

  refreshTabBar(index: number) {
    try {
      const tabBar = (this as any).getTabBar && (this as any).getTabBar();
      if (tabBar && tabBar.refresh) tabBar.refresh(index);
    } catch (error) {
      // The tab bar may not be mounted during the first frame.
    }
  },
});
