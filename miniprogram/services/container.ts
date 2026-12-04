import { buildDemoData } from '../data/demo';
import { JournalDraft, Locale } from '../models/index';
import { getCurrentLocale } from '../i18n/index';
import { MockAIAnalysisService } from './ai-service';
import { MockAuthenticationService } from './auth-service';
import { LocalExportService } from './export-service';
import { LocalJournalRepository } from './journal-repository';
import { AppLocalizationService } from './localization-service';
import { LocalMediaStorageService } from './media-service';
import { LocalMoodRepository } from './mood-repository';
import { LocalSettingsRepository } from './settings-repository';
import { MockSpeechRecognitionService } from './speech-service';
import { STORAGE_KEYS, readStorage, removeStorage, writeStorage } from './storage';

class ServiceContainer {
  journal = new LocalJournalRepository();
  moods = new LocalMoodRepository();
  settings = new LocalSettingsRepository();
  auth = new MockAuthenticationService();
  media = new LocalMediaStorageService();
  ai = new MockAIAnalysisService();
  speech = new MockSpeechRecognitionService();
  localization = new AppLocalizationService();
  exportService = new LocalExportService(this.journal, this.moods, this.settings, this.auth);

  private booting = false;

  bootstrap(): void {
    if (this.booting) return;
    this.booting = true;
    try {
      this.ensureSeedData(getCurrentLocale());
      if (!this.auth.isLoggedOut()) {
        this.auth.ensureSession();
      }
    } catch (error) {
      // A storage failure should not crash app launch. Pages surface readable
      // errors when an operation fails.
      console.error('[Folda] bootstrap failed', error);
    } finally {
      this.booting = false;
    }
  }

  private ensureSeedData(locale: Locale): void {
    const seeded = readStorage<boolean>(STORAGE_KEYS.seeded, false);
    if (seeded) return;
    const existingEntries = this.journal.listAll(true);
    const existingMoods = this.moods.listAll();
    if (!existingEntries.length && !existingMoods.length) {
      this.seed(locale);
    }
    writeStorage(STORAGE_KEYS.seeded, true);
  }

  private seed(locale: Locale): void {
    const data = buildDemoData(locale);
    this.journal.replaceAll(data.entries);
    this.moods.replaceAll(data.moods);
    this.journal.clearDraft();
  }

  async resetDemoData(locale?: Locale): Promise<void> {
    const targetLocale = locale || getCurrentLocale();
    this.journal.clear();
    this.moods.clear();
    this.journal.clearDraft();
    removeStorage(STORAGE_KEYS.companion);
    await this.media.clearAllMedia();
    this.seed(targetLocale);
    writeStorage(STORAGE_KEYS.seeded, true);
    this.auth.signInDemo();
  }

  getReferencedMediaPaths(): string[] {
    const paths: string[] = [];
    this.journal.listAll(true).forEach((entry) => {
      entry.media.forEach((media) => {
        if (media.localPath) paths.push(media.localPath);
        if (media.thumbPath) paths.push(media.thumbPath);
      });
    });
    const draft = this.journal.getDraft();
    if (draft) {
      (draft.media || []).forEach((media) => {
        if (media.localPath) paths.push(media.localPath);
        if (media.thumbPath) paths.push(media.thumbPath);
      });
    }
    return Array.from(new Set(paths));
  }

  saveDraft(draft: JournalDraft): void {
    this.journal.saveDraft(draft);
  }

  clearDraft(): void {
    this.journal.clearDraft();
  }
}

export const container = new ServiceContainer();
