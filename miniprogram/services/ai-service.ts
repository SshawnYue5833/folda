import {
  AIAnalysisRequest,
  AIAnalysisResult,
  CompanionMessage,
  Locale,
  MoodId,
} from '../models/index';
import { detectTextLanguage, hashString, truncate } from '../utils/text';
import { AIAnalysisService } from './interfaces';

interface TopicDefinition {
  id: string;
  keywords: string[];
  labels: Record<Locale, string>;
}

interface LocalizedCopy {
  summaryWithTopic: string;
  summaryNoTopic: string;
  suggestions: string[];
  questions: Record<string, string[]>;
  defaultQuestions: string[];
  emptyContent: string;
  topicsSeparator: string;
  companion: {
    safety: string;
    calm: string;
    reflect: string;
    tired: string;
    low: string;
    happy: string;
    fallback: string[];
  };
}

const TOPICS: TopicDefinition[] = [
  {
    id: 'work',
    keywords: ['work', 'office', 'deadline', 'meeting', 'project', '工作', '加班', '会议', '项目', '仕事', '会議', '残業'],
    labels: { 'zh-CN': '工作', en: 'work', ja: '仕事' },
  },
  {
    id: 'family',
    keywords: ['family', 'mother', 'father', 'parents', 'child', 'home', '家人', '妈妈', '妈妈', '父亲', '父母', '孩子', '家', '家族', '母', '父', '子ども'],
    labels: { 'zh-CN': '家人', en: 'family', ja: '家族' },
  },
  {
    id: 'friends',
    keywords: ['friend', 'friends', 'together', '朋友', '一起', '友達', '一緒'],
    labels: { 'zh-CN': '朋友', en: 'friendship', ja: '友だち' },
  },
  {
    id: 'food',
    keywords: ['coffee', 'tea', 'food', 'dinner', 'breakfast', 'cook', '咖啡', '茶', '晚餐', '早餐', '做饭', 'ごはん', 'コーヒー', 'お茶', '料理'],
    labels: { 'zh-CN': '食物与咖啡', en: 'food and coffee', ja: '食事とコーヒー' },
  },
  {
    id: 'nature',
    keywords: ['walk', 'river', 'park', 'tree', 'flower', 'rain', 'sunset', 'sky', 'sea', '散步', '江边', '公园', '树', '花', '雨', '晚霞', '天空', '海', '散歩', '川', '公園', '木', '花', '雨', '夕焼け', '空', '海'],
    labels: { 'zh-CN': '自然与散步', en: 'nature and walks', ja: '自然と散歩' },
  },
  {
    id: 'rest',
    keywords: ['sleep', 'rest', 'tired', 'quiet', 'slow', 'sleep', '睡觉', '休息', '疲惫', '安静', '慢', '眠る', '休む', '疲れ', '静か', 'ゆっくり'],
    labels: { 'zh-CN': '休息', en: 'rest', ja: '休息' },
  },
  {
    id: 'reading',
    keywords: ['book', 'read', 'reading', 'story', 'poem', '书', '阅读', '故事', '诗', '本', '読書', '物語', '詩'],
    labels: { 'zh-CN': '阅读', en: 'reading', ja: '読書' },
  },
  {
    id: 'music',
    keywords: ['music', 'song', 'listen', 'concert', '音乐', '歌', '听', '音乐会', '音楽', '歌', '聴く'],
    labels: { 'zh-CN': '音乐', en: 'music', ja: '音楽' },
  },
  {
    id: 'travel',
    keywords: ['travel', 'trip', 'train', 'airport', 'hotel', '旅行', '旅程', '火车', '机场', '酒店', '列車', '空港', 'ホテル'],
    labels: { 'zh-CN': '旅行', en: 'travel', ja: '旅' },
  },
  {
    id: 'growth',
    keywords: ['learn', 'change', 'try', 'courage', 'hope', '学习', '改变', '尝试', '勇气', '希望', '学ぶ', '変わる', '挑戦', '勇気', '希望'],
    labels: { 'zh-CN': '成长', en: 'growth', ja: '成長' },
  },
];

