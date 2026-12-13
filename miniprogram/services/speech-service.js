"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.MockSpeechRecognition = void 0;
class MockSpeechRecognition {
    constructor() {
        this.timer = null;
        this.samples = [
            ["今天", "天气", "很好", "心情", "不错"],
            ["The", "weather", "is", "lovely", "today"],
        ];
    }
    isAvailable() {
        // Always "available" in the mock sense; real speech-to-text is a future feature.
        return true;
    }
    start(onResult, onError) {
        this.stop();
        const zh = tLocaleIsZh();
        const seq = this.samples[zh ? 0 : 1];
        let idx = 0;
        this.timer = setInterval(() => {
            if (idx < seq.length) {
                onResult(seq[idx]);
                idx += 1;
            }
            else {
                this.stop();
            }
        }, 700);
    }
    stop() {
        if (this.timer) {
            clearInterval(this.timer);
            this.timer = null;
        }
    }
}
exports.MockSpeechRecognition = MockSpeechRecognition;
function tLocaleIsZh() {
    try {
        const { tLocale } = require("../i18n/index");
        return tLocale() === "zh-CN";
    }
    catch (e) {
        return true;
    }
}
