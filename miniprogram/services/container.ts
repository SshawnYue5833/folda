// Simple service container (no DI framework needed)
import { LocalJournalRepository } from "./journal-repository";
import { LocalMoodRepository } from "./mood-repository";
import { LocalSettingsRepository } from "./settings-repository";
import { LocalMediaStorage } from "./media-service";
import { MockAIAnalysisService } from "./ai-service";
import { MockAuthenticationService } from "./auth-service";
import { MockSpeechRecognition } from "./speech-service";
import { LocalExportService } from "./export-service";

let _c: any = null;

export function getContainer() {
  if (!_c) {
    const settingsRepo = new LocalSettingsRepository();
    _c = {
      settingsRepo,
      journalRepo: new LocalJournalRepository(),
      moodRepo: new LocalMoodRepository(),
      mediaService: new LocalMediaStorage(),
      aiService: new MockAIAnalysisService(settingsRepo),
      authService: new MockAuthenticationService(),
      speechService: new MockSpeechRecognition(),
      exportService: new LocalExportService(),
    };
  }
  return _c;
}