const MOOD_KEYWORDS: Array<{ mood: MoodId; words: string[] }> = [
  { mood: 'happy', words: ['happy', 'joy', 'smile', 'good', '开心', '快乐', '笑', '高兴', 'うれしい', '楽しい', '笑顔'] },
  { mood: 'excited', words: ['excited', 'thrilled', 'wow', '兴奋', '激动', 'わくわく', '興奮'] },
  { mood: 'calm', words: ['calm', 'peace', 'quiet', 'still', '平静', '安宁', '安静', '穏やか', '静か'] },
  { mood: 'grateful', words: ['grateful', 'thank', 'gratitude', 'blessed', '感恩', '感谢', 'ありがとう', '感謝'] },
  { mood: 'tired', words: ['tired', 'exhausted', 'sleepy', 'weary', '疲惫', '累', '困', 'つかれた', '疲れ'] },
  { mood: 'anxious', words: ['anxious', 'worry', 'nervous', 'afraid', '焦虑', '担心', '紧张', '害怕', '不安', '心配', '緊張'] },
  { mood: 'sad', words: ['sad', 'lonely', 'cry', 'lost', '难过', '伤心', '孤独', '哭', '悲しい', '寂しい', '泣'] },
  { mood: 'frustrated', words: ['frustrated', 'angry', 'annoyed', 'stuck', '沮丧', '生气', '烦躁', '卡住', 'もやもや', '怒り', 'イライラ'] },
];

