import { getCurrentLocale, t } from '../../i18n/index';
import { Locale } from '../../models/index';
import { getPageThemeData, syncPageTheme } from '../../theme/index';

interface HandwritingUi {
  title: string;
  subtitle: string;
  hint: string;
  undo: string;
  clear: string;
  save: string;
  emptyError: string;
  saveFailed: string;
  cleared: string;
  saved: string;
  noUndo: string;
  pageLabel: string;
}

const INK = '#3f4a39';
const PAPER = '#fbf7ee';
const LINE_WIDTH = 5.5;

Page({
  data: {
    ...getPageThemeData(),
    locale: 'zh-CN' as Locale,
    ui: {} as HandwritingUi,
    canvasWidth: 330,
    canvasHeight: 400,
    hasStrokes: false,
    canUndo: false,
    saving: false,
  },

  onLoad() {
    this.setupUi(getCurrentLocale());
  },

  onShow() {
    syncPageTheme(this);
  },

  onReady() {
    const query = wx.createSelectorQuery();
    query
      .select('.canvas-wrap')
      .boundingClientRect((rect) => {
        if (!rect) return;
        this.canvasRect = rect as WechatMiniprogram.BoundingClientRectCallbackResult;
        this.setData(
          {
            canvasWidth: Math.max(200, Math.floor(rect.width)),
            canvasHeight: Math.max(260, Math.floor(rect.height)),
          },
          () => this.redraw()
        );
      })
      .exec();
  },

  setupUi(locale: Locale) {
    this.setData({
      locale,
      ui: {
        title: t('handwriting.title'),
        subtitle: t('handwriting.subtitle'),
        hint: t('handwriting.hint'),
        undo: t('handwriting.undo'),
        clear: t('handwriting.clear'),
        save: t('handwriting.save'),
        emptyError: t('handwriting.emptyError'),
        saveFailed: t('handwriting.saveFailed'),
        cleared: t('handwriting.cleared'),
        saved: t('handwriting.saved'),
        noUndo: t('handwriting.noUndo'),
        pageLabel: t('handwriting.pageLabel'),
      },
    });
  },

  getContext() {
    if (!this.ctx) {
      this.ctx = wx.createCanvasContext('foldaHandwriting', this);
      this.ctx.setLineCap('round');
      this.ctx.setLineJoin('round');
      this.ctx.setStrokeStyle(INK);
      this.ctx.setLineWidth(LINE_WIDTH);
    }
    return this.ctx;
  },

  redraw() {
    const ctx = this.getContext();
    ctx.setFillStyle(PAPER);
    ctx.fillRect(0, 0, this.data.canvasWidth, this.data.canvasHeight);
    const strokes = (this as any)._strokes || [];
    ctx.setStrokeStyle(INK);
    ctx.setLineWidth(LINE_WIDTH);
    ctx.setLineCap('round');
    ctx.setLineJoin('round');
    strokes.forEach((stroke: Array<{ x: number; y: number }>) => {
      if (!stroke.length) return;
      ctx.beginPath();
      ctx.moveTo(stroke[0].x, stroke[0].y);
      if (stroke.length === 1) {
        ctx.lineTo(stroke[0].x + 0.2, stroke[0].y + 0.2);
      } else {
        for (let index = 1; index < stroke.length; index += 1) {
          ctx.lineTo(stroke[index].x, stroke[index].y);
        }
      }
      ctx.stroke();
    });
    ctx.draw();
  },

  pointFromTouch(touch: any) {
    if (!touch) return null;
    if (typeof touch.x === 'number' && typeof touch.y === 'number') {
      return { x: touch.x, y: touch.y };
    }
    const rect = this.canvasRect || { left: 0, top: 0 };
    if (typeof touch.clientX === 'number' && typeof touch.clientY === 'number') {
      return { x: touch.clientX - rect.left, y: touch.clientY - rect.top };
    }
    return null;
  },

  onTouchStart(event: WechatMiniprogram.TouchEvent) {
    const point = this.pointFromTouch(event.touches && event.touches[0]);
    if (!point) return;
    const strokes = (this as any)._strokes || [];
    const current = [point];
    (this as any)._currentStroke = current;
    (this as any)._strokes = strokes;
    (this as any)._lastPoint = point;
    this.setData({ hasStrokes: true, canUndo: true });
  },

  onTouchMove(event: WechatMiniprogram.TouchEvent) {
    const current = (this as any)._currentStroke as Array<{ x: number; y: number }>;
    if (!current) return;
    const point = this.pointFromTouch(event.touches && event.touches[0]);
    if (!point) return;
    const last = (this as any)._lastPoint as { x: number; y: number };
    current.push(point);
    (this as any)._lastPoint = point;
    const ctx = this.getContext();
    ctx.setStrokeStyle(INK);
    ctx.setLineWidth(LINE_WIDTH);
    ctx.setLineCap('round');
    ctx.setLineJoin('round');
    ctx.beginPath();
    ctx.moveTo(last.x, last.y);
    ctx.lineTo(point.x, point.y);
    ctx.stroke();
    ctx.draw(true);
  },

  onTouchEnd() {
    const current = (this as any)._currentStroke as Array<{ x: number; y: number }>;
    if (current && current.length) {
      const strokes = (this as any)._strokes || [];
      strokes.push(current);
      (this as any)._strokes = strokes;
      this.setData({ canUndo: true, hasStrokes: true });
    }
    (this as any)._currentStroke = null;
    (this as any)._lastPoint = null;
  },

  onUndo() {
    const strokes = ((this as any)._strokes || []) as Array<Array<{ x: number; y: number }>>;
    if (!strokes.length) {
      wx.showToast({ title: this.data.ui.noUndo, icon: 'none' });
      return;
    }
    strokes.pop();
    (this as any)._strokes = strokes;
    (this as any)._currentStroke = null;
    this.setData({ hasStrokes: strokes.length > 0, canUndo: strokes.length > 0 });
    this.redraw();
  },

  onClear() {
    if (!this.data.hasStrokes) return;
    wx.showModal({
      title: t('handwriting.clearTitle'),
      content: t('handwriting.clearBody'),
      confirmText: t('common.clear'),
      cancelText: t('common.cancel'),
      success: (res) => {
        if (!res.confirm) return;
        (this as any)._strokes = [];
        (this as any)._currentStroke = null;
        (this as any)._lastPoint = null;
        this.setData({ hasStrokes: false, canUndo: false });
        this.redraw();
        wx.showToast({ title: this.data.ui.cleared, icon: 'none' });
      },
    });
  },

  onSave() {
    if (!this.data.hasStrokes || this.data.saving) {
      wx.showToast({ title: this.data.ui.emptyError, icon: 'none' });
      return;
    }
    this.setData({ saving: true });
    wx.canvasToTempFilePath(
      {
        canvasId: 'foldaHandwriting',
        x: 0,
        y: 0,
        width: this.data.canvasWidth,
        height: this.data.canvasHeight,
        destWidth: this.data.canvasWidth * 2,
        destHeight: this.data.canvasHeight * 2,
        fileType: 'png',
        quality: 1,
        success: (res) => {
          try {
            const channel = this.getOpenerEventChannel && this.getOpenerEventChannel();
            if (channel && channel.emit) {
              channel.emit('handwritingSaved', { tempFilePath: res.tempFilePath });
            }
            wx.showToast({ title: this.data.ui.saved, icon: 'success' });
            setTimeout(() => wx.navigateBack(), 360);
          } catch (error) {
            this.setData({ saving: false });
            wx.showToast({ title: this.data.ui.saveFailed, icon: 'none' });
          }
        },
        fail: () => {
          this.setData({ saving: false });
          wx.showToast({ title: this.data.ui.saveFailed, icon: 'none' });
        },
      },
      this
    );
  },
});
