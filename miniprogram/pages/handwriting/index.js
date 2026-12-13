"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
// handwriting: simple canvas drawing — clear, undo, save as image to temp path
const index_1 = require("../../i18n/index");
Page({
    data: {
        t: {},
        canUndo: false,
        canvasW: 0,
        canvasH: 0,
    },
    onLoad() {
        this.setData({ t: (0, index_1.t)() });
        this._strokes = [];
        this._drawing = false;
    },
    onReady() {
        const query = wx.createSelectorQuery().in(this);
        query
            .select("#hc")
            .fields({ node: true, size: true })
            .exec((res) => {
            const { node, width, height } = res[0];
            const dpr = wx.getWindowInfo ? wx.getWindowInfo().pixelRatio : 2;
            node.width = width * dpr;
            node.height = height * dpr;
            const ctx = node.getContext("2d");
            ctx.scale(dpr, dpr);
            this._canvas = node;
            this._ctx = ctx;
            this.setData({ canvasW: width, canvasH: height });
            ctx.lineWidth = 3;
            ctx.lineCap = "round";
            ctx.lineJoin = "round";
            ctx.strokeStyle = "#1E1E1E";
        });
    },
    start(e) {
        if (!this._ctx)
            return;
        this._drawing = true;
        const { x, y } = e.touches[0];
        const pt = { x: x - this._canvas.offsetLeft, y: y - this._canvas.offsetTop };
        this._cur = {
            points: [pt],
            color: "#1E1E1E",
            width: 3,
        };
        this._strokes.push(this._cur);
    },
    move(e) {
        if (!this._drawing || !this._ctx)
            return;
        const { x, y } = e.touches[0];
        const pts = this._cur.points;
        const prev = pts[pts.length - 1];
        const pt = { x: x - this._canvas.offsetLeft, y: y - this._canvas.offsetTop };
        pts.push(pt);
        this._ctx.beginPath();
        this._ctx.moveTo(prev.x, prev.y);
        this._ctx.lineTo(pt.x, pt.y);
        this._ctx.stroke();
        this.setData({ canUndo: true });
    },
    end() {
        this._drawing = false;
    },
    redraw() {
        const ctx = this._ctx;
        if (!ctx)
            return;
        ctx.clearRect(0, 0, this.data.canvasW, this.data.canvasH);
        for (const s of this._strokes) {
            ctx.beginPath();
            ctx.strokeStyle = s.color;
            ctx.lineWidth = s.width;
            s.points.forEach((p, i) => {
                if (i === 0)
                    ctx.moveTo(p.x, p.y);
                else
                    ctx.lineTo(p.x, p.y);
            });
            ctx.stroke();
        }
    },
    undo() {
        if (!this._strokes.length)
            return;
        this._strokes.pop();
        this.redraw();
        this.setData({ canUndo: this._strokes.length > 0 });
    },
    clear() {
        this._strokes = [];
        const ctx = this._ctx;
        if (ctx)
            ctx.clearRect(0, 0, this.data.canvasW, this.data.canvasH);
        this.setData({ canUndo: false });
    },
    save() {
        if (!this._canvas)
            return;
        wx.canvasToTempFilePath({
            canvas: this._canvas,
            success: (res) => {
                // channel handlers were registered by the editor's navigateTo({events})
                const ch = wx.getOpenerEventChannel();
                if (ch && ch.emit)
                    ch.emit("handwritingDone", res.tempFilePath);
                wx.navigateBack();
            },
            fail: () => {
                wx.showToast({ title: (0, index_1.t)().mediaSaveFailed, icon: "none" });
            },
        });
    },
});
