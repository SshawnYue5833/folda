import {
  AIAnalysis,
  JournalEntry,
  Locale,
  MediaAttachment,
  MediaType,
  MoodId,
  MoodRecord,
} from '../models/index';
import { addDaysKey, combineDateAndTime, parseDateKey, toDateKey, todayKey } from '../utils/dates';
import { createStableId } from '../utils/id';
import { truncate } from '../utils/text';

interface LocalizedText {
  title: string;
  content: string;
  tags: string[];
  location?: string;
  moodNote?: string;
}

interface DemoTemplate {
  key: string;
  offset: number;
  time: string;
  yearsAgo?: boolean;
  mood?: MoodId;
  moodIntensity?: number;
  favorite?: boolean;
  deleted?: boolean;
  media: string[];
  ai?: {
    topics: Record<Locale, string[]>;
    suggestedMood: MoodId;
    outdated?: boolean;
  };
  text: Record<Locale, LocalizedText>;
}

const MEDIA_LIBRARY: Record<
  string,
  { type: MediaType; path: string; thumb?: string; width?: number; height?: number; duration?: number; size?: number }
> = {
  river: {
    type: 'photo',
    path: '/assets/demo/photo-river.jpg',
    thumb: '/assets/demo/photo-river.jpg',
    width: 1600,
    height: 1200,
    size: 420000,
  },
  coffee: {
    type: 'photo',
    path: '/assets/demo/photo-coffee.jpg',
    thumb: '/assets/demo/photo-coffee.jpg',
    width: 1200,
    height: 1500,
    size: 310000,
  },
  leaves: {
    type: 'photo',
    path: '/assets/demo/photo-leaves.jpg',
    thumb: '/assets/demo/photo-leaves.jpg',
    width: 1500,
    height: 1125,
    size: 380000,
  },
  window: {
    type: 'photo',
    path: '/assets/demo/photo-window.jpg',
    thumb: '/assets/demo/photo-window.jpg',
    width: 1500,
    height: 1125,
    size: 330000,
  },
  city: {
    type: 'photo',
    path: '/assets/demo/photo-city.jpg',
    thumb: '/assets/demo/photo-city.jpg',
    width: 1600,
    height: 1067,
    size: 410000,
  },
  flowers: {
    type: 'photo',
    path: '/assets/demo/photo-flowers.jpg',
    thumb: '/assets/demo/photo-flowers.jpg',
    width: 1200,
    height: 1500,
    size: 360000,
  },
  desk: {
    type: 'photo',
    path: '/assets/demo/photo-desk.jpg',
    thumb: '/assets/demo/photo-desk.jpg',
    width: 1500,
    height: 1125,
    size: 340000,
  },
  rainAudio: {
    type: 'audio',
    path: '/assets/demo/rain.mp3',
    duration: 8,
    size: 126000,
  },
  video: {
    type: 'video',
    path: '/assets/demo/city-evening.mp4',
    thumb: '/assets/demo/city-evening-poster.jpg',
    width: 960,
    height: 540,
    duration: 5,
    size: 820000,
  },
  handwriting: {
    type: 'handwriting',
    path: '/assets/demo/handwriting.png',
    thumb: '/assets/demo/handwriting.png',
    width: 1200,
    height: 900,
    size: 210000,
  },
};