const COPY: Record<Locale, LocalizedCopy> = {
  'zh-CN': {
    summaryWithTopic:
      '这段记录围绕着「{topics}」展开。你写下了：{excerpt} 这一天被你认真地收好了。',
    summaryNoTopic:
      '你留下了关于这一天的片段：{excerpt} 不需要总结得很完整，愿意记下来本身就很珍贵。',
    suggestions: [
      '如果愿意，可以给今天留下一个具体的感官细节。',
      '不必急着想明白，先把这一刻放在这里。',
      '下次回来时，可以留意这段文字让你身体的哪个位置放松下来。',
      '也可以为这一天添加一张照片，让记忆多一种温度。',
    ],
    questions: {
      work: ['今天的工作里，哪一刻最像你自己？', '如果可以把一件事放下，你会选哪一件？'],
      family: ['今天和家人相处时，你注意到了什么细节？', '有什么话，你想温柔地留给家人？'],
      friends: ['今天有谁的陪伴，让你感到轻松一点？', '你想对今天遇见的人说一句什么？'],
      food: ['今天有哪一种味道，值得被记住？', '吃东西的时候，你的心情是怎样的？'],
      nature: ['今天在自然里，你最先注意到的是什么？', '如果可以带走一种颜色，你会带走哪一种？'],
      rest: ['你的身体今天在提醒你什么？', '现在能为自己做的一件小小的休息是什么？'],
      reading: ['今天读到的哪句话，留在了心里？', '这个故事让你想起了什么？'],
      music: ['今天哪一段声音让你停了下来？', '如果为今天选一首歌，会是哪一首？'],
      travel: ['今天路上，有没有一个陌生的瞬间让你记住？', '你带回了什么，又留下了什么？'],
      growth: ['今天你做了什么，是以前不会做的？', '你希望明天的自己记得今天的哪一点？'],
    },
    defaultQuestions: [
      '此刻再读这段文字，你最想停留的是哪一句？',
      '如果给今天一个颜色，会是什么颜色？',
      '今天有什么感受，还没有被好好看见？',
    ],
    emptyContent: '这一段记录还没有文字，只有你留下的片段。',
    topicsSeparator: '、',
    companion: {
      safety:
        '听起来你现在承受着很大的痛苦，我很抱歉。我只是一个本地演示陪伴者，不能提供危机支持。请尽快联系当地紧急服务，或者告诉一个你信任的人，让真实的人陪在你身边。',
      calm:
        '谢谢你愿意说出来。要不要先慢慢呼吸一次，然后告诉我：此刻身体里最明显的感觉是什么？',
      reflect:
        '今天有哪个瞬间让你稍微停顿了一下？不需要是大事，一个细节就足够。',
      tired:
        '听起来你已经消耗了不少力气。现在能不能给自己十分钟，不解决任何问题，只是休息一下？',
      low:
        '低落的时候，不必急着振作。可以先做一件很小的事：喝口水，看看窗外，或者写下此刻的一句话。',
      happy:
        '这份轻松很珍贵。把它留在记忆里吧，哪怕只记下一句话。',
      fallback: [
        '我在听。你愿意多告诉我一点吗？比如这件事让你想到了什么。',
        '慢慢来，不用一次说完。此刻最想被听见的是哪一部分？',
        '谢谢你把这些放在这里。现在，你更需要被安慰，还是需要一个安静的空间？',
      ],
    },
  },
  en: {
    summaryWithTopic:
      'This entry circles around {topics}. You wrote: {excerpt} This day has been kept with care.',
    summaryNoTopic:
      'You left a fragment of this day: {excerpt} It does not need to be complete; choosing to keep it matters.',
    suggestions: [
      'If you like, add one sensory detail to this day.',
      'You do not have to understand it yet. Let this moment rest here.',
      'When you return, notice where in your body these words soften you.',
      'A photo could give this memory another kind of warmth.',
    ],
    questions: {
      work: ['Which moment at work today felt most like you?', 'If you could set one task down, which would it be?'],
      family: ['What small detail did you notice with your family today?', 'What would you like to leave gently for your family?'],
      friends: ['Whose company made today a little lighter?', 'What would you like to say to someone you met today?'],
      food: ['Which taste from today deserves remembering?', 'What was your mood while you ate?'],
      nature: ['What did you notice first in nature today?', 'If you could carry one colour home, which would it be?'],
      rest: ['What is your body asking for today?', 'What is one small rest you could give yourself now?'],
      reading: ['Which line stayed with you today?', 'What did the story remind you of?'],
      music: ['Which sound made you pause today?', 'If today had a soundtrack, what would it be?'],
      travel: ['Was there a passing moment on the road that stayed with you?', 'What did you bring back, and what did you leave behind?'],
      growth: ['What did you do today that your past self might not have?', 'What would you like tomorrow’s self to remember about today?'],
    },
    defaultQuestions: [
      'Reading this again, which sentence would you like to stay in?',
      'If today had a colour, what would it be?',
      'Which feeling today has not been properly seen yet?',
    ],
    emptyContent: 'There are no words on this page yet, only the fragments you kept.',
    topicsSeparator: ', ',
    companion: {
      safety:
        'It sounds like you are carrying something very hard right now, and I am sorry. I am only a local demo companion and cannot provide crisis support. Please contact local emergency services soon, or tell someone you trust so a real person can be with you.',
      calm:
        'Thank you for saying it out loud. Would you like to take one slow breath, then tell me what feels most noticeable in your body?',
      reflect:
        'Was there a moment today that made you pause, even briefly? It does not need to be big. A small detail is enough.',
      tired:
        'It sounds like you have used a lot of energy. Could you give yourself ten minutes where nothing needs solving, and simply rest?',
      low:
        'You do not have to rush to feel better. Start with one very small thing: a sip of water, a look outside, or one sentence about right now.',
      happy:
        'That ease is worth keeping. Let it live in a sentence or two, even if nothing else gets written today.',
      fallback: [
        'I am listening. Would you like to tell me a little more, such as what this brings up for you?',
        'Take your time. There is no need to say everything at once. Which part wants to be heard right now?',
        'Thank you for placing this here. Do you need comfort right now, or a little quiet space?',
      ],
    },
  },
  ja: {
    summaryWithTopic:
      'この記録は「{topics}」をめぐるものです。あなたはこう書きました：{excerpt} この一日が、大切にしまわれました。',
    summaryNoTopic:
      'この日の断片が残されています：{excerpt} 完璧にまとめる必要はありません。残そうとしたこと自体が大切です。',
    suggestions: [
      'よければ、今日の感覚の細部をひとつ書き足してみてください。',
      '今すぐ理解しなくて大丈夫。この瞬間をここに置いておきましょう。',
      '次に戻ってきたとき、この言葉で体のどこがゆるむか見てみてください。',
      '写真を一枚加えると、記憶に別の温度が生まれます。',
    ],
    questions: {
      work: ['今日の仕事で、一番自分らしかった瞬間は？', 'ひとつ手放せるとしたら、どの仕事でしょう？'],
      family: ['今日、家族との間で気づいた小さなことは？', '家族にそっと残しておきたい言葉はありますか？'],
      friends: ['誰かの存在が、今日を少し軽くしてくれましたか？', '今日出会った人に、どんな言葉を贈りたいですか？'],
      food: ['今日のどの味を覚えておきたいですか？', '食べているとき、どんな気持ちでしたか？'],
      nature: ['今日、自然の中で最初に気づいたことは？', 'ひとつ色を持ち帰れるなら、どの色でしょう？'],
      rest: ['体は今日、何を求めているでしょう？', '今できる、小さな休みは何でしょう？'],
      reading: ['今日読んだどの一行が心に残りましたか？', 'その物語は何を思い出させましたか？'],
      music: ['今日、どの音に思わず立ち止まりましたか？', '今日に一曲をつけるなら、何でしょう？'],
      travel: ['道の上で、ふと残った瞬間はありましたか？', '何を持ち帰り、何を置いてきたのでしょう？'],
      growth: ['今日、以前の自分にはできなかったことは？', '明日の自分に、今日の何を覚えていてほしいですか？'],
    },
    defaultQuestions: [
      'もう一度読んで、一番長くとどまりたい一文は？',
      '今日に色をつけるなら、どんな色でしょう？',
      '今日、まだちゃんと見てもらえていない気持ちはありますか？',
    ],
    emptyContent: 'まだ言葉はなく、残したかけらだけがあるページです。',
    topicsSeparator: '、',
    companion: {
      safety:
        '今、とてもつらいものを抱えているように聞こえました。ごめんなさい。私は端末内のデモの聞き手で、危機的な支援はできません。できるだけ早く地域の緊急窓口に連絡するか、信頼できる人に伝えて、実際の人にそばにいてもらってください。',
      calm:
        '話してくれてありがとう。一度ゆっくり息をして、今、体の中で一番はっきり感じるものを教えてもらえますか？',
      reflect:
        '今日、少しだけ立ち止まった瞬間はありましたか？ 大きなことでなくて大丈夫。小さな細部で十分です。',
      tired:
        'ずいぶん力を使ったように聞こえます。何も解決しなくていい10分間を、自分にあげられそうですか？',
      low:
        '元気になろうと急がなくて大丈夫。水を一口飲む、窓の外を見る、今の一文を書く。そんな小さなことから始めましょう。',
      happy:
        'その軽やかさは大切です。今日は何も書けなくても、一文だけ残しておきませんか。',
      fallback: [
        '聞いています。もう少し話してもらえますか。このことが何を思い出させるか、など。',
        'ゆっくりで大丈夫。一度にすべて話さなくてもかまいません。今、聞いてほしいのはどの部分ですか？',
        'ここに置いてくれてありがとう。今は慰めが必要ですか、それとも静かな空間が必要ですか？',
      ],
    },
  },
};

