// MockSpeechRecognitionService — deterministic dictation simulation; no audio upload.
import type { SpeechRecognitionService } from "./interfaces";

export class MockSpeechRecognition implements SpeechRecognitionService {
  private timer: any = null;
  private samples: string[][] = [
    ["今天", "天气", "很好", "心情", "不错"],
    ["The", "weather", "is", "lovely", "today"],
  ];

  isAvailable(): boolean {
    // Always "available" in the mock sense; real speech-to-text is a future feature.
    return true;
  }

  start(onResult: (text: string) => void, onError: (e: any) => void): void {
    this.stop();
    const zh = tLocaleIsZh();
    const seq = this.samples[zh ? 0 : 1];
    let idx = 0;
    this.timer = setInterval(() => {
      if (idx < seq.length) {
        onResult(seq[idx]);
        idx += 1;
      } else {
        this.stop();
      }
    }, 700);
  }

  stop(): void {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
  }
}

function tLocaleIsZh(): boolean {
  try {
    const { tLocale } = require("../i18n/index");
    return tLocale() === "zh-CN";
  } catch (e) {
    return true;
  }
}
