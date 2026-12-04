export const TAB_ROUTES = {
  diary: '/pages/diary/index',
  wellbeing: '/pages/wellbeing/index',
  insights: '/pages/insights/index',
  profile: '/pages/profile/index',
} as const;

export type TabRoute = (typeof TAB_ROUTES)[keyof typeof TAB_ROUTES];

export function openEditor(dateKey: string, prompt?: string): void {
  let url = `/pages/editor/index?date=${dateKey}`;
  if (prompt) url += `&prompt=${encodeURIComponent(prompt)}`;
  wx.navigateTo({ url });
}

export function openEditorForEntry(id: string): void {
  wx.navigateTo({ url: `/pages/editor/index?id=${id}` });
}

export function openEntry(id: string): void {
  wx.navigateTo({ url: `/pages/detail/index?id=${id}` });
}

export function openSearch(): void {
  wx.navigateTo({ url: '/pages/search/index' });
}

export function openTrash(): void {
  wx.navigateTo({ url: '/pages/trash/index' });
}

export function openSettings(): void {
  wx.navigateTo({ url: '/pages/settings/index' });
}

export function openStorage(): void {
  wx.navigateTo({ url: '/pages/storage/index' });
}

export function openPrivacy(): void {
  wx.navigateTo({ url: '/pages/privacy/index' });
}

export function openCompanion(): void {
  wx.navigateTo({ url: '/pages/companion/index' });
}

export function openHandwriting(): void {
  wx.navigateTo({ url: '/pages/handwriting/index' });
}

export function switchTab(route: TabRoute): void {
  wx.switchTab({ url: route });
}

export function safeBack(fallback: TabRoute = TAB_ROUTES.diary): void {
  const pages = getCurrentPages();
  if (pages.length > 1) {
    wx.navigateBack();
  } else {
    switchTab(fallback);
  }
}

export function goWelcome(): void {
  wx.reLaunch({ url: '/pages/welcome/index' });
}

export function goDiary(): void {
  wx.switchTab({ url: TAB_ROUTES.diary });
}
