import { Locale } from '../models/index';
import { getCurrentLocale, setLocale, t } from '../i18n/index';
import { SUPPORTED_LOCALES } from '../i18n/language';
import { LocalizationService } from './interfaces';

export class AppLocalizationService implements LocalizationService {
  getLocale(): Locale {
    return getCurrentLocale();
  }

  setLocale(locale: Locale): void {
    setLocale(locale);
  }

  t(key: string, params?: Record<string, string | number>): string {
    return t(key, params);
  }

  supportedLocales(): Locale[] {
    return SUPPORTED_LOCALES.slice();
  }
}
