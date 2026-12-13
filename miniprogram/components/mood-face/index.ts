// mood-face: renders one of 9 bold rounded line-art mood icons as inline SVG data URL.
export {};

Component({
  properties: {
    mood: { type: String, value: "neutral" },
    size: { type: Number, value: 64 }, // rpx
    label: { type: String, value: "" },
    color: { type: String, value: "" }, // override stroke color
  },
  data: { src: "" },
  observers: {
    "mood,color"(mood: string, color: string) {
      this.setData({ src: buildSvg(mood, color) });
    },
  },
  lifetimes: {
    attached() {
      this.setData({ src: buildSvg(this.data.mood, this.data.color) });
    },
  },
});

const FACES: Record<string, string> = {
  happy: '<circle cx="24" cy="26" r="16"/><path d="M17 29c1.8 3 4.2 4.5 7 4.5s5.2-1.5 7-4.5"/><path d="M16.5 19.5c1.2-1.6 3.3-1.6 4.5 0M27 19.5c1.2-1.6 3.3-1.6 4.5 0"/>',
  excited: '<circle cx="24" cy="26" r="16"/><path d="M16 29c1.5 4 4.5 6 8 6s6.5-2 8-6z"/><path d="M15 17.5l5 2.5M33 17.5l-5 2.5"/><path d="M17.5 22.5c1-1.4 2.8-1.4 3.8 0M26.7 22.5c1-1.4 2.8-1.4 3.8 0"/>',
  calm: '<circle cx="24" cy="26" r="16"/><path d="M19 31c2.5 1.8 7.5 1.8 10 0"/><path d="M16.5 20.5c1.4-1.2 3.6-1.2 5 0M26.5 20.5c1.4-1.2 3.6-1.2 5 0"/>',
  grateful: '<path d="M24 40s-14-8.6-14-19a8 8 0 0 1 14-5.2A8 8 0 0 1 38 21c0 10.4-14 19-14 19z"/>',
  neutral: '<circle cx="24" cy="26" r="16"/><path d="M18.5 30.5h11"/><path d="M16.5 21.5h5M26.5 21.5h5"/>',
  tired: '<circle cx="24" cy="26" r="16"/><path d="M17 20c1.6 1.4 3.4 1.4 5 0M26 20c1.6 1.4 3.4 1.4 5 0"/><path d="M19 31c2 1 8 1 10 0"/><path d="M33.5 15.5l2-2"/>',
  anxious: '<circle cx="24" cy="26" r="16"/><path d="M17.5 32c3-2.5 10-2.5 13 0"/><path d="M15.5 19.5l5.5 2.5M32.5 19.5L27 22"/><path d="M20.5 25l2 2M27.5 25l-2 2"/>',
  sad: '<circle cx="24" cy="26" r="16"/><path d="M17.5 33c2.5-3.5 10.5-3.5 13 0"/><path d="M16.5 21.5l4.5 1.5M31.5 21.5L27 23"/>',
  frustrated: '<circle cx="24" cy="26" r="16"/><path d="M18 31.5h12"/><path d="M15.5 19l6 3.5M32.5 19l-6 3.5"/><path d="M20.5 25.5l3 3M27.5 25.5l-3 3"/>',
};

function buildSvg(mood: string, color: string): string {
  const ink = color || "#202633";
  const face = FACES[mood] || FACES.neutral;
  const raw = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" fill="none" stroke="${ink}" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round">${face}</svg>`;
  return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(raw);
}
