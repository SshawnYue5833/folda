"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getContainer = getContainer;
// Simple service container (no DI framework needed)
const journal_repository_1 = require("./journal-repository");
const mood_repository_1 = require("./mood-repository");
const settings_repository_1 = require("./settings-repository");
const media_service_1 = require("./media-service");
const ai_service_1 = require("./ai-service");
const auth_service_1 = require("./auth-service");
const speech_service_1 = require("./speech-service");
const export_service_1 = require("./export-service");
let _c = null;
function getContainer() {
    if (!_c) {
        const settingsRepo = new settings_repository_1.LocalSettingsRepository();
        _c = {
            settingsRepo,
            journalRepo: new journal_repository_1.LocalJournalRepository(),
            moodRepo: new mood_repository_1.LocalMoodRepository(),
            mediaService: new media_service_1.LocalMediaStorage(),
            aiService: new ai_service_1.MockAIAnalysisService(settingsRepo),
            authService: new auth_service_1.MockAuthenticationService(),
            speechService: new speech_service_1.MockSpeechRecognition(),
            exportService: new export_service_1.LocalExportService(),
        };
    }
    return _c;
}
