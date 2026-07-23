// =============================================================
//  POPUP.JS – DOMIKING V4.3.10 (CAPTCHA FIX + SỬA LỖI)
// =============================================================

// --------------------- PHẦN 1: KEY & KHỞI TẠO ---------------------
document.addEventListener("DOMContentLoaded", function () {
    const savedKey = localStorage.getItem("accessKey");
    if (savedKey) verifyKey(savedKey, false);

    document.getElementById("goButton").addEventListener("click", checkKey);
    document.getElementById("resetKey").addEventListener("click", resetKey);
    document.getElementById("keyInput").addEventListener("keypress", function (e) {
        if (e.key === "Enter") checkKey();
    });

    // ------------------ PHÍM TẮT ------------------
    document.addEventListener("keydown", function (event) {
        if (event.ctrlKey && event.shiftKey && event.key === "A") {
            event.preventDefault();
            let btn = document.getElementById("fillForm");
            if (btn) btn.click();
        }
        if (event.ctrlKey && event.shiftKey && event.key === "S") {
            event.preventDefault();
            let btn = document.getElementById("addPassword");
            if (btn) btn.click();
        }
        if (event.ctrlKey && event.shiftKey && event.key === "Z") {
            event.preventDefault();
            let btn = document.getElementById("fillFormMB66");
            if (btn) btn.click();
        }
        if (event.ctrlKey && event.shiftKey && event.key === "D") {
            event.preventDefault();
            let btn = document.getElementById("fillFormBank");
            if (btn) btn.click();
        }
    });

    // ------------------ CÁC NÚT KHÁC ------------------
    document.getElementById('addPassword').addEventListener('click', function () {
    chrome.tabs.query({ active: true, currentWindow: true }, function (tabs) {
        chrome.storage.local.get(["formData"], function (result) {
            if (result.formData) {
                let data = result.formData.split('|');
                let password = data[6]; // Mật khẩu rút từ data[6]
                if (!password) {
                    alert('Không tìm thấy mật khẩu rút trong dữ liệu!');
                    return;
                }
                chrome.scripting.executeScript({
                    target: { tabId: tabs[0].id },
                    args: [password],
                    func: (pass) => {
                        function setValue(element, value) {
                            if (!element) return;
                            element.removeAttribute("disabled");
                            element.removeAttribute("readonly");
                            element.value = value;
                            element.dispatchEvent(new Event('input', { bubbles: true }));
                            element.dispatchEvent(new Event('change', { bubbles: true }));
                        }
                        // Mobile
                        setValue(document.querySelector("input[formcontrolname='newPassword']"), pass);
                        setValue(document.querySelector("input[formcontrolname='confirm']"), pass);
                        // PC
                        setValue(document.querySelector("input[ng-model=\"$ctrl.viewModel.moneyPasswordForm.newPassword.value\"]"), pass);
                        setValue(document.querySelector("input[ng-model=\"$ctrl.viewModel.moneyPasswordForm.confirmPassword.value\"]"), pass);
                        // Tự bấm submit
                        setTimeout(() => {
                            const submitBtn = document.querySelector('button.btn-primary, button.btn-default, button[type="submit"]');
                            if (submitBtn) {
                                submitBtn.removeAttribute("disabled");
                                submitBtn.click();
                            }
                        }, 1000);
                    }
                });
            } else {
                alert('Chưa có dữ liệu formData! Hãy lưu dữ liệu trước.');
            }
        });
    });
});
    document.getElementById("fillFormBank").addEventListener("click", function () {
        console.log("Thêm thông tin STK và City");
    });

    // ------------------ TAB KIỂU GIAO DIỆN ------------------
    const btnA = document.getElementById("btnA");
    const btnB = document.getElementById("btnB");

    btnA.addEventListener("click", function () {
        saveAndShow("A");
    });
    btnB.addEventListener("click", function () {
        saveAndShow("B");
    });

    function saveAndShow(side) {
        chrome.storage.local.set({ selectedSide: side }, function () {
            showContent(side);
        });
    }

    function showContent(side) {
        document.getElementById("content").style.display = "none";
        document.getElementById("contentA").style.display = "none";
        document.getElementById("contentB").style.display = "none";
        if (side === "A") {
            document.getElementById("contentA").style.display = "block";
        } else {
            document.getElementById("contentB").style.display = "block";
        }
    }

    chrome.storage.local.get("selectedSide", function (data) {
        if (data.selectedSide) showContent(data.selectedSide);
    });

    // ------------------ LƯU/ĐỌC DATA ------------------
    chrome.storage.local.get("formData", function (result) {
        if (result.formData) {
            document.getElementById("dataInput").value = result.formData;
            displayFormattedData(result.formData);
        }
    });

    document.getElementById("saveData").addEventListener("click", function () {
        let data = document.getElementById("dataInput").value;
        chrome.storage.local.set({ formData: data }, function () {
            displayFormattedData(data);
            let noti = document.getElementById("notification");
            noti.style.display = "block";
            setTimeout(() => (noti.style.display = "none"), 3000);
        });
    });

    // ------------------ NÚT DÁN DATA ------------------
    document.getElementById("pasteButton").addEventListener("click", async () => {
        try {
            const text = await navigator.clipboard.readText();
            document.getElementById("dataInput").value = text;
        } catch (err) {
            console.error("Không thể dán nội dung:", err);
        }
    });

    // ------------------ NÚT FILL FORM ------------------
    document.getElementById("fillForm").addEventListener("click", function () {
        chrome.tabs.query({ active: true, currentWindow: true }, function (tabs) {
            chrome.scripting.executeScript({ target: { tabId: tabs[0].id }, function: fillForm });
        });
    });
    document.getElementById("fillFormMB66").addEventListener("click", function () {
        chrome.tabs.query({ active: true, currentWindow: true }, function (tabs) {
            chrome.scripting.executeScript({ target: { tabId: tabs[0].id }, function: fillForm });
        });
    });
    document.getElementById("fillFormBank").addEventListener("click", function () {
        chrome.tabs.query({ active: true, currentWindow: true }, function (tabs) {
            chrome.scripting.executeScript({ target: { tabId: tabs[0].id }, function: fillFormBank });
        });
    });

    // ------------------ NÚT CHUYỂN TRANG LINK ------------------
    document.getElementById("goLinkPass").addEventListener("click", () => {
        chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
            const tabId = tabs[0].id;
            chrome.scripting.executeScript({
                target: { tabId: tabId },
                func: () => {
                    const origin = window.location.origin;
                    setTimeout(() => { window.location.href = origin + "/Account/ChangeMoneyPassword"; }, 1000);
                }
            });
        });
    });
    document.getElementById("goLinkBank").addEventListener("click", () => {
        chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
            const tabId = tabs[0].id;
            chrome.scripting.executeScript({
                target: { tabId: tabId },
                func: () => {
                    const origin = window.location.origin;
                    setTimeout(() => { window.location.href = origin + "/Financial?tab=3"; }, 1000);
                }
            });
        });
    });
    document.getElementById("goLinkNap").addEventListener("click", () => {
        chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
            const tabId = tabs[0].id;
            chrome.scripting.executeScript({
                target: { tabId: tabId },
                func: () => {
                    const origin = window.location.origin;
                    setTimeout(() => { window.location.href = origin + "/Financial?tab=1"; }, 1000);
                }
            });
        });
    });

    // ------------------ TAB CHUYỂN ------------------
    document.getElementById("btn1").addEventListener("click", () => openTab("tab1"));
    document.getElementById("btn2").addEventListener("click", () => openTab("tab2"));
    document.getElementById("btn3").addEventListener("click", () => openTab("tab3"));

    function openTab(tabId) {
        document.getElementById("tab1").style.display = "none";
        document.getElementById("tab2").style.display = "none";
        document.getElementById("tab3").style.display = "none";
        document.getElementById(tabId).style.display = "block";
    }

    // ------------------ IP & DOMAIN ------------------
    fetch("https://api.ipify.org?format=json")
        .then((r) => r.json())
        .then((data) => {
            document.getElementById("ip-display").textContent = data.ip;
        })
        .catch(() => {
            document.getElementById("ip-display").textContent = "Không thể lấy IP";
        });

    chrome.tabs.query({ active: true, currentWindow: true }, function (tabs) {
        let domain = new URL(tabs[0].url).origin;
        let linkElement = document.getElementById("domainLink");
        linkElement.href = domain;
        linkElement.textContent = domain;
    });

    // ------------------ PASTE KEY FREE ------------------
    document.getElementById("pasteKeyButton").addEventListener("click", () => {
        document.getElementById("keyInput").value = "domiking";
    });

    // ------------------ TOGGLE HIỆN/ẨN DATA ------------------
    document.getElementById("toggleButton").addEventListener("click", function () {
        let el = document.getElementById("displayData");
        el.style.display = el.style.display === "none" ? "block" : "none";
    });

    // ------------------ MỞ SHORTCUT ------------------
    document.getElementById("openShortcutsBtn").addEventListener("click", function () {
        alert(
            'Bạn đang mở "chrome://extensions/shortcuts" trong thanh địa chỉ để chỉnh sửa phím tắt.\n\n' +
            'Bước 2. Tìm tiện ích mở rộng bạn muốn thiết lập phím tắt.\n' +
            'Bước 3. Nhấp vào ô "Nhấn tổ hợp phím" (Press shortcut).\n' +
            'Bước 4. Nhấn tổ hợp phím bạn muốn dùng (ví dụ: Ctrl + X).\n' +
            'Bước 5. Lưu lại thiết lập và kiểm tra.'
        );
        chrome.tabs.create({ url: "chrome://extensions/shortcuts" });
    });
    document.getElementById("openShortcutsBtn2").addEventListener("click", function () {
        alert(
            'Bạn đang mở "chrome://extensions/shortcuts" trong thanh địa chỉ để chỉnh sửa phím tắt.\n\n' +
            'Bước 2. Tìm tiện ích mở rộng bạn muốn thiết lập phím tắt.\n' +
            'Bước 3. Nhấp vào ô "Nhấn tổ hợp phím" (Press shortcut).\n' +
            'Bước 4. Nhấn tổ hợp phím bạn muốn dùng (ví dụ: Ctrl + X).\n' +
            'Bước 5. Lưu lại thiết lập và kiểm tra.'
        );
        chrome.tabs.create({ url: "chrome://extensions/shortcuts" });
    });

    // ------------------ NÚT GIẢI CAPTCHA (GÁN SỰ KIỆN) ------------------
    const mapBtn = {
        btnGiaiJunV1: "JunV1",
        btnGiai78Win: "78WIN",
        btnGiaiQQ88: "QQ88",
        btnGiaiHi88: "Hi88",
    };
    for (const [id, web] of Object.entries(mapBtn)) {
        const btn = document.getElementById(id);
        if (btn) {
            btn.onclick = function () {
                catGiaiCaptcha(web);
            };
            console.log("✅ Đã gán nút giải:", id);
        } else {
            console.warn("❌ Không tìm thấy nút:", id);
        }
    }

    // ------------------ LOAD JSON (FIX appendChild) ------------------
    const sources = [
        { url: "https://csdl.smsbet.top/dulieudata.json", containerId: "content1" },
        { url: "https://csdl.smsbet.top/datanhacai.json", containerId: "content2" },
    ];
    sources.forEach((source) => {
        fetch(source.url)
            .then((response) => {
                if (!response.ok) throw new Error(`Lỗi tải ${source.url}: ${response.statusText}`);
                return response.json();
            })
            .then((data) => {
                let contentDiv = document.getElementById(source.containerId);
                if (!contentDiv) {
                    console.warn(`⚠️ Container ${source.containerId} không tồn tại, bỏ qua.`);
                    return;
                }
                if (!Array.isArray(data)) {
                    console.error(`Lỗi: JSON không phải mảng - ${source.url}`);
                    return;
                }
                let fragment = document.createDocumentFragment();
                data.forEach((item) => {
                    if (item.noidung && item.link) {
                        let anchor = document.createElement("a");
                        anchor.href = item.link;
                        anchor.className = "button";
                        anchor.target = "_blank";
                        anchor.textContent = item.noidung;
                        fragment.appendChild(anchor);
                    } else {
                        console.error('Lỗi: Thiếu "noidung" hoặc "link"', item);
                    }
                });
                contentDiv.appendChild(fragment);
            })
            .catch((error) => console.error("Lỗi:", error));
    });
});

