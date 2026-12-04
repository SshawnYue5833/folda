interface IAppOption {
  globalData: {
    statusBarHeight: number;
    navBarHeight: number;
    navTotalHeight: number;
    capsuleRight: number;
    windowWidth: number;
    windowHeight: number;
    pendingDiaryDate?: string;
    localeVersion: number;
  };
  bootstrap: () => void;
  readNavMetrics: () => void;
}

interface IPageLifetime {
  getTabBar?: () => WechatMiniprogram.Component.TrivialInstance;
}
