import { container } from '../../services/container';
import { getCurrentLocale, getLocaleNativeName, t } from '../../i18n/index';
import { Locale } from '../../models/index';
import { getActiveTheme, getPageThemeData, syncPageTheme } from '../../theme/index';

Page({
  data: {
    ...getPageThemeData(),
    locale: 'zh-CN' as Locale,
    statusBarHeight: 20,
    topPadding: 60,
    languageName: '',
    title: 'Folda',
    slogan: '',
    intro: '',
    start: '',
    privacy: '',
    demoNote: '',
    localBadge: '',
    welcomeBack: '',
    features: [] as Array<{ title: string; body: string; icon: string }>,
  },

  onLoad() {
    const app = getApp<IAppOption>();
    this.setData({
      statusBarHeight: app.globalData.statusBarHeight,
      topPadding: app.globalData.statusBarHeight + 40,
    });
    this.setupUi(getCurrentLocale());
  },

  onShow() {
    syncPageTheme(this);
    const locale = getCurrentLocale();
    if (locale !== this.data.locale) this.setupUi(locale);
  },

  setupUi(locale: Locale) {
    this.setData({
      locale,
      languageName: getLocaleNativeName(locale),
      title: t('welcome.title'),
      slogan: t('welcome.slogan'),
      intro: t('welcome.intro'),
      start: t('welcome.start'),
      privacy: t('welcome.privacy'),
      demoNote: t('welcome.demoNote'),
      localBadge: t('welcome.localBadge'),
      welcomeBack: t('welcome.welcomeBack'),
      features: [
        {
          title: t('welcome.feature1Title'),
          body: t('welcome.feature1Body'),
          icon: `book-${getActiveTheme()}`,
        },
        {
          title: t('welcome.feature2Title'),
          body: t('welcome.feature2Body'),
          icon: `shield-${getActiveTheme()}`,
        },
        {
          title: t('welcome.feature3Title'),
          body: t('welcome.feature3Body'),
          icon: `sparkles-${getActiveTheme()}`,
        },
      ],
    });
  },

  onStart() {
    container.auth.signInDemo();
    container.bootstrap();
    wx.switchTab({ url: '/pages/diary/index' });
  },
});
