"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
// privacy: static local-only explanation
const index_1 = require("../../i18n/index");
Page({
    data: { t: {} },
    onShow() {
        this.setData({ t: (0, index_1.t)() });
    },
});
