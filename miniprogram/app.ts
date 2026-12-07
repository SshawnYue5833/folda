import { initI18n } from './i18n/index';
import { container } from './services/container';
import { applyWindowTheme } from './theme/index';

App<IAppOption>({
  globalData: {
    statusBarHeight: 20,
    navBarHeight: 44,
    navTotalHeight: 64,
    capsuleRight: 96,
    windowWidth: 375,
    windowHeight: 667,
    localeVersion: 0,
  },

  onLaunch() {
    this.readNavMetrics();
    initI18n();
    container.bootstrap();
    applyWindowTheme();
  },

  onShow() {
    container.bootstrap();
  },

  readNavMetrics() {
    let windowInfo: { statusBarHeight?: number; windowWidth?: number; windowHeight?: number } | null = null;
    try {
      windowInfo = wx.getWindowInfo ? wx.getWindowInfo() : wx.getSystemInfoSync();
    } catch (error) {
      windowInfo = null;
    }
    const statusBarHeight = windowInfo?.statusBarHeight || 20;
    const windowWidth = windowInfo?.windowWidth || 375;
    const windowHeight = windowInfo?.windowHeight || 667;
    let navBarHeight = 44;
    let capsuleRight = 96;
    try {
      const capsule = wx.getMenuButtonBoundingClientRect();
      if (capsule && capsule.top) {
        navBarHeight = (capsule.top - statusBarHeight) * 2 + capsule.height;
        capsuleRight = Math.max(16, windowWidth - capsule.left + 8);
      }
    } catch (error) {
      // Older base libraries do not expose the capsule metrics.
    }
    this.globalData.statusBarHeight = statusBarHeight;
    this.globalData.windowWidth = windowWidth;
    this.globalData.windowHeight = windowHeight;
    this.globalData.navBarHeight = Math.round(navBarHeight);
    this.globalData.navTotalHeight = Math.round(statusBarHeight + navBarHeight);
    this.globalData.capsuleRight = Math.round(capsuleRight);
  },

  bootstrap() {
    container.bootstrap();
  },
});
