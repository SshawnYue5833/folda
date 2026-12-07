import { AppSettings, Locale, THEME_IDS, ThemeId } from '../models/index';
import { getCurrentLocale, setLocale } from '../i18n/index';
import { LocalSettingsRepository as LocalSettingsRepositoryContract } from './interfaces';
import { STORAGE_KEYS, readStorage, writeStorage } from './storage';

const DEFAULT_SETTINGS: AppSettings = {
  theme: 'sage',
  aiLanguage: 'auto',
  notificationsEnabled: false,
  morningReminder: false,
  eveningReminder: false,
  draftEnabled: true,
};

function sanitize(settings: Partial<AppSettings>): AppSettings {
  const theme: ThemeId = THEME_IDS.indexOf(settings.theme as ThemeId) >= 0 ? (settings.theme as ThemeId) : 'sage';
  return {
    theme,
    aiLanguage:
      settings.aiLanguage === 'zh-CN' || settings.aiLanguage === 'en' || settings.aiLanguage === 'ja'
        ? settings.aiLanguage
        : 'auto',
    notificationsEnabled: Boolean(settings.notificationsEnabled),
    morningReminder: Boolean(settings.morningReminder),
    eveningReminder: Boolean(settings.eveningReminder),
    draftEnabled: settings.draftEnabled !== false,
  };
}

export class LocalSettingsRepository implements LocalSettingsRepositoryContract {
  get(): AppSettings {
    const stored = readStorage<Partial<AppSettings>>(STORAGE_KEYS.settings, {});
    return sanitize({ ...DEFAULT_SETTINGS, ...(stored || {}) });
  }

  update(patch: Partial<AppSettings>): AppSettings {
    const next = sanitize({ ...this.get(), ...patch });
    writeStorage(STORAGE_KEYS.settings, next);
    return next;
  }

  reset(): AppSettings {
    const next = { ...DEFAULT_SETTINGS };
    writeStorage(STORAGE_KEYS.settings, next);
    return next;
  }

  getLanguage(): Locale {
    return getCurrentLocale();
  }

  setLanguage(locale: Locale): void {
    setLocale(locale);
  }
}
