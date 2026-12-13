import { initLocale } from "./i18n/index";
import { getContainer } from "./services/container";

App({
  async onLaunch() {
    await initLocale();
    const c = getContainer();
    c.settingsRepo.init();
    c.journalRepo.init();
    c.moodRepo.init();
  },
  onShow() {},
  globalData: {},
});