// =============================================================
//  HÀM CHÍNH – CHECK KEY, RESET KEY, SHOW/HIDE
// =============================================================
function checkKey() {
    const inputKey = document.getElementById("keyInput").value.trim();
    if (!inputKey) {
        showError("Vui lòng nhập key!");
        return;
    }
    verifyKey(inputKey, true);
}

function verifyKey(key, save) {
    const apiUrl = `https://baomat.yn.lt/?key=${key}`;
    fetch(apiUrl)
        .then((response) => response.json())
        .then((data) => {
            if (data.valid) {
                if (save) localStorage.setItem("accessKey", key);
                showMainContent();
            } else {
                showError("Key không hợp lệ. Vui lòng thử lại!");
                localStorage.removeItem("accessKey");
                showKeyInput();
            }
        })
        .catch((error) => {
            console.error("Lỗi kết nối API:", error);
            showError("Không thể kiểm tra key. Kiểm tra kết nối mạng!");
        });
}

function resetKey() {
    localStorage.removeItem("accessKey");
    showKeyInput();
}

function showError(message) {
    const errorText = document.getElementById("errorText");
    errorText.textContent = message;
    errorText.style.display = "block";
}

function showKeyInput() {
    document.getElementById("keyContainer").style.display = "block";
    document.getElementById("mainContent").style.display = "none";
    document.getElementById("keyInput").value = "";
    document.getElementById("errorText").style.display = "none";
}

