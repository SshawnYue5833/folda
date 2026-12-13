// privacy: static local-only explanation
import { t } from "../../i18n/index";

Page({
  data: { t: {} as any },
  onShow() {
    this.setData({ t: t() });
  },
});
