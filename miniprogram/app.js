"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const index_1 = require("./i18n/index");
const container_1 = require("./services/container");
App({
    async onLaunch() {
        await (0, index_1.initLocale)();
        const c = (0, container_1.getContainer)();
        c.settingsRepo.init();
        c.journalRepo.init();
        c.moodRepo.init();
    },
    onShow() { },
    globalData: {},
});