const TEMPLATES: DemoTemplate[] = [
  {
    key: 'slow-morning',
    offset: 0,
    time: '07:40',
    mood: 'calm',
    moodIntensity: 4,
    favorite: true,
    media: ['river', 'coffee'],
    ai: {
      topics: { 'zh-CN': ['清晨', '散步'], en: ['morning', 'walking'], ja: ['朝', '散歩'] },
      suggestedMood: 'calm',
    },
    text: {
      'zh-CN': {
        title: '慢一点的清晨',
        content:
          '今天比平时早醒了一会儿，索性没有赖床，披上外套去了江边。\n\n风还带着一点夜里的凉意，水面很安静。回来的路上买了咖啡，坐在窗边喝。没有立刻打开手机，只是看光线一点点移到桌角。\n\n原来一个早上可以这么长。',
        tags: ['清晨', '咖啡', '散步'],
        location: '江边公园',
      },
      en: {
        title: 'A slower morning',
        content:
          'I woke a little earlier than usual today. Instead of staying in bed, I put on a coat and walked down to the river.\n\nThe air still held a little of the night, and the water was very still. On the way home I bought coffee and drank it by the window. I did not reach for my phone right away. I just watched the light move slowly across the corner of the table.\n\nA morning can be this long.',
        tags: ['morning', 'coffee', 'walk'],
        location: 'Riverside Park',
      },
      ja: {
        title: 'ゆっくりした朝',
        content:
          '今日はいつもより少し早く目が覚めた。そのまま寝ているのはやめて、上着を羽織って川辺へ行った。\n\n空気にはまだ夜の涼しさが残っていて、水面は静かだった。帰り道にコーヒーを買って、窓際で飲む。すぐにスマホを開かず、光が机の角をゆっくり移っていくのを見ていた。\n\n朝は、こんなに長くてもいいんだ。',
        tags: ['朝', 'コーヒー', '散歩'],
        location: '川辺の公園',
      },
    },
  },
  {
    key: 'pink-sky',
    offset: 0,
    time: '20:10',
    mood: 'grateful',
    moodIntensity: 3,
    media: ['leaves'],
    text: {
      'zh-CN': {
        title: '天空是粉色的',
        content:
          '下班绕了一点远路。抬头的时候，整片天空是淡淡的粉色，树叶边缘也被照亮了。\n\n站在路口看了很久，忽然觉得今天并没有白白过去。',
        tags: ['晚霞', '回家'],
        location: '梧桐路',
      },
      en: {
        title: 'The sky was pink',
        content:
          'I took a slightly longer way home after work. When I looked up, the whole sky was a pale pink, and even the edges of the leaves were glowing.\n\nI stood at the crossing for a long time. It suddenly felt as if the day had not passed by unnoticed.',
        tags: ['sunset', 'home'],
        location: 'Plane Tree Road',
      },
      ja: {
        title: '空がピンクだった',
        content:
          '仕事のあと、少し遠回りして帰った。顔を上げると、空全体が淡いピンクで、葉のふちまで光っていた。\n\n交差点でしばらく立ち止まって、今日は何もなかったわけじゃないな、と思った。',
        tags: ['夕焼け', '帰り道'],
        location: 'プラタナス通り',
      },
    },
  },
  {
    key: 'rain-window',
    offset: -1,
    time: '22:15',
    mood: 'tired',
    moodIntensity: 4,
    media: ['window', 'rainAudio'],
    ai: {
      topics: { 'zh-CN': ['雨', '疲惫'], en: ['rain', 'tiredness'], ja: ['雨', '疲れ'] },
      suggestedMood: 'tired',
      outdated: true,
    },
    text: {
      'zh-CN': {
        title: '窗边的雨',
        content:
          '今天几乎没有停下来。晚上回家时开始下雨，我打开窗录了一小段雨声。\n\n有些累，但不想马上睡。让雨在房间里响着，像有人陪着。',
        tags: ['雨', '夜晚', '休息'],
        location: '家',
      },
      en: {
        title: 'Rain on the window',
        content:
          'I barely stopped today. On the way home it began to rain, so I opened the window and recorded a little of it.\n\nI am tired, but not ready to sleep. I am letting the rain fill the room, like quiet company.',
        tags: ['rain', 'night', 'rest'],
        location: 'Home',
      },
      ja: {
        title: '窓辺の雨',
        content:
          '今日はほとんど止まる時間がなかった。帰る途中から雨が降り出したので、窓を開けて少しだけ音を録った。\n\n疲れているけれど、すぐには眠りたくない。部屋に雨の音を響かせていると、誰かがそばにいるみたいだ。',
        tags: ['雨', '夜', '休息'],
        location: '家',
      },
    },
  },
  {
    key: 'walked-until-lights',
    offset: -2,
    time: '18:20',
    mood: 'happy',
    moodIntensity: 4,
    favorite: true,
    media: ['city', 'video'],
    text: {
      'zh-CN': {
        title: '走到路灯亮起',
        content:
          '和很久没见的朋友沿着河走了很久。我们聊工作，也聊一些没有答案的事情。\n\n走到桥上的时候，城市刚好亮灯。我拍了一小段视频，回看时还是能听见我们在笑。',
        tags: ['朋友', '散步', '城市'],
        location: '旧桥',
      },
      en: {
        title: 'We walked until the lights came on',
        content:
          'A friend I had not seen in a long time and I walked by the river for hours. We talked about work, and about things with no answers.\n\nWhen we reached the bridge, the city lights came on. I recorded a short video. When I watch it back, I can still hear us laughing.',
        tags: ['friends', 'walk', 'city'],
        location: 'Old Bridge',
      },
      ja: {
        title: '街の灯りがつくまで',
        content:
          '久しぶりに会った友だちと、川沿いを長く歩いた。仕事の話も、答えのない話もした。\n\n橋にさしかかったとき、街の灯りがちょうどついた。短い動画を撮った。見返すと、まだ私たちの笑い声が聞こえる。',
        tags: ['友だち', '散歩', '街'],
        location: '古い橋',
      },
    },
  },
  {
    key: 'small-argument',
    offset: -3,
    time: '18:40',
    mood: 'frustrated',
    moodIntensity: 3,
    deleted: true,
    media: [],
    text: {
      'zh-CN': {
        title: '一场小小的争执',
        content:
          '因为一件很小的事，我们说话的声音都变大了。后来各自沉默。\n\n写下这些不是为了责怪谁，只是想让情绪有一个出口。也许明天会好一点。',
        tags: ['关系', '情绪'],
        location: '家',
      },
      en: {
        title: 'A small argument',
        content:
          'Over something very small, both of our voices grew louder. Then we went quiet.\n\nI am not writing this to blame anyone. I just needed a place for the feeling. Perhaps tomorrow will be gentler.',
        tags: ['relationships', 'feelings'],
        location: 'Home',
      },
      ja: {
        title: '小さな言い争い',
        content:
          '本当に小さなことで、ふたりとも声が大きくなってしまった。そのあとは、それぞれ黙っていた。\n\n誰かを責めるために書いているわけではない。ただ、気持ちの行き場がほしかった。明日はもう少し穏やかかもしれません。',
        tags: ['関係', '気持ち'],
        location: '家',
      },
    },
  },
  {
    key: 'coffee-no-phone',
    offset: -4,
    time: '10:05',
    mood: 'grateful',
    moodIntensity: 3,
    favorite: true,
    media: ['coffee'],
    text: {
      'zh-CN': {
        title: '不放手机的咖啡',
        content:
          '周末的早上，把手机留在客厅，只带了一本书去咖啡馆。\n\n咖啡有点苦，阳光落在杯沿上。看了二十页，什么也没做成，却觉得这个上午很完整。',
        tags: ['咖啡', '阅读', '周末'],
        location: '转角咖啡馆',
      },
      en: {
        title: 'Coffee, no phone',
        content:
          'On a weekend morning I left my phone in the living room and took only a book to the café.\n\nThe coffee was a little bitter. Sunlight rested on the rim of the cup. I read twenty pages and accomplished nothing, yet the morning felt whole.',
        tags: ['coffee', 'reading', 'weekend'],
        location: 'Corner Café',
      },
      ja: {
        title: 'スマホを置いたコーヒー',
        content:
          '週末の朝、スマホはリビングに置いて、本だけを持ってカフェへ行った。\n\nコーヒーは少し苦くて、カップの縁に陽が落ちていた。二十ページ読んだだけ。何も成し遂げていないのに、この午前はとても満ちていた。',
        tags: ['コーヒー', '読書', '週末'],
        location: '角のカフェ',
      },
    },
  },
  {
    key: 'hands-remember',
    offset: -5,
    time: '21:00',
    mood: 'calm',
    moodIntensity: 4,
    media: ['handwriting'],
    ai: {
      topics: { 'zh-CN': ['手写', '平静'], en: ['handwriting', 'stillness'], ja: ['手書き', '静けさ'] },
      suggestedMood: 'calm',
    },
    text: {
      'zh-CN': {
        title: '手记得的事',
        content:
          '晚上没有开大灯，只留了桌边的一盏小灯。拿笔在纸上慢慢写字，笔画有点歪。\n\n手指记得怎么握笔，尽管已经很久没有认真写过了。写字的几分钟里，脑子很安静。',
        tags: ['手写', '夜晚', '安静'],
        location: '书房',
      },
      en: {
        title: 'Something my hands remember',
        content:
          'I left the big lights off tonight and kept only the small lamp by the desk. I wrote slowly on paper. My letters came out a little crooked.\n\nMy fingers still remember how to hold a pen, even though I have not written properly in a long time. For those few minutes, my mind was quiet.',
        tags: ['handwriting', 'night', 'quiet'],
        location: 'Study',
      },
      ja: {
        title: '手が覚えていること',
        content:
          '今夜は大きな明かりをつけず、机の小さなランプだけにした。紙の上にゆっくり字を書く。線は少し歪んだ。\n\n長いことちゃんと書いていなかったのに、指はペンの持ち方を覚えていた。書いていた数分間、頭の中は静かだった。',
        tags: ['手書き', '夜', '静けさ'],
        location: '書斎',
      },
    },
  },
  {
    key: 'city-orange',
    offset: -6,
    time: '19:30',
    mood: 'excited',
    moodIntensity: 4,
    favorite: true,
    media: ['city', 'video'],
    text: {
      'zh-CN': {
        title: '城市变成橘色',
        content:
          '从地铁站出来的时候，整条街都被夕阳照成了橘色。每个人走过都像带着一点光。\n\n我站在原地录了几秒，怕错过，又怕自己只是在看屏幕。最后还是把手机放下了，用眼睛看完。',
        tags: ['城市', '夕阳', '下班'],
        location: '地铁口',
      },
      en: {
        title: 'The city turned orange',
        content:
          'When I came out of the subway, the whole street was orange in the setting sun. Everyone walking past seemed to carry a little light.\n\nI recorded a few seconds, afraid to miss it, then afraid I was only watching through a screen. In the end I put my phone down and watched with my own eyes.',
        tags: ['city', 'sunset', 'commute'],
        location: 'Subway exit',
      },
      ja: {
        title: '街がオレンジに染まった',
        content:
          '地下鉄を出ると、通り全体が夕日にオレンジ色に染まっていた。行き交う人が、みんな少しずつ光をまとっているみたいだった。\n\n数秒だけ動画を撮って、見逃すのが怖くて、でも画面越しに見ているだけなのも嫌で。結局スマホを下ろして、自分の目で最後まで見た。',
        tags: ['街', '夕日', '帰り道'],
        location: '地下鉄の出口',
      },
    },
  },
  {
    key: 'quiet-page',
    offset: -7,
    time: '15:10',
    mood: 'neutral',
    moodIntensity: 2,
    media: ['desk'],
    text: {
      'zh-CN': {
        title: '安静的下午',
        content:
          '下午没有安排，读了一会儿书，又发了一会儿呆。窗外的声音很远。\n\n没有特别开心，也没有难过。只是很平常的一天，也被我留下来了。',
        tags: ['阅读', '午后'],
        location: '家',
      },
      en: {
        title: 'A quiet page',
        content:
          'I had nothing planned this afternoon. I read for a while, then stared into space. The sounds outside were far away.\n\nNot especially happy, not sad. Just an ordinary day, kept here too.',
        tags: ['reading', 'afternoon'],
        location: 'Home',
      },
      ja: {
        title: '静かな午後',
        content:
          '午後は何も予定がなくて、少し本を読んで、少しぼんやりした。外の音は遠くに聞こえた。\n\n特別にうれしいわけでも、悲しいわけでもない。ただの普通の一日も、ここに残しておく。',
        tags: ['読書', '午後'],
        location: '家',
      },
    },
  },
  {
    key: 'mother-voice',
    offset: -8,
    time: '21:20',
    mood: 'grateful',
    moodIntensity: 4,
    favorite: true,
    media: [],
    ai: {
      topics: { 'zh-CN': ['家人', '牵挂'], en: ['family', 'care'], ja: ['家族', '気づかい'] },
      suggestedMood: 'grateful',
    },
    text: {
      'zh-CN': {
        title: '妈妈的声音',
        content:
          '妈妈打电话来，其实没说什么大事，只是问我最近有没有好好吃饭。\n\n挂掉以后，忽然有点想家。她说话的时候，背景里有锅盖碰到的声音，很熟悉。',
        tags: ['家人', '电话', '想念'],
        location: '家',
      },
      en: {
        title: 'My mother’s voice',
        content:
          'My mother called. Nothing important, really. She only asked whether I had been eating properly.\n\nAfter we hung up, I suddenly missed home. In the background while she spoke, I heard the familiar clatter of a pot lid.',
        tags: ['family', 'phone call', 'missing home'],
        location: 'Home',
      },
      ja: {
        title: '母の声',
        content:
          '母から電話が来た。大した用事ではなくて、最近ちゃんと食べているか、とだけ聞いてきた。\n\n切ったあと、急に家が恋しくなった。話している後ろで、鍋のふたが当たる懐かしい音がしていた。',
        tags: ['家族', '電話', '会いたい'],
        location: '家',
      },
    },
  },
  {
    key: 'slow-monday',
    offset: -8,
    time: '09:15',
    mood: 'tired',
    moodIntensity: 3,
    media: [],
    text: {
      'zh-CN': {
        title: '慢一点的周一',
        content: '周一早上像被按了慢放。泡了茶，还是觉得没睡够。允许自己今天只做最重要的事情。',
        tags: ['周一', '疲惫'],
        location: '家',
      },
      en: {
        title: 'A slow Monday',
        content:
          'Monday morning felt like it was playing at half speed. I made tea and still felt short of sleep. I am allowing myself to do only the most important things today.',
        tags: ['Monday', 'tired'],
        location: 'Home',
      },
      ja: {
        title: 'ゆっくりした月曜日',
        content:
          '月曜日の朝は、どこかスローモーションみたいだった。お茶を淹れても、まだ眠り足りない。今日は一番大事なことだけをしようと、自分に許した。',
        tags: ['月曜日', '疲れ'],
        location: '家',
      },
    },
  },
  {
    key: 'too-many-tabs',
    offset: -9,
    time: '23:05',
    mood: 'anxious',
    moodIntensity: 4,
    media: [],
    ai: {
      topics: { 'zh-CN': ['工作', '压力'], en: ['work', 'pressure'], ja: ['仕事', 'プレッシャー'] },
      suggestedMood: 'anxious',
    },
    text: {
      'zh-CN': {
        title: '打开太多标签页',
        content:
          '脑子里像同时打开了三十个标签页，每一页都在响。工作还没做完，明天的事情又挤了进来。\n\n关掉电脑以后，心跳还是很快。写下这些，先让它们从脑子里出来。',
        tags: ['工作', '焦虑', '夜晚'],
        location: '家',
      },
      en: {
        title: 'Too many tabs open',
        content:
          'My mind felt like thirty browser tabs were open at once, every one of them making a sound. Work was not finished, and tomorrow kept pushing its way in.\n\nEven after I closed the laptop, my heart was still fast. I am writing this down to move some of it out of my head.',
        tags: ['work', 'anxiety', 'night'],
        location: 'Home',
      },
      ja: {
        title: '開きすぎたタブ',
        content:
          '頭の中に三十個のタブが同時に開いているみたいで、どれも音を立てていた。仕事は終わっていないし、明日のことも割り込んでくる。\n\nパソコンを閉じても、心臓はまだ速い。これを書いて、少しだけ頭の外に出しておく。',
        tags: ['仕事', '不安', '夜'],
        location: '家',
      },
    },
  },
  {
    key: 'flowers-home',
    offset: -10,
    time: '17:45',
    mood: 'happy',
    moodIntensity: 4,
    favorite: true,
    media: ['flowers'],
    text: {
      'zh-CN': {
        title: '回家路上的花',
        content:
          '路边的小花开了，颜色没有那么张扬，却一簇一簇很认真。\n\n停下来拍了一张。最近总是赶路，差点忘了可以为一朵花停一下。',
        tags: ['花', '回家', '散步'],
        location: '梧桐路',
      },
      en: {
        title: 'Flowers on the way home',
        content:
          'The little flowers along the road have opened. They are not showy colours, but each cluster looks so earnest.\n\nI stopped to take a photo. I have been rushing lately, and almost forgot I am allowed to stop for a flower.',
        tags: ['flowers', 'home', 'walk'],
        location: 'Plane Tree Road',
      },
      ja: {
        title: '帰り道の花',
        content:
          '道端の小さな花が咲いていた。派手な色ではないけれど、どの花も一生懸命に咲いている。\n\n立ち止まって一枚撮った。最近はずっと急いでいて、花のために止まってもいいことを忘れかけていた。',
        tags: ['花', '帰り道', '散歩'],
        location: 'プラタナス通り',
      },
    },
  },
  {
    key: 'small-completion',
    offset: -12,
    time: '18:00',
    mood: 'excited',
    moodIntensity: 4,
    media: [],
    ai: {
      topics: { 'zh-CN': ['完成', '成长'], en: ['completion', 'growth'], ja: ['達成', '成長'] },
      suggestedMood: 'happy',
    },
    text: {
      'zh-CN': {
        title: '一个小小的完成',
        content:
          '拖了很久的一件事，今天终于做完了。没有想象中那么轰动，只是在关掉文档的那一刻，轻轻松了一口气。\n\n想为自己记一笔。',
        tags: ['完成', '成长'],
        location: '家',
      },
      en: {
        title: 'A small completion',
        content:
          'Something I had put off for a long time was finally finished today. It was not dramatic. I only let out a small breath when I closed the document.\n\nI want to note it down for myself.',
        tags: ['completion', 'growth'],
        location: 'Home',
      },
      ja: {
        title: '小さな完成',
        content:
          'ずっと先延ばしにしていたことが、今日やっと終わった。想像していたほど大げさではなく、文書を閉じたときに、そっと息をついただけ。\n\n自分のために、書いておきたい。',
        tags: ['達成', '成長'],
        location: '家',
      },
    },
  },
  {
    key: 'music-kitchen',
    offset: -14,
    time: '20:30',
    mood: 'happy',
    moodIntensity: 3,
    media: [],
    text: {
      'zh-CN': {
        title: '有音乐的晚饭',
        content: '一边做饭一边放歌，切菜的声音和旋律混在一起。一个人吃饭也可以很热闹。',
        tags: ['音乐', '晚饭', '独处'],
        location: '厨房',
      },
      en: {
        title: 'Dinner with music',
        content:
          'I played music while cooking. The sound of chopping blended into the melody. Dinner alone can feel full, too.',
        tags: ['music', 'dinner', 'alone'],
        location: 'Kitchen',
      },
      ja: {
        title: '音楽と夕食',
        content:
          '料理をしながら音楽を流した。包丁の音とメロディが混ざっていく。ひとりで食べる夕食も、にぎやかにできる。',
        tags: ['音楽', '夕食', 'ひとり'],
        location: 'キッチン',
      },
    },
  },
  {
    key: 'not-knowing',
    offset: -16,
    time: '08:20',
    mood: 'anxious',
    moodIntensity: 3,
    media: [],
    text: {
      'zh-CN': {
        title: '还不知道',
        content: '最近总在想接下来该怎么办。没有标准答案，也不确定自己真正想要什么。\n\n今天先不逼自己决定。只是承认：我还在路上。',
        tags: ['未来', '不确定'],
        location: '家',
      },
      en: {
        title: 'Not knowing yet',
        content:
          'I have been thinking about what comes next. There is no right answer, and I am not sure what I really want.\n\nToday I will not force a decision. I will just admit: I am still on the way.',
        tags: ['future', 'uncertainty'],
        location: 'Home',
      },
      ja: {
        title: 'まだわからない',
        content:
          '最近、これからどうするかをずっと考えている。正解もないし、自分が本当に何を望んでいるのかもわからない。\n\n今日は無理に決めない。ただ、まだ道の途中にいる、と認めておく。',
        tags: ['未来', '不確かさ'],
        location: '家',
      },
    },
  },
  {
    key: 'old-friend',
    offset: -18,
    time: '19:10',
    mood: 'grateful',
    moodIntensity: 4,
    media: [],
    ai: {
      topics: { 'zh-CN': ['朋友', '时间'], en: ['friendship', 'time'], ja: ['友だち', '時間'] },
      suggestedMood: 'grateful',
    },
    text: {
      'zh-CN': {
        title: '老朋友',
        content:
          '和一个认识十年的朋友吃饭。中间有很长时间没见，但坐下来以后，话题还是自然地接上了。\n\n离开时她说，你看起来比以前松一点了。我记住了这句话。',
        tags: ['朋友', '重逢'],
        location: '小馆子',
      },
      en: {
        title: 'An old friend',
        content:
          'I had dinner with a friend I have known for ten years. We had not met for a long time, but once we sat down, the conversation picked up naturally.\n\nAs we left, she said I looked a little more relaxed than before. I am keeping that sentence.',
        tags: ['friendship', 'reunion'],
        location: 'A small restaurant',
      },
      ja: {
        title: '昔の友だち',
        content:
          '十年の付き合いになる友だちとごはんを食べた。しばらく会っていなかったのに、座ったら自然に話がつながった。\n\n別れぎわに「前より少し肩の力が抜けたね」と言われた。その言葉を覚えておきたい。',
        tags: ['友だち', '再会'],
        location: '小さな店',
      },
    },
  },
  {
    key: 'year-ago',
    offset: 0,
    yearsAgo: true,
    time: '08:00',
    mood: 'calm',
    moodIntensity: 3,
    favorite: true,
    media: ['window'],
    text: {
      'zh-CN': {
        title: '去年的今天',
        content:
          '去年的今天也坐在这个窗边。那时候对未来有很多不确定，现在有些事情已经落了地，也有些还没有。\n\n想告诉那时候的自己：你已经在路上了。',
        tags: ['回顾', '窗边'],
        location: '家',
      },
      en: {
        title: 'A year ago today',
        content:
          'A year ago today I was sitting by this same window. So much about the future was uncertain then. Some things have settled since, and some have not.\n\nI want to tell the person I was then: you were already on your way.',
        tags: ['looking back', 'window'],
        location: 'Home',
      },
      ja: {
        title: '去年の今日',
        content:
          '去年の今日も、同じ窓辺に座っていた。あの頃は未来のことがたくさん不確かだった。今は決まったこともあれば、まだ決まっていないこともある。\n\nあの頃の自分に伝えたい。あなたはもう、道の上にいたよ、と。',
        tags: ['振り返り', '窓辺'],
        location: '家',
      },
    },
  },
];

