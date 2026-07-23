// =============================================================
//  BACKGROUND.JS – CHỈ CHỨA CÁC SỰ KIỆN BACKGROUND
// =============================================================

chrome.runtime.onInstalled.addListener(() => {
    // Lưu dữ liệu mặc định
    chrome.storage.local.get('userData', (data) => {
        if (!data.userData) {
            chrome.storage.local.set({ userData: null });
        }
    });

    // Tạo context menu (chỉ 1 lần)
    chrome.contextMenus.create(
        {
            id: "humanTyping",
            title: "Paste by human (Ctrl+Shift+F)",
            contexts: ["editable"],
        },
        () => {}
    );
});

// Lắng nghe phím tắt toàn cục (nếu có)
chrome.commands.onCommand.addListener(async (command, tabs) => {
    console.log("Command received:", command);
    if (command === "open_extension") {
        // Mở popup (nếu muốn)
        // chrome.action.openPopup(); // Chrome MV3 dùng chrome.action
    }
    if (command === "humanTyping") {
        let queryOptions = { active: true, lastFocusedWindow: true };
        let [tab] = await chrome.tabs.query(queryOptions);
        // Gọi hàm typing (cần đảm bảo file public/human-typing.js tồn tại)
        chrome.scripting.executeScript({
            target: { tabId: tab.id, allFrames: true },
            files: ["public/human-typing.js"],
        });
    }
});

// Xử lý context menu click
chrome.contextMenus.onClicked.addListener(function (info, tab) {
    if (info.menuItemId === "humanTyping") {
        chrome.scripting.executeScript({
            target: { tabId: tab.id, allFrames: true },
            files: ["public/human-typing.js"],
        });
    }
});