const REFINED_OPENERS: Record<Locale, string> = {
  'zh-CN': '',
  en: '',
  ja: '',
};

function localizedCopy(locale: Locale): LocalizedCopy {
  return COPY[locale] || COPY['zh-CN'];
}

function chooseLanguage(request: AIAnalysisRequest): Locale {
  if (request.responseLanguage && request.responseLanguage !== 'auto') {
    return request.responseLanguage;
  }
  return detectTextLanguage(request.content) || request.locale;
}

function firstExcerpt(content: string, fallback: string): string {
  const clean = String(content || '')
    .replace(/\s+/g, ' ')
    .trim();
  if (!clean) return fallback;
  return truncate(clean, 110);
}

function detectTopics(text: string, locale: Locale): string[] {
  const lower = String(text || '').toLowerCase();
  const found = TOPICS.filter((topic) => topic.keywords.some((keyword) => lower.indexOf(keyword.toLowerCase()) !== -1));
  return found.slice(0, 3).map((topic) => topic.labels[locale]);
}

function detectTopicIds(text: string): string[] {
  const lower = String(text || '').toLowerCase();
  return TOPICS.filter((topic) => topic.keywords.some((keyword) => lower.indexOf(keyword.toLowerCase()) !== -1)).map(
    (topic) => topic.id
  );
}

function detectMood(text: string): MoodId {
  const lower = String(text || '').toLowerCase();
  let bestMood: MoodId = 'neutral';
  let bestScore = 0;
  MOOD_KEYWORDS.forEach((entry) => {
    const score = entry.words.reduce((total, word) => total + (lower.indexOf(word.toLowerCase()) !== -1 ? 1 : 0), 0);
    if (score > bestScore) {
      bestScore = score;
      bestMood = entry.mood;
    }
  });
  if (bestScore > 0) return bestMood;
  const fallbackChoices: MoodId[] = ['calm', 'grateful', 'neutral', 'happy'];
  return fallbackChoices[hashString(lower) % fallbackChoices.length];
}

function extractEvents(content: string, fallback: string): string[] {
  const clean = String(content || '').replace(/\r/g, '').trim();
  if (!clean) return [fallback];
  const parts = clean
    .split(/(?<=[。！？.!?])\s*|\n+/)
    .map((item) => item.trim())
    .filter(Boolean)
    .slice(0, 3)
    .map((item) => truncate(item, 92));
  return parts.length ? parts : [truncate(clean, 92)];
}