const EXTRA_MOODS: Array<{
  offset: number;
  time: string;
  mood: MoodId;
  intensity: number;
  source: 'manual' | 'ai';
  note: Record<Locale, string>;
}> = [
  {
    offset: 0,
    time: '12:30',
    mood: 'calm',
    intensity: 3,
    source: 'manual',
    note: { 'zh-CN': '午后的片刻安静。', en: 'A quiet moment after lunch.', ja: 'お昼のあとの静かな時間。' },
  },
  {
    offset: -1,
    time: '08:20',
    mood: 'anxious',
    intensity: 2,
    source: 'manual',
    note: { 'zh-CN': '事情有点多，先记下来。', en: 'A lot on my mind. Recording it first.', ja: 'いろいろ考えてしまう。まずは記録。' },
  },
  {
    offset: -2,
    time: '16:00',
    mood: 'happy',
    intensity: 4,
    source: 'ai',
    note: {
      'zh-CN': 'AI 从散步记录里感受到的轻松，确认后记下。',
      en: 'Confirmed from an AI reflection on the walk.',
      ja: '散歩の記録からAIが感じた軽やかさを確認して記録。',
    },
  },
  {
    offset: -5,
    time: '07:50',
    mood: 'grateful',
    intensity: 4,
    source: 'manual',
    note: { 'zh-CN': '醒来看见阳光，心情很好。', en: 'Woke up to sunlight and felt glad.', ja: '目覚めたら陽が差していて、うれしかった。' },
  },
  {
    offset: -9,
    time: '22:10',
    mood: 'tired',
    intensity: 4,
    source: 'manual',
    note: { 'zh-CN': '工作之后只想安静。', en: 'After work I just wanted quiet.', ja: '仕事のあとは、ただ静かでいたかった。' },
  },
  {
    offset: -13,
    time: '19:40',
    mood: 'grateful',
    intensity: 3,
    source: 'manual',
    note: { 'zh-CN': '晚饭很好吃，谢谢今天。', en: 'Dinner was lovely. Thank you, today.', ja: '夕食がおいしかった。今日にありがとう。' },
  },
];

