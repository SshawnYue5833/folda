import { t } from '../../i18n/index';
import { getActiveTheme, getThemeDefinition } from '../../theme/index';
import { formatDuration } from '../../utils/dates';

Component({
  options: {
    addGlobalClass: true,
  },
  properties: {
    src: { type: String, value: '' },
    duration: { type: Number, value: 0 },
    label: { type: String, value: '' },
  },
  data: {
    playing: false,
    current: 0,
    total: 0,
    currentLabel: '0:00',
    totalLabel: '0:00',
    error: false,
    themeAccent: 'sage',
    accentColor: '#5F7447',
    washColor: '#E3E7D9',
    playLabel: 'Play',
    pauseLabel: 'Pause',
    unavailableLabel: 'File unavailable',
  },
  lifetimes: {
    attached() {
      this.setData({
        playLabel: t('common.open'),
        pauseLabel: t('editor.recordingPause'),
        unavailableLabel: t('common.fileUnavailable'),
        themeAccent: getActiveTheme(),
        accentColor: getThemeDefinition(getActiveTheme()).deep,
        washColor: getThemeDefinition(getActiveTheme()).wash,
      });
      this.initialise();
    },
    detached() {
      this.dispose();
    },
  },
  pageLifetimes: {
    hide() {
      this.pause();
    },
    show() {
      this.setData({
        playLabel: t('common.open'),
        pauseLabel: t('editor.recordingPause'),
        unavailableLabel: t('common.fileUnavailable'),
        themeAccent: getActiveTheme(),
        accentColor: getThemeDefinition(getActiveTheme()).deep,
        washColor: getThemeDefinition(getActiveTheme()).wash,
      });
    },
  },
  methods: {
    initialise() {
      if (this.audioContext || !this.data.src) return;
      const context = wx.createInnerAudioContext();
      this.audioContext = context;
      context.src = this.data.src;
      context.autoplay = false;
      const duration = Number(this.data.duration) || 0;
      if (duration > 0) {
        this.setData({ total: duration, totalLabel: formatDuration(duration) });
      }
      context.onPlay(() => this.setData({ playing: true }));
      context.onPause(() => this.setData({ playing: false }));
      context.onStop(() => this.setData({ playing: false, current: 0, currentLabel: '0:00' }));
      context.onEnded(() => {
        this.setData({ playing: false, current: 0, currentLabel: '0:00' });
        if (context) context.seek(0);
      });
      context.onCanplay(() => {
        const total = Number(context.duration) || Number(this.data.duration) || 0;
        if (total > 0) {
          this.setData({ total, totalLabel: formatDuration(total) });
        }
      });
      context.onTimeUpdate(() => {
        const current = Number(context.currentTime) || 0;
        const total = Number(context.duration) || Number(this.data.total) || 0;
        this.setData({
          current,
          currentLabel: formatDuration(current),
          total,
          totalLabel: formatDuration(total),
        });
      });
      context.onError(() => {
        this.setData({ playing: false, error: true });
      });
      try {
        context.onWaiting(() => undefined);
      } catch (error) {
        // Older base libraries may not expose waiting events.
      }
    },
    toggle() {
      if (this.data.error) return;
      if (!this.audioContext) this.initialise();
      const context = this.audioContext;
      if (!context) return;
      if (this.data.playing) {
        context.pause();
      } else {
        context.play();
      }
    },
    pause() {
      if (this.audioContext && this.data.playing) {
        this.audioContext.pause();
      }
    },
    onSeek(event: WechatMiniprogram.SliderChange) {
      if (!this.audioContext || this.data.error) return;
      const value = Number(event.detail.value) || 0;
      this.audioContext.seek(value);
      this.setData({ current: value, currentLabel: formatDuration(value) });
    },
    dispose() {
      if (!this.audioContext) return;
      try {
        this.audioContext.stop();
        this.audioContext.destroy();
      } catch (error) {
        // Ignore teardown errors from old audio contexts.
      }
      this.audioContext = null;
    },
  },
});
