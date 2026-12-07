import { container } from '../../services/container';
import { getCurrentLocale, t } from '../../i18n/index';
import { CompanionMessage, Locale } from '../../models/index';
import { createId } from '../../utils/id';
import { STORAGE_KEYS, readStorage, removeStorage, writeStorage } from '../../services/storage';
import { getPageThemeData, syncPageTheme } from '../../theme/index';

interface CompanionUi {
  title: string;
  subtitle: string;
  placeholder: string;
  send: string;
  typing: string;
  disclaimer: string;
  demoNotice: string;
  clear: string;
  error: string;
}

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  isUser: boolean;
}

Page({
  data: {
    ...getPageThemeData(),
    locale: 'zh-CN' as Locale,
    ui: {} as CompanionUi,
    messages: [] as ChatMessage[],
    input: '',
    typing: false,
    scrollIntoView: '',
    quickPrompts: [] as string[],
    canSend: false,
  },

  onLoad() {
    if (!container.auth.getCurrentUser() && container.auth.isLoggedOut()) {
      wx.reLaunch({ url: '/pages/welcome/index' });
      return;
    }
    const locale = getCurrentLocale();
    this.setupUi(locale);
    this.loadConversation(locale);
  },

  onShow() {
    syncPageTheme(this);
    const locale = getCurrentLocale();
    if (locale !== this.data.locale) {
      this.setupUi(locale);
      this.scrollToBottom();
    }
  },

  setupUi(locale: Locale) {
    const ui: CompanionUi = {
      title: t('companion.title'),
      subtitle: t('companion.subtitle'),
      placeholder: t('companion.placeholder'),
      send: t('companion.send'),
      typing: t('companion.typing'),
      disclaimer: t('companion.disclaimer'),
      demoNotice: t('companion.demoNotice'),
      clear: t('companion.clear'),
      error: t('companion.error'),
    };
    this.setData({
      locale,
      ui,
      quickPrompts: [t('companion.quick1'), t('companion.quick2'), t('companion.quick3')],
    });
  },

  loadConversation(locale: Locale) {
    const stored = readStorage<CompanionMessage[]>(STORAGE_KEYS.companion, []);
    let conversation = Array.isArray(stored) ? stored : [];
    if (!conversation.length) {
      conversation = [
        {
          id: createId('chat'),
          role: 'assistant',
          text: t('companion.greeting'),
          createdAt: new Date().toISOString(),
        },
      ];
      writeStorage(STORAGE_KEYS.companion, conversation);
    }
    this.applyMessages(conversation);
  },

  applyMessages(conversation: CompanionMessage[], scroll = true) {
    const messages: ChatMessage[] = conversation.slice(-80).map((message) => ({
      id: message.id,
      role: message.role,
      text: message.text,
      isUser: message.role === 'user',
    }));
    this.setData({ messages }, () => {
      if (scroll) this.scrollToBottom();
    });
  },

  scrollToBottom() {
    const messages = this.data.messages as ChatMessage[];
    const last = messages[messages.length - 1];
    if (!last) return;
    setTimeout(() => this.setData({ scrollIntoView: `msg-${last.id}` }), 60);
  },

  onInput(event: WechatMiniprogram.Input) {
    const value = event.detail.value;
    this.setData({ input: value, canSend: Boolean(value.trim()) });
  },

  onConfirm(event: WechatMiniprogram.Input) {
    const value = String(event.detail.value || this.data.input || '').trim();
    if (value) this.sendMessage(value);
  },

  onSend() {
    const value = String(this.data.input || '').trim();
    if (value) this.sendMessage(value);
  },

  onQuickPrompt(event: WechatMiniprogram.TouchEvent) {
    const text = event.currentTarget.dataset.text as string;
    if (text) this.sendMessage(text);
  },

  async sendMessage(rawText: string) {
    if (this.data.typing) return;
    const text = String(rawText || '').trim();
    if (!text) return;
    const stored = readStorage<CompanionMessage[]>(STORAGE_KEYS.companion, []);
    const conversation: CompanionMessage[] = Array.isArray(stored) ? stored : [];
    const userMessage: CompanionMessage = {
      id: createId('msg'),
      role: 'user',
      text,
      createdAt: new Date().toISOString(),
    };
    conversation.push(userMessage);
    writeStorage(STORAGE_KEYS.companion, conversation);
    this.applyMessages(conversation);
    this.setData({ input: '', canSend: false, typing: true });
    try {
      const reply = await container.ai.companionReply(text, this.data.locale as Locale, conversation);
      const assistantMessage: CompanionMessage = {
        id: createId('msg'),
        role: 'assistant',
        text: reply,
        createdAt: new Date().toISOString(),
      };
      conversation.push(assistantMessage);
      writeStorage(STORAGE_KEYS.companion, conversation);
      this.setData({ typing: false });
      this.applyMessages(conversation);
    } catch (error) {
      this.setData({ typing: false });
      wx.showToast({ title: this.data.ui.error, icon: 'none' });
    }
  },

  onClear() {
    wx.showModal({
      title: t('companion.clearTitle'),
      content: t('companion.clearBody'),
      confirmText: t('companion.clear'),
      confirmColor: '#B46455',
      cancelText: t('common.cancel'),
      success: (res) => {
        if (!res.confirm) return;
        removeStorage(STORAGE_KEYS.companion);
        const conversation: CompanionMessage[] = [
          {
            id: createId('chat'),
            role: 'assistant',
            text: t('companion.greeting'),
            createdAt: new Date().toISOString(),
          },
        ];
        writeStorage(STORAGE_KEYS.companion, conversation);
        this.applyMessages(conversation);
        wx.showToast({ title: t('companion.cleared'), icon: 'success' });
      },
    });
  },
});
