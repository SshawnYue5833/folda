// Navigation helper — keeps page paths in one place
export const Routes = {
  welcome: "/pages/welcome/index",
  diary: "/pages/diary/index",
  editor: "/pages/editor/index",
  detail: "/pages/detail/index",
  wellbeing: "/pages/wellbeing/index",
  insights: "/pages/insights/index",
  profile: "/pages/profile/index",
  settings: "/pages/settings/index",
  search: "/pages/search/index",
  trash: "/pages/trash/index",
};

export function goEditor(entryId?: string, date?: string): void {
  const q = entryId ? `id=${entryId}` : date ? `date=${date}` : "";
  wx.navigateTo({ url: q ? `${Routes.editor}?${q}` : Routes.editor });
}

export function goDetail(entryId: string): void {
  wx.navigateTo({ url: `${Routes.detail}?id=${entryId}` });
}