const AI_COPY = {
  'zh-CN': {
    withTopic: '关于「{topic}」，你写道：“{excerpt}” 这页记录，像给平常的一天留了一盏小灯。',
    noTopic: '你写下了这一天的片段：“{excerpt}” 愿意留下来，本身就很珍贵。',
    questions: [
      '现在再读这段文字，你想停留在哪一句？',
      '如果给这一天一个颜色，会是什么颜色？',
      '今天有什么感受，值得被再看见一次？',
    ],
    suggestions: '不必总结得很完整，让这些细节先在这里待一会儿。',
    keyEvent: '这一天被认真记下。',
  },
  en: {
    withTopic: 'Around {topic}, you wrote: “{excerpt}” This page is like a small lamp left on for an ordinary day.',
    noTopic: 'You kept a fragment of this day: “{excerpt}” Choosing to remember it already matters.',
    questions: [
      'Reading this again, which sentence would you like to stay in?',
      'If this day had a colour, what would it be?',
      'Which feeling from today deserves to be seen once more?',
    ],
    suggestions: 'It does not need to be complete. Let these details rest here for a while.',
    keyEvent: 'The day was noticed and kept.',
  },
  ja: {
    withTopic: '「{topic}」について、あなたはこう書きました：「{excerpt}」 このページは、普通の一日に残された小さな灯りのようです。',
    noTopic: 'この日の断片が残されています：「{excerpt}」 覚えておこうとしたこと自体が、大切です。',
    questions: [
      'もう一度読んで、どの一文に長くとどまりたいですか？',
      'この日に色をつけるなら、どんな色でしょう？',
      '今日のどんな気持ちを、もう一度見てあげたいですか？',
    ],
    suggestions: '完璧にまとめなくて大丈夫。この細部を、しばらくここに置いておきましょう。',
    keyEvent: 'この一日は、ちゃんと見つめられて残されました。',
  },
};

