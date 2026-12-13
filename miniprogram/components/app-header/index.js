// app-header: dark navy rounded panel with title/subtitle + optional back button
Component({
  properties: {
    title: { type: String, value: "" },
    subtitle: { type: String, value: "" },
    showBack: { type: Boolean, value: false },
    tall: { type: Boolean, value: false },
  },
  data: { statusBarH: 44 },
  lifetimes: {
    attached() {
      try {
        const info = wx.getWindowInfo ? wx.getWindowInfo() : wx.getSystemInfoSync();
        this.setData({ statusBarH: info.statusBarHeight || 44 });
      } catch (e) {
        /* default */
      }
    },
  },
  methods: {
    goBack() {
      wx.navigateBack({ fail: () => wx.switchTab({ url: "/pages/diary/index" }) });
    },
  },
});
