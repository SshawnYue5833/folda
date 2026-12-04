import { Locale } from '../models/index';
import { SpeechRecognitionService } from './interfaces';

const MOCK_TRANSCRIPTIONS: Record<Locale, string> = {
  'zh-CN': '今天傍晚沿着江边慢慢走了一圈，风很轻，天边的云被晚霞染成了暖橘色。',
  en: 'I took a slow walk by the river this evening. The breeze was soft, and the clouds at the horizon turned a warm orange.',
  ja: '夕方、川沿いをゆっくり歩きました。風がやわらかくて、遠くの雲が夕焼けに染まっていました。',
};

/**
 * The MVP intentionally does not upload recordings. This service returns a
 * deterministic sample sentence and must always be labelled as a demo in the UI.
 */
export class MockSpeechRecognitionService implements SpeechRecognitionService {
  readonly isMock = true;

  transcribe(locale: Locale): Promise<string> {
    return new Promise((resolve) => {
      setTimeout(() => resolve(MOCK_TRANSCRIPTIONS[locale] || MOCK_TRANSCRIPTIONS['zh-CN']), 650);
    });
  }
}