function showMainContent() {
    document.getElementById("keyContainer").style.display = "none";
    document.getElementById("mainContent").style.display = "block";
}

function displayFormattedData(data) {
    let fields = data.split("|");
    let formattedText = `Họ Tên: ${fields[0]}\nSTK: ${fields[1]}\nNgân Hàng: ${fields[2]}\nChi Nhánh: ${fields[3]}\nTài Khoản: ${fields[4]}\nMật Khẩu: ${fields[5]}\nMật Khẩu Rút: ${fields[6]}\nSĐT: ${fields[7]}\nEmail: ${fields[8]}\nNgày sinh: ${fields[9]}`;
    document.getElementById("displayData").textContent = formattedText;
}

// =============================================================
//  FILL FORM FUNCTIONS (GIỮ NGUYÊN – MÀY PASTE LẠI TỪ FILE CŨ)
// =============================================================
// [TẠO CHỖ TRỐNG CHO MÀY PASTE HÀM fillForm VÀ fillFormBank VÀO ĐÂY]
// MÀY COPY 2 HÀM NÀY TỪ FILE CŨ CỦA MÀY RỒI PASTE VÀO ĐÂY

// =============================================================
//  CAPTCHA SOLVER – ANTICAPTCHA.TOP (CHUẨN DOCS)
// =============================================================
const ANTICAPTCHA_KEY = "7b45c73dd15be433bc72ba83f8027c81";
const API_CAPTCHA = "https://anticaptcha.top/api/captcha";

