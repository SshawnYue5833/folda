import { getCurrentLocale, moodLabel } from '../../i18n/index';
import { MOOD_IDS, MoodId } from '../../models/index';

Component({
  options: {
    addGlobalClass: true,
  },
  properties: {
    value: { type: String, value: '' },
    compact: { type: Boolean, value: false },
  },
  data: {
    moods: [] as Array<{ id: MoodId; label: string; selected: boolean; a11y: string }>,
    selected: '',
  },
  observers: {
    value(value: string) {
      this.applySelection(value);
    },
  },
  lifetimes: {
    attached() {
      this.buildMoods(this.data.value as string);
    },
  },
  pageLifetimes: {
    show() {
      this.buildMoods((this.data.selected as string) || (this.data.value as string));
    },
  },
  methods: {
    buildMoods(selected: string) {
      const locale = getCurrentLocale();
      this.setData({
        selected: selected || '',
        moods: MOOD_IDS.map((id) => ({
          id,
          label: moodLabel(id, locale),
          selected: id === selected,
          a11y: moodLabel(id, locale),
        })),
      });
    },
    applySelection(value: string) {
      const moods = (this.data.moods as Array<{ id: MoodId; selected: boolean }>).map((item) => ({
        ...item,
        selected: item.id === value,
      }));
      this.setData({ selected: value || '', moods });
    },
    selectMood(event: WechatMiniprogram.TouchEvent) {
      const mood = event.currentTarget.dataset.mood as MoodId;
      if (!mood) return;
      const moods = (this.data.moods as Array<{ id: MoodId; selected: boolean }>).map((item) => ({
        ...item,
        selected: item.id === mood,
      }));
      this.setData({ selected: mood, moods });
      if (wx.vibrateShort) {
        try {
          wx.vibrateShort({ type: 'light' });
        } catch (error) {
          // Haptics are optional.
        }
      }
      this.triggerEvent('change', { mood });
    },
  },
});
