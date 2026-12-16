chrome.action.onClicked.addListener(async (activeTab) => {
  const targetWindow = await chrome.windows.get(activeTab.windowId);
  if (targetWindow.type !== "normal") return;

  const allWindows = await chrome.windows.getAll({
    populate: true,
    windowTypes: ["normal"]
  });

  const tabsToMove = allWindows
    .filter((w) => w.id !== targetWindow.id && w.incognito === targetWindow.incognito)
    .flatMap((w) =>
      (w.tabs || [])
        .filter((t) => t.pinned && t.id !== undefined)
        .sort((a, b) => a.index - b.index)
    );

  if (tabsToMove.length === 0) return;

  const tabIds = tabsToMove.map((t) => t.id);

  await chrome.tabs.move(tabIds, { windowId: targetWindow.id, index: -1 });

  for (const id of tabIds) {
    await chrome.tabs.update(id, { pinned: true });
  }
});
