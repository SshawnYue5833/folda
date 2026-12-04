import { t } from '../../i18n/index';
import { safeBack } from '../../services/navigation';

Component({
  options: {
    addGlobalClass: true,
  },
  properties: {
    title: { type: String, value: '' },
    subtitle: { type: String, value: '' },
    back: { type: Boolean, value: false },
    brand: { type: Boolean, value: false },
    border: { type: Boolean, value: false },
    preventBack: { type: Boolean, value: false },
  },
  data: {
    statusBarHeight: 20,
    navBarHeight: 44,
    navTotalHeight: 64,
    capsuleRight: 96,
    backLabel: 'Back',
  },
  lifetimes: {
    attached() {
      const app = getApp<IAppOption>();
      this.setData({
        statusBarHeight: app.globalData.statusBarHeight,
        navBarHeight: app.globalData.navBarHeight,
        navTotalHeight: app.globalData.navTotalHeight,
        capsuleRight: app.globalData.capsuleRight,
        backLabel: t('common.back'),
      });
    },
  },
  methods: {
    goBack() {
      if (this.data.preventBack) {
        this.triggerEvent('back');
        return;
      }
      safeBack();
    },
  },
});