function resolveDiaryDate(offset: number, yearsAgo?: boolean): string {
  let key = addDaysKey(todayKey(), offset);
  if (yearsAgo) {
    const date = parseDateKey(key);
    date.setFullYear(date.getFullYear() - 1);
    key = toDateKey(date);
  }
  return key;
}

function makeAttachment(entryId: string, key: string, mediaKey: string, createdAt: string): MediaAttachment {
  const source = MEDIA_LIBRARY[mediaKey];
  return {
    id: createStableId('demo_media', `${entryId}_${mediaKey}`),
    type: source.type,
    localPath: source.path,
    thumbPath: source.thumb,
    width: source.width,
    height: source.height,
    durationSeconds: source.duration,
    sizeBytes: source.size,
    mimeType:
      source.type === 'photo' || source.type === 'handwriting'
        ? 'image/jpeg'
        : source.type === 'video'
          ? 'video/mp4'
          : 'audio/mpeg',
    createdAt,
  };
}

function makeAI(
  locale: Locale,
  template: DemoTemplate,
  entry: JournalEntry,
  index: number
): AIAnalysis | undefined {
  if (!template.ai) return undefined;
  const copy = AI_COPY[locale];
  const excerpt = truncate(entry.content.replace(/\s+/g, ' '), 90);
  const topics = template.ai.topics[locale];
  const summary = topics.length
    ? copy.withTopic.replace('{topic}', topics.join(locale === 'en' ? ', ' : '、')).replace('{excerpt}', excerpt)
    : copy.noTopic.replace('{excerpt}', excerpt);
  return {
    status: 'completed',
    summary,
    refinedText: entry.content,
    suggestedMood: template.ai.suggestedMood,
    topics,
    keyEvents: [copy.keyEvent],
    reflectionQuestions: [copy.questions[index % copy.questions.length], copy.questions[(index + 1) % copy.questions.length]],
    suggestions: [copy.suggestions],
    generatedAt: new Date(new Date(entry.diaryTime).getTime() + 60 * 60 * 1000).toISOString(),
    outdated: template.ai.outdated || false,
    language: locale,
  };
}