function refineText(content: string): string {
  const clean = String(content || '')
    .replace(/[ \t]+$/gm, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
  if (!clean) return clean;
  const paragraphs = clean.split(/\n{2,}/);
  return paragraphs
    .map((paragraph) => {
      if (paragraph.length <= 140 || /\n/.test(paragraph)) return paragraph;
      const sentences = paragraph.split(/(?<=[。！？.!?])\s*/).filter(Boolean);
      if (sentences.length < 3) return paragraph;
      const chunks: string[] = [];
      let chunk = '';
      sentences.forEach((sentence) => {
        if ((chunk + sentence).length > 100 && chunk) {
          chunks.push(chunk.trim());
          chunk = sentence;
        } else {
          chunk += sentence;
        }
      });
      if (chunk.trim()) chunks.push(chunk.trim());
      return chunks.join('\n');
    })
    .join('\n\n');
}

const CRISIS_PATTERNS = [
  /suicid/i,
  /kill myself/i,
  /end my life/i,
  /want to die/i,
  /hurt myself/i,
  /不想活/,
  /想死/,
  /自杀/,
  /活着没意思/,
  /死にたい/,
  /自殺/,
  /消えたい/,
  /いなくなりたい/,
];

export class MockAIAnalysisService implements AIAnalysisService {
  private delayMs: number;

  constructor(delayMs = 1150) {
    this.delayMs = Math.max(0, delayMs);
  }

  async analyze(request: AIAnalysisRequest): Promise<AIAnalysisResult> {
    await this.wait();
    const locale = chooseLanguage(request);
    const copy = localizedCopy(locale);
    const combined = `${request.title || ''}\n${request.content || ''}`.trim();
    const topics = detectTopics(combined, locale);
    const topicIds = detectTopicIds(combined);
    const suggestedMood = detectMood(combined);
    const excerpt = firstExcerpt(request.content, copy.emptyContent);
    const topicPhrase = topics.length ? topics.join(copy.topicsSeparator) : '';
    const summary = topics.length
      ? copy.summaryWithTopic.replace('{topics}', topicPhrase).replace('{excerpt}', excerpt)
      : copy.summaryNoTopic.replace('{excerpt}', excerpt);
    const questionSet = topicIds.length && copy.questions[topicIds[0]]
      ? copy.questions[topicIds[0]]
      : copy.defaultQuestions;
    const questionSeed = hashString(combined);
    const reflectionQuestions = [
      questionSet[questionSeed % questionSet.length],
      copy.defaultQuestions[(questionSeed + 1) % copy.defaultQuestions.length],
    ].filter((item, index, all) => all.indexOf(item) === index);
    const suggestions = [
      copy.suggestions[questionSeed % copy.suggestions.length],
      copy.suggestions[(questionSeed + 2) % copy.suggestions.length],
    ].filter((item, index, all) => all.indexOf(item) === index);

    return {
      summary,
      refinedText: refineText(request.content),
      suggestedMood,
      topics,
      keyEvents: extractEvents(request.content, copy.emptyContent),
      reflectionQuestions,
      suggestions,
      generatedAt: new Date().toISOString(),
      language: locale,
    };
  }

  async companionReply(message: string, locale: Locale, history?: CompanionMessage[]): Promise<string> {
    await this.wait(520);
    const copy = localizedCopy(locale);
    const text = String(message || '');
    const lower = text.toLowerCase();
    if (CRISIS_PATTERNS.some((pattern) => pattern.test(text))) {
      return copy.companion.safety;
    }
    if (/(tired|exhausted|drained|累|疲惫|つかれ|疲れ)/i.test(lower)) {
      return copy.companion.tired;
    }
    if (/(sad|low|lonely|cry|难过|伤心|孤独|悲し|寂し|落ち込)/i.test(lower)) {
      return copy.companion.low;
    }
    if (/(anxious|worry|panic|nervous|焦虑|紧张|不安|心配)/i.test(lower)) {
      return copy.companion.calm;
    }
    if (/(happy|good news|great|开心|高兴|うれし|楽しかっ)/i.test(lower)) {
      return copy.companion.happy;
    }
    if (/(slow|pause|breathe|慢|停|整理|ゆっくり|落ち着)/i.test(lower)) {
      return copy.companion.calm;
    }
    const seed = hashString(`${text}|${history ? history.length : 0}`);
    return copy.companion.fallback[seed % copy.companion.fallback.length];
  }

  private wait(ms?: number): Promise<void> {
    const delay = typeof ms === 'number' ? Math.max(0, ms) : this.delayMs;
    if (delay <= 0) return Promise.resolve();
    return new Promise((resolve) => setTimeout(resolve, delay));
  }
}

export const MOCK_AI_REFINED_OPENERS = REFINED_OPENERS;
