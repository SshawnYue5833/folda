import { getActiveTheme } from '../../theme/index';

Component({
  data: {
    theme: getActiveTheme(),
  },
  properties: {
    mood: { type: String, value: 'neutral' },
    active: { type: Boolean, value: false },
    size: { type: String, value: '56rpx' },
  },
  lifetimes: {
    attached() {
      this.setData({ theme: getActiveTheme() });
    },
  },
  pageLifetimes: {
    show() {
      const theme = getActiveTheme();
      if (theme !== this.data.theme) this.setData({ theme });
    },
  },
});