export interface DemoData {
  entries: JournalEntry[];
  moods: MoodRecord[];
}

/**
 * Builds deterministic demo content relative to today. Text is seeded in the
 * current interface language and then behaves like real diary content: changing
 * the interface language never rewrites it.
 */
export function buildDemoData(locale: Locale): DemoData {
  const entries: JournalEntry[] = [];
  const moods: MoodRecord[] = [];

  TEMPLATES.forEach((template, index) => {
    const entryId = `demo_${template.key}`;
    const diaryDate = resolveDiaryDate(template.offset, template.yearsAgo);
    const diaryTime = combineDateAndTime(diaryDate, template.time);
    const text = template.text[locale] || template.text['zh-CN'];
    const media = template.media.map((mediaKey) =>
      makeAttachment(entryId, mediaKey, mediaKey, diaryTime)
    );
    const entry: JournalEntry = {
      id: entryId,
      title: text.title,
      content: text.content,
      createdAt: diaryTime,
      updatedAt: diaryTime,
      diaryDate,
      diaryTime,
      media,
      mood: template.mood,
      moodSource: template.mood ? 'manual' : undefined,
      moodIntensity: template.moodIntensity,
      location: text.location,
      tags: text.tags,
      favorite: Boolean(template.favorite),
      deleted: Boolean(template.deleted),
      deletedAt: template.deleted
        ? new Date(Date.now() - 2 * 86400000).toISOString()
        : undefined,
    };
    entry.ai = makeAI(locale, template, entry, index);
    entries.push(entry);

    if (template.mood) {
      moods.push({
        id: createStableId('demo_mood', entryId),
        date: diaryDate,
        timestamp: diaryTime,
        mood: template.mood,
        intensity: template.moodIntensity || 3,
        source: 'manual',
        entryId,
        note: text.moodNote,
        createdAt: diaryTime,
        updatedAt: diaryTime,
      });
    }
  });

  EXTRA_MOODS.forEach((item, index) => {
    const date = addDaysKey(todayKey(), item.offset);
    const timestamp = combineDateAndTime(date, item.time);
    moods.push({
      id: createStableId('demo_checkin', `${item.offset}_${item.time}_${index}`),
      date,
      timestamp,
      mood: item.mood,
      intensity: item.intensity,
      source: item.source,
      note: item.note[locale],
      createdAt: timestamp,
      updatedAt: timestamp,
    });
  });

  return { entries, moods };
}