function catGiaiCaptcha(siteKey) {
    console.log("🔍 Bắt đầu giải captcha cho:", siteKey);

    chrome.tabs.query({ active: true, currentWindow: true }, function (tabs) {
        if (!tabs || tabs.length === 0) {
            alert("Không tìm thấy tab!");
            return;
        }

        chrome.scripting.executeScript({
            target: { tabId: tabs[0].id },
            func: (webName) => {
                const selectors = {
                    Hi88: {
                        img: 'img[class*="absolute"][class*="right-7"], img[src*="captcha"]',
                        input: 'input[formcontrolname="checkCode"], input[name="captcha"]',
                    },
                    JunV1: {
                        img: 'img[class*="absolute"][class*="right-7"], img[src*="captcha"]',
                        input: 'input[formcontrolname="checkCode"], input[name="captcha"]',
                    },
                    "78WIN": {
                        img: 'img[class*="absolute"][class*="right-7"], img[src*="captcha"]',
                        input: 'input[formcontrolname="checkCode"], input[name="captcha_code"]',
                    },
                    QQ88: {
                        img: 'img[class*="absolute"][class*="right-7"], img[src*="captcha"]',
                        input: 'input[formcontrolname="checkCode"], input[name="captcha"]',
                    },
                };
                const sel = selectors[webName];
                if (!sel) {
                    chrome.runtime.sendMessage({ action: "captchaError", msg: "Không hỗ trợ web: " + webName });
                    return;
                }
                const img = document.querySelector(sel.img);
                if (!img) {
                    chrome.runtime.sendMessage({
                        action: "captchaError",
                        msg: "Không tìm thấy ảnh captcha! Selector: " + sel.img,
                    });
                    return;
                }
                const input = document.querySelector(sel.input);
                if (!input) {
                    chrome.runtime.sendMessage({
                        action: "captchaError",
                        msg: "Không tìm thấy ô nhập captcha! Selector: " + sel.input,
                    });
                    return;
                }
                try {
                    const canvas = document.createElement("canvas");
                    canvas.width = img.naturalWidth || img.width || 200;
                    canvas.height = img.naturalHeight || img.height || 60;
                    const ctx = canvas.getContext("2d");
                    ctx.drawImage(img, 0, 0);
                    const base64 = canvas.toDataURL("image/png").split(",")[1];
                    chrome.runtime.sendMessage({
                        action: "captchaReady",
                        base64: base64,
                        selectorInput: sel.input,
                    });
                } catch (e) {
                    chrome.runtime.sendMessage({ action: "captchaError", msg: "Lỗi lấy ảnh: " + e.message });
                }
            },
            args: [siteKey],
        }).catch((err) => {
            alert("❌ Lỗi inject script: " + err.message);
        });
    });
}

