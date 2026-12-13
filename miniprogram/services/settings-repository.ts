import { getJSON, setJSON } from "./storage";
import type { Locale } from "../i18n/types";
import type { LocalizationService } from "./interfaces";

const KEY = "folda_settings_v2";

export interface SettingsShape {
  locale: Locale;
  notifications: boolean;
  aiResponseLocalePref: "auto" | Locale;
}

const DEFAULTS: SettingsShape = {
  locale: "zh-CN",
  notifications: false,
  aiResponseLocalePref: "auto",
};

export class LocalSettingsRepository implements LocalizationService {
  private data: SettingsShape = { ...DEFAULTS };

  init(): void {
    this.data = { ...DEFAULTS, ...getJSON<Partial<SettingsShape>>(KEY, {}) };
  }

  private persist(): void {
    setJSON(KEY, this.data);
  }

  get(): SettingsShape {
    return { ...this.data };
  }

  update(patch: Partial<SettingsShape>): void {
    this.data = { ...this.data, ...patch };
    this.persist();
  }

  locale(): string {
    return this.data.locale;
  }

  setLocale(l: string): void {
    if (l === "zh-CN" || l === "en") {
      this.data.locale = l;
      this.persist();
    }
  }

  t(key: string): string {
    // delegated to i18n; kept for interface compatibility
    const dict = require("../i18n/index").t() as Record<string, any>;
    const v = dict[key];
    return typeof v === "string" ? v : key;
  }

  reset(): void {
    this.data = { ...DEFAULTS };
    this.persist();
  }
}
