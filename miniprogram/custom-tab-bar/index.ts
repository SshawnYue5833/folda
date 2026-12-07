import { getCurrentLocale, t } from '../i18n/index';
import { getActiveTheme } from '../theme/index';

const TABS = [
  { key: 'diary', route: '/pages/diary/index', icon: 'book' },
  { key: 'wellbeing', route: '/pages/wellbeing/index', icon: 'heart' },
  { key: 'insights', route: '/pages/insights/index', icon: 'chart' },
  { key: 'profile', route: '/pages/profile/index', icon: 'user' },
];

Component({
  options: {
    addGlobalClass: true,
  },
  data: {
    selected: 0,
    hidden: false,
    theme: 'sage',
    tabs: [] as Array<{ key: string; route: string; label: string; icon: string }>,
  },
  lifetimes: {
    attached() {
      this.refresh(this.detectIndex());
    },
  },
  pageLifetimes: {
    show() {
      this.refresh(this.detectIndex());
    },
  },
  methods: {
    detectIndex(): number {
      try {
        const pages = getCurrentPages();
        const current = pages[pages.length - 1] as any;
        const route = current ? `/${current.route}` : '/pages/diary/index';
        const index = TABS.findIndex((tab) => tab.route === route);
        return index >= 0 ? index : 0;
      } catch (error) {
        return 0;
      }
    },
    refresh(index?: number) {
      const selected = typeof index === 'number' ? index : this.detectIndex();
      // Reading the locale here ensures labels update when the tab bar's page
      // becomes visible after a language change.
      getCurrentLocale();
      this.setData({
        selected,
        theme: getActiveTheme(),
        tabs: TABS.map((tab) => ({
          ...tab,
          label: t(`tabs.${tab.key}`),
        })),
      });
    },
    setHidden(hidden: boolean) {
      this.setData({ hidden });
    },
    onTabTap(event: WechatMiniprogram.TouchEvent) {
      const index = Number(event.currentTarget.dataset.index);
      const tab = TABS[index];
      if (!tab) return;
      if (index === this.data.selected) return;
      this.setData({ selected: index });
      wx.switchTab({ url: tab.route });
    },
  },
});