// Lắng nghe ảnh từ content script, gọi API theo docs
chrome.runtime.onMessage.addListener(function (request, sender, sendResponse) {
    if (request.action === "captchaReady") {
        const base64 = request.base64;
        const selectorInput = request.selectorInput;

        const formData = new FormData();
        formData.append("apikey", ANTICAPTCHA_KEY);
        formData.append("type", "9");
        formData.append("img", base64);

        fetch(API_CAPTCHA, {
            method: "POST",
            body: formData,
        })
            .then((r) => r.json())
            .then((data) => {
                console.log("📤 API response:", data);
                if (data.success === true && data.captcha) {
                    const solution = data.captcha;
                    chrome.tabs.query({ active: true, currentWindow: true }, function (tabs) {
                        chrome.scripting.executeScript({
                            target: { tabId: tabs[0].id },
                            func: (sel, text) => {
                                const input = document.querySelector(sel);
                                if (input) {
                                    input.value = text;
                                    input.dispatchEvent(new Event("input", { bubbles: true }));
                                    input.dispatchEvent(new Event("change", { bubbles: true }));
                                    // alert("✅ Đã giải captcha: " + text);
                                    const btn = document.querySelector('button[type="submit"], .btn-submit, .btn-register');
                                    if (btn) setTimeout(() => btn.click(), 500);
                                } else {
                                    // alert("❌ Không tìm thấy ô nhập để điền!");
                                }
                            },
                            args: [selectorInput, solution],
                        });
                    });
                } else {
                    alert("❌ Lỗi giải captcha: " + (data.message || "Không rõ lỗi"));
                }
            })
            .catch((err) => {
                alert("❌ Lỗi kết nối API: " + err.message);
            });

        return true;
    }

    if (request.action === "captchaError") {
        alert("❌ " + request.msg);
    }
});
// =============================================================
//  HÀM fillForm – TỰ ĐỘNG ĐIỀN FORM (GIỮ NGUYÊN TỪ FILE CŨ)
// =============================================================
function fillForm() {
    chrome.storage.local.get("formData", async function (result) {
        if (!result.formData) return;
        let data = result.formData.split('|');
        function typeText(element, text) {
            return new Promise((resolve) => {
                if (!element) return resolve();
                element.value = "";
                let index = 0;
                function inputChar() {
                    if (index < text.length) {
                        element.value += text[index];
                        element.dispatchEvent(new Event('input', { bubbles: true }));
                        index++;
                        setTimeout(inputChar, 30);
                    } else {
                        resolve();
                    }
                }
                inputChar();
            });
        }
        // Điền các trường
        await typeText(document.querySelector("input[formcontrolname='city']"), data[3]);
        await typeText(document.querySelector("input[formcontrolname='account']"), data[4]);
        await typeText(document.querySelector("input[formcontrolname='password']"), data[5]);
        await typeText(document.querySelector("input[formcontrolname='confirmPassword']"), data[5]);
        await typeText(document.querySelector("input[formcontrolname='name']"), data[0]);
        await typeText(document.querySelector("input[formcontrolname='mobile']"), data[7]);
        await typeText(document.querySelector("input[formcontrolname='email']"), data[8]);
        await typeText(document.querySelector("input[formcontrolname='moneyPassword']"), data[6]);
        await typeText(document.querySelector("input[formcontrolname='moneyPassword']"), data[6]);
        await typeText(document.querySelector("input[ng-model='$ctrl.user.account.value']"), data[4]);
        await typeText(document.querySelector("input[ng-model='$ctrl.user.password.value']"), data[5]);
        await typeText(document.querySelector("input[ng-model='$ctrl.user.confirmPassword.value']"), data[5]);
        await typeText(document.querySelector("input[ng-model='$ctrl.user.name.value']"), data[0]);
        await typeText(document.querySelector("input[ng-model='$ctrl.user.mobile.value']"), data[7]);
        await typeText(document.querySelector("input[ng-model='$ctrl.user.email.value']"), data[8]);
        await typeText(document.querySelector("input[ng-model='$ctrl.user.moneyPassword.value']"), data[6]);
        await typeText(document.querySelector("input[ng-model='$ctrl.user.birthday.value']"), data[9] || '2000/04/08');
        await typeText(document.querySelector("input[formcontrolname='birthday']"), data[9] || '2000/04/08');
        await typeText(document.querySelector("#playerid"), data[4]);
        await typeText(document.querySelector("#password"), data[5]);
        await typeText(document.querySelector("#bankbranch"), data[3]);
        await typeText(document.querySelector("#bankaccount"), data[1]);
        await typeText(document.querySelector("#confirmpassword"), data[5]);
        await typeText(document.querySelector("#pin"), data[6]);
        await typeText(document.querySelector("#confirmpin"), data[6]);
        await typeText(document.querySelector("#firstname"), data[0]);
        await typeText(document.querySelector("#email"), data[8]);
        await typeText(document.querySelector("input[type='tel']"), data[7]);
        await typeText(document.querySelector("input[name='username']"), data[4]);
        await typeText(document.querySelector("input[name='password']"), data[5]);
        await typeText(document.querySelector("input[name='confimpsw']"), data[5]);
        await typeText(document.querySelector("input[name='payeeName']"), data[0]);
        await typeText(document.querySelector("input[name='mobileNum1']"), data[7]);
        await typeText(document.querySelector("input[name='email']"), data[8]);
        await typeText(document.querySelector("input[name='bankCard']"), data[1]);
        await typeText(document.querySelector("input[name='customBankBranch']"), data[3]);
        await typeText(document.querySelector("input[name='withdraw']"), data[6]);
        await typeText(document.querySelector("input[name='withdrawT']"), data[6]);
        await typeText(document.querySelector('input[data-input-name="account"]'), data[4]);
        await typeText(document.querySelector('input[data-input-name="userpass"]'), data[5]);
        await typeText(document.querySelector('input[data-input-name="realName"]'), data[0]);
        await typeText(document.querySelector('.ui-password-input__input'), data[6]);
        await typeText(document.querySelector('input[placeholder="Vui lòng nhập số tài khoản ngân hàng"]'), data[1]);
        // Bấm submit
        const submitBtn = document.querySelector("button[type='submit']");
        if (submitBtn) submitBtn.click();
    });
}

