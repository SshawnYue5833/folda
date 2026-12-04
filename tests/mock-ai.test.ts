import test from 'node:test';
import assert from 'node:assert/strict';
import { MockAIAnalysisService } from '../miniprogram/services/ai-service';

const service = new MockAIAnalysisService(0);

test('AI analysis is deterministic for the same input', async () => {
  const request = {
    title: 'A quiet morning',
    content: 'I walked by the river and drank coffee. The light was soft, and I felt calm and grateful.',
    mood: 'calm' as const,
    locale: 'en' as const,
    responseLanguage: 'en' as const,
  };
  const first = await service.analyze(request);
  const second = await service.analyze(request);
  assert.equal(first.summary, second.summary);
  assert.deepEqual(first.topics, second.topics);
  assert.deepEqual(first.reflectionQuestions, second.reflectionQuestions);
  assert.equal(first.suggestedMood, second.suggestedMood);
  assert.equal(first.language, 'en');
  assert.ok(first.refinedText.includes('I walked by the river'));
});

test('AI output follows the requested response language', async () => {
  const result = await service.analyze({
    title: '咖啡',
    content: '今天下午在咖啡馆读完了一本书，外面下着小雨，心里很平静。',
    mood: 'calm',
    locale: 'ja',
    responseLanguage: 'en',
  });
  assert.equal(result.language, 'en');
  assert.match(result.summary, /You|wrote|kept/i);
  assert.match(result.suggestedMood, /calm|grateful|neutral|happy/);
});

test('AI infers a mood from words without overwriting a manually selected mood', async () => {
  const result = await service.analyze({
    title: 'Tired day',
    content: ' kerja overtime, exhausted, tired and unable to sleep',
    mood: 'happy',
    locale: 'en',
    responseLanguage: 'en',
  });
  assert.equal(result.suggestedMood, 'tired');
  // The request/entry mood is not part of the result; callers must preserve it.
  assert.equal('mood' in result, false);
});

test('companion replies are local, deterministic and non-diagnostic', async () => {
  const first = await service.companionReply('I am feeling low today', 'en', []);
  const second = await service.companionReply('I am feeling low today', 'en', []);
  assert.equal(first, second);
  assert.match(first, /low|small|rush/i);
  assert.doesNotMatch(first, /diagnosis|disorder|prescription/i);
});

test('companion gives a crisis-safe response for self-harm language', async () => {
  const reply = await service.companionReply('I want to die and I do not want to live', 'en', []);
  assert.match(reply, /emergency services|trust|real person/i);
  assert.match(reply, /cannot provide crisis support|crisis/i);
});