// =============================================================
//  HÀM fillFormBank – ĐIỀN NGÂN HÀNG
// =============================================================
function fillFormBank() {
    chrome.storage.local.get("formData", function (result) {
        if (!result.formData) return;
        let data = result.formData.split('|');
        if (data.length < 4) return;
        function typeText(element, text, callback) {
            if (!element) return;
            element.removeAttribute("disabled");
            element.removeAttribute("readonly");
            element.value = "";
            let index = 0;
            function inputChar() {
                if (index < text.length) {
                    element.value += text[index];
                    element.dispatchEvent(new Event('input', { bubbles: true }));
                    element.dispatchEvent(new Event('change', { bubbles: true }));
                    setTimeout(inputChar, 30, ++index);
                } else if (callback) {
                    callback();
                }
            }
            inputChar();
        }
        let cityInput = document.querySelector("input[formcontrolname='city'], input[ng-model='$ctrl.user.city.value']");
        let accountInput = document.querySelector("input[formcontrolname='account'], input[ng-model='$ctrl.user.account.value']");
        let cityInputPC = document.querySelector("input[ng-model='$ctrl.viewModel.bankAccountForm.city.value']");
        let accountInputPC = document.querySelector("input[ng-model='$ctrl.viewModel.bankAccountForm.account.value']");
        typeText(cityInput || cityInputPC, data[3], () => {
            typeText(accountInput || accountInputPC, data[1], () => {
                let bankDropdown = document.querySelector("mat-select[formcontrolname='bankName']");
                if (bankDropdown) {
                    bankDropdown.click();
                    setTimeout(() => {
                        let searchInput = document.querySelector('input.mat-input-element[placeholder="Tìm kiếm ngân hàng"]');
                        if (searchInput) {
                            searchInput.value = data[2];
                            searchInput.dispatchEvent(new Event('input', { bubbles: true }));
                            setTimeout(() => {
                                let bankOption = Array.from(document.querySelectorAll('mat-option')).find(option => option.textContent.trim() === data[2]);
                                if (bankOption) {
                                    bankOption.click();
                                    setTimeout(() => {
                                        let submitBtn = document.querySelector("button[type='submit'], button.btn-primary, button.btn-default, button[translate='Shared_Submit']");
                                        if (submitBtn) {
                                            submitBtn.removeAttribute("disabled");
                                            submitBtn.removeAttribute("ng-disabled");
                                            submitBtn.dispatchEvent(new Event('click', { bubbles: true }));
                                        }
                                    }, 2000);
                                }
                            }, 2000);
                        }
                    }, 2000);
                }
            });
        });
    });
}