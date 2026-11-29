// ==========================================
// 1. FIREBASE CONFIGURATION & PWA REGISTRATION
// ==========================================
const firebaseConfig = {
    apiKey: "AIzaSyAy774Vrr5jozkdwOd14QAitv-Xo9ZzVSE",
    authDomain: "pindrop-ghs.firebaseapp.com",
    databaseURL: "https://pindrop-ghs-default-rtdb.firebaseio.com",
    projectId: "pindrop-ghs",
    storageBucket: "pindrop-ghs.firebasestorage.app",
    messagingSenderId: "268847350277",
    appId: "1:268847350277:web:53fe512b719227b21fd26c"
};

firebase.initializeApp(firebaseConfig);
const db = firebase.database();

if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
        navigator.serviceWorker.register("./service-worker.js").catch(() => {});
    });
}

let deferredInstallPrompt = null;
const installPwaBtn = document.getElementById("install-pwa-btn");

window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    deferredInstallPrompt = e;
    if (installPwaBtn) installPwaBtn.classList.remove("hidden");
});

if (installPwaBtn) {
    installPwaBtn.addEventListener("click", async () => {
        if (!deferredInstallPrompt) return;
        deferredInstallPrompt.prompt();
        await deferredInstallPrompt.userChoice;
        deferredInstallPrompt = null;
        installPwaBtn.classList.add("hidden");
    });
}

// ==========================================
// 2. 12 SOLID THEMES & DYNAMIC LETTER AVATARS
// ==========================================
const SOLID_THEMES = [
    { id: "default-blue", name: "Default Blue", primary: "#0b3b8a", hover: "#082d6b", bgApp: "#f8fafc", bgSurf: "#ffffff", bgElev: "#f1f5f9", text: "#0f172a", muted: "#475569", border: "#cbd5e1" },
    { id: "emerald-light", name: "Emerald Leaf", primary: "#047857", hover: "#065f46", bgApp: "#f0fdf4", bgSurf: "#ffffff", bgElev: "#dcfce7", text: "#064e3b", muted: "#374151", border: "#bbf7d0" },
    { id: "crimson-light", name: "Crimson Red", primary: "#b91c1c", hover: "#991b1b", bgApp: "#fef2f2", bgSurf: "#ffffff", bgElev: "#fee2e2", text: "#450a0a", muted: "#4b5563", border: "#fecaca" },
    { id: "royal-indigo", name: "Royal Indigo", primary: "#4338ca", hover: "#3730a3", bgApp: "#eef2ff", bgSurf: "#ffffff", bgElev: "#e0e7ff", text: "#1e1b4b", muted: "#475569", border: "#c7d2fe" },
    { id: "teal-ocean", name: "Teal Ocean", primary: "#0f766e", hover: "#115e59", bgApp: "#f0fdfa", bgSurf: "#ffffff", bgElev: "#ccfbf1", text: "#134e4a", muted: "#475569", border: "#99f6e4" },
    { id: "amber-gold", name: "Warm Amber", primary: "#b45309", hover: "#92400e", bgApp: "#fffbeb", bgSurf: "#ffffff", bgElev: "#fef3c7", text: "#451a03", muted: "#57534e", border: "#fde68a" },
    { id: "plum-violet", name: "Deep Plum", primary: "#7e22ce", hover: "#6b21a8", bgApp: "#faf5ff", bgSurf: "#ffffff", bgElev: "#f3e8ff", text: "#3b0764", muted: "#4b5563", border: "#e9d5ff" },
    { id: "slate-steel", name: "Steel Gray", primary: "#334155", hover: "#1e293b", bgApp: "#f8fafc", bgSurf: "#ffffff", bgElev: "#e2e8f0", text: "#0f172a", muted: "#475569", border: "#cbd5e1" },
    { id: "midnight-dark", name: "Midnight Dark", primary: "#2563eb", hover: "#1d4ed8", bgApp: "#0b0f17", bgSurf: "#131a26", bgElev: "#1c2536", text: "#f8fafc", muted: "#94a3b8", border: "#263145" },
    { id: "amoled-black", name: "Pure Onyx", primary: "#0284c7", hover: "#0369a1", bgApp: "#000000", bgSurf: "#111111", bgElev: "#1e1e1e", text: "#ffffff", muted: "#a1a1aa", border: "#27272a" },
    { id: "forest-dark", name: "Forest Dark", primary: "#10b981", hover: "#059669", bgApp: "#06140e", bgSurf: "#0d2219", bgElev: "#143326", text: "#ecfdf5", muted: "#9ca3af", border: "#1f4736" },
    { id: "obsidian-rose", name: "Obsidian Rose", primary: "#e11d48", hover: "#be123c", bgApp: "#14090d", bgSurf: "#211016", bgElev: "#2f1720", text: "#fff1f2", muted: "#fda4af", border: "#4c1d2b" }
];

const LETTER_AVATAR_PALETTE = [
    "#0b3b8a", "#047857", "#b91c1c", "#6d28d9",
    "#0f766e", "#b45309", "#be185d", "#1d4ed8",
    "#3730a3", "#15803d", "#9a3412", "#4338ca"
];

function getAvatarColor(seedText) {
    if (!seedText) return LETTER_AVATAR_PALETTE[0];
    let hash = 0;
    for (let i = 0; i < seedText.length; i++) {
        hash = seedText.charCodeAt(i) + ((hash << 5) - hash);
    }
    return LETTER_AVATAR_PALETTE[Math.abs(hash) % LETTER_AVATAR_PALETTE.length];
}

function applySolidTheme(themeId) {
    const t = SOLID_THEMES.find(item => item.id === themeId) || SOLID_THEMES[0];
    const root = document.documentElement.style;
    root.setProperty("--primary", t.primary);
    root.setProperty("--primary-hover", t.hover);
    root.setProperty("--bubble-sent", t.primary);
    root.setProperty("--bg-app", t.bgApp);
    root.setProperty("--bg-surface", t.bgSurf);
    root.setProperty("--bg-elevated", t.bgElev);
    root.setProperty("--bubble-recv", t.bgSurf);
    root.setProperty("--text-main", t.text);
    root.setProperty("--text-muted", t.muted);
    root.setProperty("--border-solid", t.border);
    localStorage.setItem("ghs_connect_theme", t.id);
    renderThemeSwatches();
}

function renderThemeSwatches() {
    const grid = document.getElementById("theme-swatch-grid");
    if (!grid) return;
    const activeId = localStorage.getItem("ghs_connect_theme") || "default-blue";
    grid.innerHTML = "";
    SOLID_THEMES.forEach(t => {
        const btn = document.createElement("button");
        btn.className = `theme-swatch-btn ${t.id === activeId ? "active-theme" : ""}`;
        btn.innerHTML = `<span class="swatch-dot" style="background-color:${t.primary};"></span><span>${t.name}</span>`;
        btn.addEventListener("click", () => applySolidTheme(t.id));
        grid.appendChild(btn);
    });
}

applySolidTheme(localStorage.getItem("ghs_connect_theme") || "default-blue");

// ==========================================
// 3. GLOBAL STATE & STORAGE
// ==========================================
const USER_STORAGE_KEY = "ghs_connect_user_v1";
const SECURITY_PREFS_KEY = "ghs_connect_prefs_v1";
const FIFTEEN_MINUTES_MS = 15 * 60 * 1000;
const FIVE_SECONDS_MS = 5 * 1000;

let currentUser = JSON.parse(localStorage.getItem(USER_STORAGE_KEY)) || null;
let securityPrefs = JSON.parse(localStorage.getItem(SECURITY_PREFS_KEY)) || {
    appLock: false,
    privacyShield: true,
    notifications: true
};

let connectionsMap = {};
let activePartner = null;
let activeRoomId = null;
let activeChatToken = 0;
let isOneTimeMode = false;

let isSelectMode = false;
let selectedUsernames = new Set();
let isArchiveView = false;
let pendingUnlockPartner = null;
let activeSettingsSubpage = null;

// Pending Action Contexts
let pendingDeleteContext = null; // { type: 'msg'|'chat'|'clear'|'bulk', msgId, targetUsername }
let editingMessageId = null;

let connectionsRef = null;
let chatListListeners = [];
let activeMsgRef = null;
let partnerStatusRef = null;
let partnerTypingRef = null;
let purgeInterval = null;
let deleteTimerInterval = null;

// Voice Recording State
let mediaRecorder = null;
let audioChunks = [];
let recSeconds = 0;
let recTimerInterval = null;

function refreshIcons() {
    if (window.lucide) lucide.createIcons();
}

// ==========================================
// 4. BROWSER PUSH NOTIFICATIONS ENGINE
// ==========================================
function requestNotificationPermission() {
    if ("Notification" in window && Notification.permission === "default" && securityPrefs.notifications) {
        Notification.requestPermission().catch(() => {});
    }
}

function triggerPushNotification(senderName, bodyText) {
    if (!securityPrefs.notifications) return;
    if ("Notification" in window && Notification.permission === "granted") {
        if (document.hidden || !activePartner) {
            try {
                new Notification(`GHS Connect • ${senderName}`, {
                    body: bodyText,
                    icon: "logo.png"
                });
            } catch (e) {}
        }
    }
}

// ==========================================
// 5. IMAGE COMPRESSION & HELPERS
// ==========================================
function compressImage(file, maxWidth = 800, quality = 0.72) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = (event) => {
            const img = new Image();
            img.onload = () => {
                const canvas = document.createElement("canvas");
                let width = img.width;
                let height = img.height;
                if (width > maxWidth) {
                    height = Math.round((height * maxWidth) / width);
                    width = maxWidth;
                }
                canvas.width = width;
                canvas.height = height;
                canvas.getContext("2d").drawImage(img, 0, 0, width, height);
                resolve(canvas.toDataURL("image/jpeg", quality));
            };
            img.onerror = reject;
            img.src = event.target.result;
        };
        reader.onerror = reject;
        reader.readAsDataURL(file);
    });
}

// Custom Hand-Drawn / Sketch-Style SVG Icons for Reactions
function getDrawingReactionSvg(type) {
    if (type === "love") {
        return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20.5c-4.5-3.2-8.5-6.7-8.5-11a4.7 4.7 0 0 1 8.5-2.8A4.7 4.7 0 0 1 20.5 9.5c0 4.3-4 7.8-8.5 11Z"/><path d="M7.5 8.5c.6-1 1.6-1.5 2.5-1.5"/></svg>`;
    }
    if (type === "like") {
        return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M7 11v9H4a1 1 0 0 1-1-1v-7a1 1 0 0 1 1-1h3Zm0 0 4.2-6.8a1.7 1.7 0 0 1 3 1.1V10h4.6a2 2 0 0 1 1.9 2.5l-1.5 6A2 2 0 0 1 17.3 20H7"/></svg>`;
    }
    return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9.5"/><path d="m8 9 3 1.5"/><path d="m16 9-3 1.5"/><path d="M8.5 16c1.2-1.4 5.8-1.4 7 0"/></svg>`;
}

// ==========================================
// 6. SCREEN & HARDWARE BACK BUTTON NAVIGATION
// ==========================================
const screens = {
    auth: document.getElementById("auth-screen"),
    home: document.getElementById("home-screen"),
    chat: document.getElementById("chat-screen"),
    chatSettings: document.getElementById("chat-settings-screen"),
    settings: document.getElementById("settings-hub-screen")
};

let currentScreenName = "auth";

function showScreen(screenName, pushHistory = true) {
    Object.values(screens).forEach(s => s.classList.add("hidden"));
    screens[screenName].classList.remove("hidden");
    currentScreenName = screenName;
    if (pushHistory && screenName !== "home" && screenName !== "auth") {
        history.pushState({ screen: screenName }, "", "");
    }
    refreshIcons();
}

window.addEventListener("popstate", () => {
    const ivModal = document.getElementById("image-viewer-modal");
    if (!ivModal.classList.contains("hidden")) {
        closeFullscreenViewer();
        history.pushState({ screen: currentScreenName }, "", "");
        return;
    }

    const openModal = document.querySelector(".modal:not(.hidden)");
    if (openModal) {
        openModal.classList.add("hidden");
        history.pushState({ screen: currentScreenName }, "", "");
        return;
    }

    if (currentScreenName === "chatSettings") {
        showScreen("chat", false);
        return;
    }

    if (currentScreenName === "settings" && activeSettingsSubpage) {
        closeSettingsSubpage();
        history.pushState({ screen: "settings" }, "", "");
        return;
    }

    if (currentScreenName === "chat") {
        leaveChatRoom(false);
        return;
    }

    if (currentScreenName === "settings") {
        renderChatList();
        showScreen("home", false);
        return;
    }

    if (isSelectMode) {
        exitSelectMode();
        history.pushState({ screen: "home" }, "", "");
        return;
    }

    if (isArchiveView) {
        isArchiveView = false;
        document.getElementById("archive-view-banner").classList.add("hidden");
        renderChatList();
        history.pushState({ screen: "home" }, "", "");
    }
});

document.addEventListener("visibilitychange", () => {
    const curtain = document.getElementById("privacy-curtain");
    if (securityPrefs.privacyShield && document.hidden) {
        curtain.classList.remove("hidden");
    } else {
        curtain.classList.add("hidden");
    }
});

document.querySelectorAll(".close-modal").forEach(btn => {
    btn.addEventListener("click", () => {
        document.getElementById(btn.dataset.target).classList.add("hidden");
    });
});

document.getElementById("auth-about-btn").addEventListener("click", () => {
    document.getElementById("dev-info-modal").classList.remove("hidden");
    refreshIcons();
});

// ==========================================
// 7. USERNAME & PASSWORD AUTHENTICATION
// ==========================================
let isRegisterMode = true;
const authSwitchSpans = document.querySelectorAll(".auth-mode-switch span");

authSwitchSpans.forEach(span => {
    span.addEventListener("click", () => {
        authSwitchSpans.forEach(s => s.classList.remove("active"));
        span.classList.add("active");
        isRegisterMode = span.dataset.mode === "register";
        document.getElementById("register-fields").classList.toggle("hidden", !isRegisterMode);
        document.getElementById("auth-submit-btn").innerText = isRegisterMode ? "Create Account" : "Sign In";
    });
});

function sanitizeUsernameInput(inputEl) {
    inputEl.addEventListener("input", () => {
        inputEl.value = inputEl.value.toLowerCase().replace(/[^a-z0-9-]/g, "");
    });
}
sanitizeUsernameInput(document.getElementById("auth-username"));
sanitizeUsernameInput(document.getElementById("search-username-input"));

document.getElementById("auth-submit-btn").addEventListener("click", async () => {
    const name = document.getElementById("auth-name").value.trim();
    const bio = document.getElementById("auth-bio").value.trim() || "Encrypted & Private";
    const username = document.getElementById("auth-username").value.trim();
    const password = document.getElementById("auth-password").value;

    if (!username || username.length < 3) {
        alert("Username must be at least 3 characters (letters, numbers, hyphens only).");
        return;
    }
    if (!password || password.length < 4) {
        alert("Password must be at least 4 characters.");
        return;
    }

    const userRef = db.ref(`users/${username}`);
    const snap = await userRef.once("value");

    if (isRegisterMode) {
        if (!name) {
            alert("Display Name is required.");
            return;
        }
        if (snap.exists()) {
            alert(`@${username} is already taken. Choose another username or Sign In.`);
            return;
        }

        const newUser = {
            username,
            name,
            bio,
            password,
            createdAt: Date.now()
        };

        await userRef.set(newUser);
        currentUser = newUser;
        localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(currentUser));
        bootAuthenticatedApp();
    } else {
        if (!snap.exists() || snap.val().password !== password) {
            alert("Invalid @username or password.");
            return;
        }
        currentUser = snap.val();
        localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(currentUser));
        bootAuthenticatedApp();
    }
});

// ==========================================
// 8. APP BOOT, PRESENCE & REAL-TIME CHAT LIST
// ==========================================
function initApp() {
    if (currentUser && currentUser.username) {
        bootAuthenticatedApp();
        if (securityPrefs.appLock) {
            document.getElementById("lock-subtitle").innerText = `Enter password for @${currentUser.username}`;
            document.getElementById("lock-overlay").classList.remove("hidden");
        }
    } else {
        showScreen("auth", false);
    }
    refreshIcons();
}

function bootAuthenticatedApp() {
    document.getElementById("home-user-handle").innerText = `@${currentUser.username}`;
    requestNotificationPermission();
    setupPresenceSystem();
    subscribeToConnections();
    showScreen("home", false);
    history.replaceState({ screen: "home" }, "", "");
}

function setupPresenceSystem() {
    const connectedRef = db.ref(".info/connected");
    const myStatusRef = db.ref(`users/${currentUser.username}/status`);

    connectedRef.on("value", snap => {
        if (snap.val() === true) {
            myStatusRef.onDisconnect().set({
                state: "offline",
                lastSeen: firebase.database.ServerValue.TIMESTAMP
            });
            myStatusRef.set({ state: "online" });
        }
    });
}

function clearChatListListeners() {
    if (connectionsRef) {
        connectionsRef.off();
        connectionsRef = null;
    }
    chatListListeners.forEach(ref => ref.off());
    chatListListeners = [];
    connectionsMap = {};
}

function subscribeToConnections() {
    clearChatListListeners();
    connectionsRef = db.ref(`users/${currentUser.username}/connections`);

    connectionsRef.on("child_added", snap => {
        const partnerUsername = snap.key;
        const connData = snap.val();
        if (!connData || !connData.roomId) return;

        connectionsMap[partnerUsername] = {
            username: partnerUsername,
            roomId: connData.roomId,
            locked: !!connData.locked,
            archived: !!connData.archived,
            unreadCount: connData.unreadCount || 0,
            clearedAfter: connData.clearedAfter || 0,
            name: partnerUsername,
            bio: "Encrypted & Private",
            isOnline: false,
            lastPreview: "Tap to start chatting",
            lastTimestamp: 0,
            lastMsgKey: ""
        };

        const pRef = db.ref(`users/${partnerUsername}`);
        chatListListeners.push(pRef);
        pRef.on("value", uSnap => {
            if (!uSnap.exists()) return;
            const u = uSnap.val();
            if (connectionsMap[partnerUsername]) {
                connectionsMap[partnerUsername].name = u.name || partnerUsername;
                connectionsMap[partnerUsername].bio = u.bio || "Encrypted & Private";
                connectionsMap[partnerUsername].isOnline = u.status && u.status.state === "online";
                renderChatList(document.getElementById("search-chats").value);
            }
        });

        const lastMsgRef = db.ref(`rooms/${connData.roomId}/lastMessage`);
        chatListListeners.push(lastMsgRef);
        lastMsgRef.on("value", mSnap => {
            const lm = mSnap.val();
            const connObj = connectionsMap[partnerUsername];
            if (!connObj) return;

            if (!lm || (connObj.clearedAfter && lm.timestamp <= connObj.clearedAfter)) {
                connObj.lastPreview = "No messages";
                connObj.lastTimestamp = 0;
                renderChatList(document.getElementById("search-chats").value);
                return;
            }

            const uniqueKey = `${lm.timestamp}_${lm.sender}`;
            const isBrandNew = connObj.lastMsgKey && connObj.lastMsgKey !== uniqueKey;
            connObj.lastMsgKey = uniqueKey;

            if (lm.type === "image") {
                connObj.lastPreview = "Photo attachment (15m)";
            } else if (lm.type === "voice") {
                connObj.lastPreview = "Voice message";
            } else {
                connObj.lastPreview = lm.text;
            }
            connObj.lastTimestamp = lm.timestamp || 0;

            if (isBrandNew && lm.sender !== currentUser.username && (!activePartner || activePartner.username !== partnerUsername)) {
                const updatedUnread = (connObj.unreadCount || 0) + 1;
                connObj.unreadCount = updatedUnread;
                db.ref(`users/${currentUser.username}/connections/${partnerUsername}`).update({ unreadCount: updatedUnread });
                triggerPushNotification(connObj.name, connObj.lastPreview);
            }

            renderChatList(document.getElementById("search-chats").value);
        });

        renderChatList(document.getElementById("search-chats").value);
    });

    connectionsRef.on("child_changed", snap => {
        const partnerUsername = snap.key;
        const val = snap.val();
        if (connectionsMap[partnerUsername] && val) {
            connectionsMap[partnerUsername].locked = !!val.locked;
            connectionsMap[partnerUsername].archived = !!val.archived;
            connectionsMap[partnerUsername].unreadCount = val.unreadCount || 0;
            connectionsMap[partnerUsername].clearedAfter = val.clearedAfter || 0;
            renderChatList(document.getElementById("search-chats").value);
        }
    });

    connectionsRef.on("child_removed", snap => {
        const partnerUsername = snap.key;
        delete connectionsMap[partnerUsername];
        if (activePartner && activePartner.username === partnerUsername) {
            leaveChatRoom(true);
        }
        renderChatList(document.getElementById("search-chats").value);
    });
}

function renderChatList(filterText = "") {
    const container = document.getElementById("chat-list-container");
    container.innerHTML = "";

    const list = Object.values(connectionsMap).filter(c =>
        !!c.archived === isArchiveView &&
        (c.name.toLowerCase().includes(filterText.toLowerCase()) ||
         c.username.toLowerCase().includes(filterText.toLowerCase()))
    );

    if (list.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <i data-lucide="${isArchiveView ? "archive" : "users"}"></i>
                <h3>${isArchiveView ? "No Archived Chats" : "No Conversations Yet"}</h3>
                <p>${isArchiveView ? "Archived user chats will appear here." : 'Tap "Add User" below and enter a @username to connect.'}</p>
            </div>
        `;
        refreshIcons();
        return;
    }

    list.sort((a, b) => (b.lastTimestamp || 0) - (a.lastTimestamp || 0));

    list.forEach(conn => {
        const isChecked = selectedUsernames.has(conn.username);
        const item = document.createElement("div");
        item.className = `chat-item ${isChecked ? "selected-row" : ""}`;
        const avatarBg = getAvatarColor(conn.username);
        const timeStr = conn.lastTimestamp
            ? new Date(conn.lastTimestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
            : "";

        item.innerHTML = `
            ${isSelectMode ? `<input type="checkbox" class="select-checkbox" ${isChecked ? "checked" : ""}>` : ""}
            <div class="avatar-wrap">
                <div class="room-avatar" style="background-color:${avatarBg};">${conn.name.charAt(0).toUpperCase()}</div>
                ${conn.isOnline ? `<span class="online-dot-badge"></span>` : ""}
            </div>
            <div class="chat-item-info">
                <div class="chat-item-top">
                    <h3>
                        ${conn.name}
                        ${conn.locked ? `<i data-lucide="lock" class="tiny-icon"></i>` : ""}
                    </h3>
                    <span class="chat-time">${timeStr}</span>
                </div>
                <span class="chat-handle-tag">@${conn.username}</span>
                <div class="chat-preview-row">
                    <p class="chat-preview">${conn.locked ? "Locked chat • Tap to unlock" : conn.lastPreview}</p>
                    ${conn.unreadCount > 0 ? `<span class="unread-badge">${conn.unreadCount}</span>` : ""}
                </div>
            </div>
        `;

        item.addEventListener("click", () => {
            if (isSelectMode) {
                if (selectedUsernames.has(conn.username)) {
                    selectedUsernames.delete(conn.username);
                } else {
                    selectedUsernames.add(conn.username);
                }
                updateSelectionCount();
                renderChatList(filterText);
            } else {
                openChatRoom(conn, false);
            }
        });

        container.appendChild(item);
    });

    refreshIcons();
}

document.getElementById("search-chats").addEventListener("input", (e) => {
    renderChatList(e.target.value);
});

// ==========================================
// 9. ADD USER BY @USERNAME
// ==========================================
function openAddUserModal() {
    document.getElementById("search-username-input").value = "";
    document.getElementById("add-user-modal").classList.remove("hidden");
    refreshIcons();
}

document.getElementById("open-add-user-btn").addEventListener("click", openAddUserModal);
document.getElementById("dropdown-add-user-btn").addEventListener("click", () => {
    homeDropdown.classList.add("hidden");
    openAddUserModal();
});

document.getElementById("find-user-btn").addEventListener("click", async () => {
    const targetUsername = document.getElementById("search-username-input").value.trim().toLowerCase();
    if (!targetUsername) {
        alert("Please enter a username.");
        return;
    }
    if (targetUsername === currentUser.username) {
        alert("You cannot add your own username.");
        return;
    }

    const userSnap = await db.ref(`users/${targetUsername}`).once("value");
    if (!userSnap.exists()) {
        alert(`User @${targetUsername} does not exist.`);
        return;
    }

    const targetData = userSnap.val();
    const roomId = [currentUser.username, targetUsername].sort().join("__");

    await db.ref(`users/${currentUser.username}/connections/${targetUsername}`).update({
        roomId: roomId,
        archived: false
    });
    await db.ref(`users/${targetUsername}/connections/${currentUser.username}`).update({
        roomId: roomId,
        archived: false
    });

    document.getElementById("add-user-modal").classList.add("hidden");

    const connObj = connectionsMap[targetUsername] || {
        username: targetUsername,
        name: targetData.name || targetUsername,
        bio: targetData.bio || "Encrypted & Private",
        roomId: roomId,
        locked: false,
        archived: false,
        unreadCount: 0,
        clearedAfter: 0
    };
    openChatRoom(connObj, true);
});

// ==========================================
// 10. DROPDOWN, BULK SELECTION & DELETE CHOICE MODAL
// ==========================================
const homeDropdown = document.getElementById("home-dropdown");
document.getElementById("home-menu-btn").addEventListener("click", (e) => {
    e.stopPropagation();
    homeDropdown.classList.toggle("hidden");
});
document.addEventListener("click", () => homeDropdown.classList.add("hidden"));

document.getElementById("dropdown-archived-btn").addEventListener("click", () => {
    homeDropdown.classList.add("hidden");
    isArchiveView = true;
    document.getElementById("archive-view-banner").classList.remove("hidden");
    renderChatList();
});

document.getElementById("exit-archive-view-btn").addEventListener("click", () => {
    isArchiveView = false;
    document.getElementById("archive-view-banner").classList.add("hidden");
    renderChatList();
});

document.getElementById("dropdown-settings-btn").addEventListener("click", () => {
    homeDropdown.classList.add("hidden");
    openSettingsHub();
});

document.getElementById("dropdown-about-btn").addEventListener("click", () => {
    homeDropdown.classList.add("hidden");
    document.getElementById("dev-info-modal").classList.remove("hidden");
    refreshIcons();
});

function enterSelectMode() {
    isSelectMode = true;
    selectedUsernames.clear();
    document.getElementById("home-normal-header").classList.add("hidden");
    document.getElementById("home-select-header").classList.remove("hidden");
    updateSelectionCount();
    renderChatList();
}

function exitSelectMode() {
    isSelectMode = false;
    selectedUsernames.clear();
    document.getElementById("home-select-header").classList.add("hidden");
    document.getElementById("home-normal-header").classList.remove("hidden");
    renderChatList();
}

function updateSelectionCount() {
    document.getElementById("selected-count-label").innerText = `${selectedUsernames.size} Selected`;
}

document.getElementById("toggle-select-mode-btn").addEventListener("click", enterSelectMode);
document.getElementById("exit-select-mode-btn").addEventListener("click", exitSelectMode);

document.getElementById("select-all-btn").addEventListener("click", () => {
    const visible = Object.values(connectionsMap).filter(c => !!c.archived === isArchiveView);
    if (selectedUsernames.size === visible.length) {
        selectedUsernames.clear();
    } else {
        visible.forEach(c => selectedUsernames.add(c.username));
    }
    updateSelectionCount();
    renderChatList();
});

document.getElementById("bulk-lock-btn").addEventListener("click", async () => {
    if (selectedUsernames.size === 0) return;
    for (const uname of selectedUsernames) {
        const nextState = !connectionsMap[uname].locked;
        await db.ref(`users/${currentUser.username}/connections/${uname}`).update({ locked: nextState });
    }
    exitSelectMode();
});

document.getElementById("bulk-archive-btn").addEventListener("click", async () => {
    if (selectedUsernames.size === 0) return;
    for (const uname of selectedUsernames) {
        const nextState = !connectionsMap[uname].archived;
        await db.ref(`users/${currentUser.username}/connections/${uname}`).update({ archived: nextState });
    }
    exitSelectMode();
});

function openDeleteChoiceModal(contextObj, titleText, descText) {
    pendingDeleteContext = contextObj;
    document.getElementById("del-modal-title").innerText = titleText;
    document.getElementById("del-modal-desc").innerText = descText;
    document.getElementById("delete-choice-modal").classList.remove("hidden");
    refreshIcons();
}

document.getElementById("bulk-delete-btn").addEventListener("click", () => {
    if (selectedUsernames.size === 0) return;
    openDeleteChoiceModal(
        { type: "bulk" },
        `Delete ${selectedUsernames.size} Chat(s)`,
        "Do you want to delete selected chats only for yourself or permanently from the database for both users?"
    );
});

document.getElementById("confirm-del-me-btn").addEventListener("click", async () => {
    if (!pendingDeleteContext) return;
    const ctx = pendingDeleteContext;
    pendingDeleteContext = null;
    document.getElementById("delete-choice-modal").classList.add("hidden");

    if (ctx.type === "msg" && activeRoomId && ctx.msgId) {
        await db.ref(`rooms/${activeRoomId}/messages/${ctx.msgId}/hiddenFor/${currentUser.username}`).set(true);
    } else if (ctx.type === "clear" && activePartner) {
        const now = Date.now();
        await db.ref(`users/${currentUser.username}/connections/${activePartner.username}`).update({ clearedAfter: now });
        activePartner.clearedAfter = now;
        showScreen("chat", false);
    } else if (ctx.type === "chat" && activePartner) {
        const pUser = activePartner.username;
        await db.ref(`users/${currentUser.username}/connections/${pUser}`).remove();
        leaveChatRoom(true);
    } else if (ctx.type === "bulk") {
        for (const uname of selectedUsernames) {
            await db.ref(`users/${currentUser.username}/connections/${uname}`).remove();
        }
        exitSelectMode();
    }
});

document.getElementById("confirm-del-both-btn").addEventListener("click", async () => {
    if (!pendingDeleteContext) return;
    const ctx = pendingDeleteContext;
    pendingDeleteContext = null;
    document.getElementById("delete-choice-modal").classList.add("hidden");

    if (ctx.type === "msg" && activeRoomId && ctx.msgId) {
        await db.ref(`rooms/${activeRoomId}/messages/${ctx.msgId}`).remove();
    } else if (ctx.type === "clear" && activeRoomId) {
        await db.ref(`rooms/${activeRoomId}/messages`).remove();
        await db.ref(`rooms/${activeRoomId}/lastMessage`).remove();
        showScreen("chat", false);
    } else if (ctx.type === "chat" && activePartner && activeRoomId) {
        const pUser = activePartner.username;
        const rId = activeRoomId;
        await db.ref(`rooms/${rId}`).remove();
        await db.ref(`users/${currentUser.username}/connections/${pUser}`).remove();
        await db.ref(`users/${pUser}/connections/${currentUser.username}`).remove();
        leaveChatRoom(true);
    } else if (ctx.type === "bulk") {
        for (const uname of selectedUsernames) {
            const rId = connectionsMap[uname].roomId;
            await db.ref(`rooms/${rId}`).remove();
            await db.ref(`users/${currentUser.username}/connections/${uname}`).remove();
            await db.ref(`users/${uname}/connections/${currentUser.username}`).remove();
        }
        exitSelectMode();
    }
});

// ==========================================
// 11. PASSWORD UNLOCK OVERLAY
// ==========================================
document.getElementById("unlock-app-btn").addEventListener("click", () => {
    const entered = document.getElementById("unlock-pin-input").value;
    if (entered === currentUser.password) {
        document.getElementById("lock-overlay").classList.add("hidden");
        document.getElementById("cancel-chat-unlock-btn").classList.add("hidden");
        document.getElementById("unlock-pin-input").value = "";
        if (pendingUnlockPartner) {
            const target = pendingUnlockPartner;
            pendingUnlockPartner = null;
            openChatRoom(target, true);
        }
    } else {
        alert("Incorrect Password.");
    }
});

document.getElementById("cancel-chat-unlock-btn").addEventListener("click", () => {
    pendingUnlockPartner = null;
    document.getElementById("lock-overlay").classList.add("hidden");
    document.getElementById("cancel-chat-unlock-btn").classList.add("hidden");
});

// ==========================================
// 12. ACTIVE CHAT (ZERO DUPLICATION, EDIT, VOICE, ONE-TIME 5s, 15m PHOTO)
// ==========================================
const messagesContainer = document.getElementById("messages-container");
const messageInput = document.getElementById("message-input");

function detachActiveChatListeners() {
    if (activeMsgRef) { activeMsgRef.off(); activeMsgRef = null; }
    if (partnerStatusRef) { partnerStatusRef.off(); partnerStatusRef = null; }
    if (partnerTypingRef) { partnerTypingRef.off(); partnerTypingRef = null; }
    if (purgeInterval) { clearInterval(purgeInterval); purgeInterval = null; }
}

function setOneTimeModeState(enabled) {
    isOneTimeMode = enabled;
    const flameBtn = document.getElementById("one-time-toggle-btn");
    const banner = document.getElementById("one-time-banner");
    const csToggle = document.getElementById("cs-onetime-toggle");
    flameBtn.classList.toggle("active-flame", enabled);
    banner.classList.toggle("hidden", !enabled);
    if (csToggle) csToggle.checked = enabled;
}

document.getElementById("one-time-toggle-btn").addEventListener("click", () => {
    setOneTimeModeState(!isOneTimeMode);
});

function openChatRoom(partnerConn, bypassLock = false) {
    if (partnerConn.locked && !bypassLock) {
        pendingUnlockPartner = partnerConn;
        document.getElementById("unlock-pin-input").value = "";
        document.getElementById("lock-subtitle").innerText = `Enter password to unlock ${partnerConn.name}`;
        document.getElementById("cancel-chat-unlock-btn").classList.remove("hidden");
        document.getElementById("lock-overlay").classList.remove("hidden");
        return;
    }

    detachActiveChatListeners();
    activeChatToken += 1;
    const token = activeChatToken;
    messagesContainer.innerHTML = "";
    setOneTimeModeState(false);

    activePartner = partnerConn;
    activeRoomId = partnerConn.roomId;

    if (connectionsMap[partnerConn.username]) {
        connectionsMap[partnerConn.username].unreadCount = 0;
    }
    db.ref(`users/${currentUser.username}/connections/${partnerConn.username}`).update({ unreadCount: 0 });

    const avatarEl = document.getElementById("chat-partner-avatar");
    avatarEl.innerText = partnerConn.name.charAt(0).toUpperCase();
    avatarEl.style.backgroundColor = getAvatarColor(partnerConn.username);
    document.getElementById("chat-partner-name").innerText = partnerConn.name;

    showScreen("chat", true);

    const statusEl = document.getElementById("chat-partner-status");
    let latestPartnerPresence = { state: "offline", lastSeen: null };
    let isPartnerTyping = false;

    function updateHeaderStatusText() {
        if (isPartnerTyping) {
            statusEl.innerText = "typing...";
            statusEl.className = "status-typing";
        } else if (latestPartnerPresence.state === "online") {
            statusEl.innerText = "Online";
            statusEl.className = "status-online";
        } else if (latestPartnerPresence.lastSeen) {
            const t = new Date(latestPartnerPresence.lastSeen).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
            statusEl.innerText = `Last seen at ${t}`;
            statusEl.className = "status-offline";
        } else {
            statusEl.innerText = "Offline";
            statusEl.className = "status-offline";
        }
    }

    partnerStatusRef = db.ref(`users/${partnerConn.username}/status`);
    partnerStatusRef.on("value", snap => {
        if (token !== activeChatToken) return;
        latestPartnerPresence = snap.val() || { state: "offline", lastSeen: null };
        updateHeaderStatusText();
    });

    partnerTypingRef = db.ref(`rooms/${activeRoomId}/typing/${partnerConn.username}`);
    partnerTypingRef.on("value", snap => {
        if (token !== activeChatToken) return;
        isPartnerTyping = snap.val() === true;
        updateHeaderStatusText();
    });

    // Single deduplicated message listener
    activeMsgRef = db.ref(`rooms/${activeRoomId}/messages`);
    activeMsgRef.on("value", snap => {
        if (token !== activeChatToken) return;
        const data = snap.val();
        messagesContainer.innerHTML = "";
        if (!data) {
            refreshIcons();
            return;
        }

        const now = Date.now();
        const clearedAfter = activePartner ? (activePartner.clearedAfter || 0) : 0;
        const renderedIds = new Set();

        Object.entries(data).forEach(([msgId, msg]) => {
            if (renderedIds.has(msgId)) return;
            renderedIds.add(msgId);

            if (msg.expiresAt && now >= msg.expiresAt) {
                db.ref(`rooms/${activeRoomId}/messages/${msgId}`).remove();
                return;
            }
            if (msg.hiddenFor && msg.hiddenFor[currentUser.username]) return;
            if (clearedAfter && msg.timestamp <= clearedAfter) return;

            if (msg.sender !== currentUser.username && !msg.read) {
                db.ref(`rooms/${activeRoomId}/messages/${msgId}`).update({ read: true });
            }
            renderMessageBubble(msgId, msg);
        });

        refreshIcons();
        messagesContainer.scrollTop = messagesContainer.scrollHeight;
    });

    // Fast 1-second sweep for 5-second One-Time messages & 15-minute photos
    purgeInterval = setInterval(() => {
        if (token !== activeChatToken || !activeRoomId) return;
        const now = Date.now();
        db.ref(`rooms/${activeRoomId}/messages`).once("value", snap => {
            const data = snap.val();
            if (!data) return;
            Object.entries(data).forEach(([id, item]) => {
                if (item.expiresAt && now >= item.expiresAt) {
                    db.ref(`rooms/${activeRoomId}/messages/${id}`).remove();
                }
            });
        });
    }, 1000);
}

function leaveChatRoom(updateHistory = true) {
    stopVoiceRecording(false);
    if (activeRoomId && currentUser) {
        db.ref(`rooms/${activeRoomId}/typing/${currentUser.username}`).set(false);
    }
    detachActiveChatListeners();
    activeChatToken += 1;
    messagesContainer.innerHTML = "";
    activePartner = null;
    activeRoomId = null;
    renderChatList(document.getElementById("search-chats").value);
    showScreen("home", false);
    if (updateHistory) {
        history.replaceState({ screen: "home" }, "", "");
    }
}

document.getElementById("chat-back-btn").addEventListener("click", () => leaveChatRoom(true));

// Typing Indicator
let typingTimer = null;
messageInput.addEventListener("input", () => {
    if (!activeRoomId) return;
    db.ref(`rooms/${activeRoomId}/typing/${currentUser.username}`).set(true);
    clearTimeout(typingTimer);
    typingTimer = setTimeout(() => {
        if (activeRoomId) {
            db.ref(`rooms/${activeRoomId}/typing/${currentUser.username}`).set(false);
        }
    }, 1800);
});

// Send Text Message (Deduplicated)
let isSendingNow = false;
async function sendTextMessage() {
    const text = messageInput.value.trim();
    if (!text || !activeRoomId || isSendingNow) return;

    isSendingNow = true;
    const now = Date.now();
    const payload = {
        sender: currentUser.username,
        type: "text",
        text: text,
        timestamp: now,
        read: false
    };
    if (isOneTimeMode) {
        payload.expiresAt = now + FIVE_SECONDS_MS;
        payload.oneTime = true;
    }

    messageInput.value = "";
    db.ref(`rooms/${activeRoomId}/typing/${currentUser.username}`).set(false);
    try {
        await db.ref(`rooms/${activeRoomId}/messages`).push(payload);
        await db.ref(`rooms/${activeRoomId}/lastMessage`).set(payload);
    } finally {
        isSendingNow = false;
    }
}

document.getElementById("send-btn").addEventListener("click", sendTextMessage);
messageInput.addEventListener("keypress", (e) => {
    if (e.key === "Enter") sendTextMessage();
});

// Send Photo (15-Minute Auto-Delete, or 5s in One-Time Mode)
document.getElementById("attach-btn").addEventListener("click", () => {
    document.getElementById("image-input").click();
});

document.getElementById("image-input").addEventListener("change", async (e) => {
    const file = e.target.files[0];
    if (!file || !activeRoomId) return;

    try {
        const compressed = await compressImage(file, 800, 0.72);
        const now = Date.now();
        const expiryDuration = isOneTimeMode ? FIVE_SECONDS_MS : FIFTEEN_MINUTES_MS;
        const payload = {
            sender: currentUser.username,
            type: "image",
            imageData: compressed,
            timestamp: now,
            expiresAt: now + expiryDuration,
            oneTime: isOneTimeMode,
            read: false
        };

        await db.ref(`rooms/${activeRoomId}/messages`).push(payload);
        await db.ref(`rooms/${activeRoomId}/lastMessage`).set(payload);
    } catch (err) {
        alert("Failed to process image.");
    }
    e.target.value = "";
});

// ==========================================
// 13. VOICE MESSAGE RECORDING & SENDING
// ==========================================
const voiceBar = document.getElementById("voice-recording-bar");
const recTimerEl = document.getElementById("rec-timer");

document.getElementById("voice-btn").addEventListener("click", async () => {
    if (!activeRoomId) return;
    try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        audioChunks = [];
        mediaRecorder = new MediaRecorder(stream);

        mediaRecorder.ondataavailable = (ev) => {
            if (ev.data.size > 0) audioChunks.push(ev.data);
        };

        mediaRecorder.onstop = () => {
            stream.getTracks().forEach(t => t.stop());
        };

        mediaRecorder.start();
        recSeconds = 0;
        recTimerEl.innerText = "Recording 00:00";
        voiceBar.classList.remove("hidden");

        recTimerInterval = setInterval(() => {
            recSeconds += 1;
            const mins = String(Math.floor(recSeconds / 60)).padStart(2, "0");
            const secs = String(recSeconds % 60).padStart(2, "0");
            recTimerEl.innerText = `Recording ${mins}:${secs}`;
            if (recSeconds >= 60) {
                sendRecordedVoice();
            }
        }, 1000);
    } catch (err) {
        alert("Microphone permission is required to send voice messages.");
    }
});

function stopVoiceRecording(keepData = false) {
    if (recTimerInterval) {
        clearInterval(recTimerInterval);
        recTimerInterval = null;
    }
    voiceBar.classList.add("hidden");
    if (mediaRecorder && mediaRecorder.state !== "inactive") {
        if (!keepData) mediaRecorder.ondataavailable = null;
        mediaRecorder.stop();
    }
}

document.getElementById("cancel-voice-btn").addEventListener("click", () => {
    stopVoiceRecording(false);
});

async function sendRecordedVoice() {
    if (!mediaRecorder || mediaRecorder.state === "inactive") return;

    mediaRecorder.onstop = async () => {
        const blob = new Blob(audioChunks, { type: "audio/webm" });
        const reader = new FileReader();
        reader.onloadend = async () => {
            if (!activeRoomId) return;
            const now = Date.now();
            const payload = {
                sender: currentUser.username,
                type: "voice",
                audioData: reader.result,
                timestamp: now,
                read: false
            };
            if (isOneTimeMode) {
                payload.expiresAt = now + FIVE_SECONDS_MS;
                payload.oneTime = true;
            }
            await db.ref(`rooms/${activeRoomId}/messages`).push(payload);
            await db.ref(`rooms/${activeRoomId}/lastMessage`).set(payload);
        };
        reader.readAsDataURL(blob);
    };

    stopVoiceRecording(true);
}

document.getElementById("send-voice-btn").addEventListener("click", sendRecordedVoice);

// ==========================================
// 14. RENDER MESSAGE BUBBLE (EDIT, SKETCH REACTIONS, DELETE MODAL)
// ==========================================
function renderMessageBubble(msgId, msg) {
    const isMine = msg.sender === currentUser.username;
    const row = document.createElement("div");
    row.className = `msg-row ${isMine ? "sent" : "received"}`;

    const bubble = document.createElement("div");
    bubble.className = "msg-bubble";

    if (msg.type === "image") {
        const img = document.createElement("img");
        img.src = msg.imageData;
        img.className = "msg-image";
        img.addEventListener("click", () => openFullscreenViewer(msg.imageData));
        bubble.appendChild(img);

        const secsLeft = Math.max(1, Math.ceil((msg.expiresAt - Date.now()) / 1000));
        const labelText = msg.oneTime || secsLeft <= 10
            ? `One-time • Deletes in ${secsLeft}s`
            : `Deletes in ${Math.max(1, Math.ceil(secsLeft / 60))}m`;

        const expTag = document.createElement("span");
        expTag.className = "expiry-tag";
        expTag.innerHTML = `<i data-lucide="clock" class="tiny-icon"></i> ${labelText}`;
        bubble.appendChild(expTag);
    } else if (msg.type === "voice") {
        const audio = document.createElement("audio");
        audio.controls = true;
        audio.src = msg.audioData;
        audio.className = "msg-audio";
        bubble.appendChild(audio);

        if (msg.oneTime) {
            const expTag = document.createElement("span");
            expTag.className = "expiry-tag";
            expTag.innerHTML = `<i data-lucide="flame" class="tiny-icon"></i> One-time voice (5s)`;
            bubble.appendChild(expTag);
        }
    } else {
        const txt = document.createElement("span");
        txt.innerText = msg.text;
        bubble.appendChild(txt);

        if (msg.edited) {
            const ed = document.createElement("span");
            ed.className = "edited-tag";
            ed.innerText = "(edited)";
            bubble.appendChild(ed);
        }

        if (msg.oneTime) {
            const expTag = document.createElement("div");
            expTag.className = "expiry-tag";
            expTag.innerHTML = `<i data-lucide="flame" class="tiny-icon"></i> One-time (5s)`;
            bubble.appendChild(expTag);
        }
    }

    row.appendChild(bubble);

    // 3 Drawing-Style Mutually Exclusive Reactions (love, like, angry)
    const reactionTypes = ["love", "like", "angry"];
    const reactionsObj = msg.reactions || {};
    const reactStrip = document.createElement("div");
    reactStrip.className = "reaction-strip";

    reactionTypes.forEach(rType => {
        const usersMap = reactionsObj[rType] || {};
        const count = Object.keys(usersMap).length;
        const iReacted = !!usersMap[currentUser.username];

        const chip = document.createElement("button");
        chip.className = `react-chip ${iReacted ? "active-react" : ""}`;
        chip.innerHTML = `${getDrawingReactionSvg(rType)}${count > 0 ? `<span>${count}</span>` : ""}`;
        chip.style.opacity = count > 0 ? "1" : "0.68";
        chip.addEventListener("click", () => toggleExclusiveReaction(msgId, rType));
        reactStrip.appendChild(chip);
    });

    row.appendChild(reactStrip);

    // Footer: Time + Read Receipt + Edit + Delete Choice
    const footer = document.createElement("div");
    footer.className = "msg-footer";
    const timeStr = new Date(msg.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    const tickHtml = isMine
        ? (msg.read ? `<span class="tick-read">✓✓</span>` : `<span>✓</span>`)
        : "";

    footer.innerHTML = `<span>${timeStr}</span>${tickHtml}`;

    if (isMine && msg.type === "text") {
        const editBtn = document.createElement("button");
        editBtn.className = "msg-action-icon";
        editBtn.title = "Edit Message";
        editBtn.innerHTML = `<i data-lucide="pencil" class="tiny-icon"></i>`;
        editBtn.addEventListener("click", () => {
            editingMessageId = msgId;
            document.getElementById("edit-msg-input").value = msg.text;
            document.getElementById("edit-msg-modal").classList.remove("hidden");
            refreshIcons();
        });
        footer.appendChild(editBtn);
    }

    const delBtn = document.createElement("button");
    delBtn.className = "msg-action-icon";
    delBtn.title = "Delete Message";
    delBtn.innerHTML = `<i data-lucide="trash-2" class="tiny-icon"></i>`;
    delBtn.addEventListener("click", () => {
        openDeleteChoiceModal(
            { type: "msg", msgId: msgId },
            "Delete Message",
            "Do you want to delete this message only for you or permanently from the database for both users?"
        );
    });
    footer.appendChild(delBtn);

    row.appendChild(footer);
    messagesContainer.appendChild(row);
}

// Save Edited Message
document.getElementById("save-edit-msg-btn").addEventListener("click", async () => {
    const newText = document.getElementById("edit-msg-input").value.trim();
    if (!newText || !editingMessageId || !activeRoomId) return;

    await db.ref(`rooms/${activeRoomId}/messages/${editingMessageId}`).update({
        text: newText,
        edited: true
    });
    document.getElementById("edit-msg-modal").classList.add("hidden");
    editingMessageId = null;
});

function toggleExclusiveReaction(msgId, chosenType) {
    const types = ["love", "like", "angry"];
    const msgReactRef = db.ref(`rooms/${activeRoomId}/messages/${msgId}/reactions`);

    msgReactRef.once("value", snap => {
        const current = snap.val() || {};
        const wasAlreadySelected = current[chosenType] && current[chosenType][currentUser.username];

        types.forEach(t => {
            if (current[t] && current[t][currentUser.username]) {
                delete current[t][currentUser.username];
            }
        });

        if (!wasAlreadySelected) {
            if (!current[chosenType]) current[chosenType] = {};
            current[chosenType][currentUser.username] = true;
        }

        msgReactRef.set(current);
    });
}

// ==========================================
// 15. TRICKY FULLSCREEN IMAGE VIEWER & HIDDEN LONG-PRESS DOWNLOAD
// ==========================================
const ivModal = document.getElementById("image-viewer-modal");
const fullImg = document.getElementById("fullscreen-img");
let longPressTimer = null;

function openFullscreenViewer(src) {
    fullImg.src = src;
    ivModal.classList.remove("hidden");
    history.pushState({ screen: "chat", viewer: true }, "", "");
    refreshIcons();
}

function closeFullscreenViewer() {
    clearTimeout(longPressTimer);
    ivModal.classList.add("hidden");
    fullImg.src = "";
}

document.getElementById("close-iv-btn").addEventListener("click", closeFullscreenViewer);

function triggerSilentDownload() {
    if (!fullImg.src) return;
    const link = document.createElement("a");
    link.href = fullImg.src;
    link.download = `GHSConnect_${Date.now()}.jpg`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    alert("Photo saved to device.");
}

fullImg.addEventListener("touchstart", () => {
    clearTimeout(longPressTimer);
    longPressTimer = setTimeout(triggerSilentDownload, 1500);
});
fullImg.addEventListener("touchend", () => clearTimeout(longPressTimer));
fullImg.addEventListener("touchmove", () => clearTimeout(longPressTimer));

fullImg.addEventListener("mousedown", () => {
    clearTimeout(longPressTimer);
    longPressTimer = setTimeout(triggerSilentDownload, 1500);
});
fullImg.addEventListener("mouseup", () => clearTimeout(longPressTimer));
fullImg.addEventListener("mouseleave", () => clearTimeout(longPressTimer));

// ==========================================
// 16. FULL-PAGE CHAT SETTINGS SCREEN
// ==========================================
document.getElementById("room-options-btn").addEventListener("click", () => {
    if (!activePartner) return;
    const csAvatar = document.getElementById("cs-partner-avatar");
    csAvatar.innerText = activePartner.name.charAt(0).toUpperCase();
    csAvatar.style.backgroundColor = getAvatarColor(activePartner.username);

    document.getElementById("cs-partner-name").innerText = activePartner.name;
    document.getElementById("cs-partner-username").innerText = `@${activePartner.username}`;
    document.getElementById("cs-partner-bio").innerText = activePartner.bio || "Encrypted & Private";
    document.getElementById("cs-onetime-toggle").checked = isOneTimeMode;

    document.getElementById("cs-lock-title").innerText = activePartner.locked ? "Unlock This Chat" : "Lock This Chat";
    document.getElementById("cs-archive-title").innerText = activePartner.archived ? "Unarchive Conversation" : "Archive Conversation";

    showScreen("chatSettings", true);
});

document.getElementById("chat-settings-back-btn").addEventListener("click", () => {
    showScreen("chat", false);
});

document.getElementById("cs-onetime-toggle").addEventListener("change", (e) => {
    setOneTimeModeState(e.target.checked);
});

document.getElementById("cs-lock-btn").addEventListener("click", async () => {
    const nextLocked = !activePartner.locked;
    activePartner.locked = nextLocked;
    await db.ref(`users/${currentUser.username}/connections/${activePartner.username}`).update({ locked: nextLocked });
    document.getElementById("cs-lock-title").innerText = nextLocked ? "Unlock This Chat" : "Lock This Chat";
    alert(nextLocked ? "Chat locked with your password." : "Chat unlocked.");
});

document.getElementById("cs-archive-btn").addEventListener("click", async () => {
    const nextArchived = !activePartner.archived;
    activePartner.archived = nextArchived;
    await db.ref(`users/${currentUser.username}/connections/${activePartner.username}`).update({ archived: nextArchived });
    leaveChatRoom(true);
});

document.getElementById("cs-clear-btn").addEventListener("click", () => {
    openDeleteChoiceModal(
        { type: "clear" },
        "Clear Messages",
        "Clear all messages only for yourself or permanently from the database for both users?"
    );
});

document.getElementById("cs-delete-btn").addEventListener("click", () => {
    openDeleteChoiceModal(
        { type: "chat" },
        `Delete Chat with ${activePartner.name}`,
        "Delete this conversation only for yourself or permanently from the database for both users?"
    );
});

// ==========================================
// 17. SETTINGS HUB, PRIVACY POLICY & ACCOUNT DELETION
// ==========================================
function openSettingsHub() {
    document.getElementById("fb-menu-avatar").innerText = currentUser.name.charAt(0).toUpperCase();
    document.getElementById("fb-menu-avatar").style.backgroundColor = getAvatarColor(currentUser.username);
    document.getElementById("fb-menu-name").innerText = currentUser.name;
    document.getElementById("fb-menu-bio").innerText = currentUser.bio;
    document.getElementById("fb-menu-handle").innerText = `@${currentUser.username}`;

    document.getElementById("profile-avatar-letter").innerText = currentUser.name.charAt(0).toUpperCase();
    document.getElementById("profile-avatar-letter").style.backgroundColor = getAvatarColor(currentUser.username);
    document.getElementById("display-username").innerText = `@${currentUser.username}`;
    document.getElementById("edit-profile-name").value = currentUser.name;
    document.getElementById("edit-profile-bio").value = currentUser.bio;

    document.getElementById("notif-toggle").checked = securityPrefs.notifications !== false;
    document.getElementById("app-lock-toggle").checked = !!securityPrefs.appLock;
    document.getElementById("privacy-shield-toggle").checked = !!securityPrefs.privacyShield;

    resetDeleteConfirmation();
    renderThemeSwatches();
    closeSettingsSubpage();
    showScreen("settings");
}

function openSettingsSubpage(subId) {
    activeSettingsSubpage = subId;
    document.getElementById("settings-main-menu").classList.add("hidden");
    document.querySelectorAll(".settings-subpage").forEach(p => p.classList.add("hidden"));
    document.getElementById(subId).classList.remove("hidden");

    const titles = {
        "sub-profile": "Personal Information",
        "sub-themes": "Appearance & Themes",
        "sub-security": "Security & Notifications",
        "sub-privacy-policy": "Privacy Policy",
        "sub-developer": "Developer Profile"
    };
    document.getElementById("settings-header-title").innerText = titles[subId] || "Settings";
    history.pushState({ screen: "settings", sub: subId }, "", "");
    refreshIcons();
}

function closeSettingsSubpage() {
    activeSettingsSubpage = null;
    document.querySelectorAll(".settings-subpage").forEach(p => p.classList.add("hidden"));
    document.getElementById("settings-main-menu").classList.remove("hidden");
    document.getElementById("settings-header-title").innerText = "Settings & Privacy";
    refreshIcons();
}

document.querySelectorAll("[data-subpage]").forEach(btn => {
    btn.addEventListener("click", () => openSettingsSubpage(btn.dataset.subpage));
});

document.getElementById("settings-back-btn").addEventListener("click", () => {
    if (activeSettingsSubpage) {
        closeSettingsSubpage();
    } else {
        resetDeleteConfirmation();
        renderChatList();
        showScreen("home", false);
    }
});

document.getElementById("save-profile-btn").addEventListener("click", async () => {
    const newName = document.getElementById("edit-profile-name").value.trim();
    const newBio = document.getElementById("edit-profile-bio").value.trim() || "Encrypted & Private";
    if (!newName) {
        alert("Display name cannot be empty.");
        return;
    }

    currentUser.name = newName;
    currentUser.bio = newBio;
    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(currentUser));
    await db.ref(`users/${currentUser.username}`).update({ name: newName, bio: newBio });

    document.getElementById("fb-menu-name").innerText = newName;
    document.getElementById("fb-menu-bio").innerText = newBio;
    document.getElementById("profile-avatar-letter").innerText = newName.charAt(0).toUpperCase();
    alert("Profile updated.");
});

document.getElementById("copy-username-btn").addEventListener("click", () => {
    navigator.clipboard.writeText(`@${currentUser.username}`);
    alert(`Copied: @${currentUser.username}`);
});

document.getElementById("share-username-btn").addEventListener("click", () => {
    const msg = `Connect with me on GHS Connect! Username: @${currentUser.username}`;
    if (navigator.share) {
        navigator.share({ title: "GHS Connect Profile", text: msg });
    } else {
        navigator.clipboard.writeText(msg);
        alert("Username copied for sharing.");
    }
});

document.getElementById("notif-toggle").addEventListener("change", (e) => {
    securityPrefs.notifications = e.target.checked;
    localStorage.setItem(SECURITY_PREFS_KEY, JSON.stringify(securityPrefs));
    if (e.target.checked) requestNotificationPermission();
});

document.getElementById("app-lock-toggle").addEventListener("change", (e) => {
    securityPrefs.appLock = e.target.checked;
    localStorage.setItem(SECURITY_PREFS_KEY, JSON.stringify(securityPrefs));
});

document.getElementById("privacy-shield-toggle").addEventListener("change", (e) => {
    securityPrefs.privacyShield = e.target.checked;
    localStorage.setItem(SECURITY_PREFS_KEY, JSON.stringify(securityPrefs));
});

document.getElementById("logout-btn").addEventListener("click", async () => {
    if (!confirm("Sign out of your account?")) return;
    if (currentUser) {
        await db.ref(`users/${currentUser.username}/status`).set({
            state: "offline",
            lastSeen: firebase.database.ServerValue.TIMESTAMP
        });
    }
    clearChatListListeners();
    detachActiveChatListeners();
    localStorage.removeItem(USER_STORAGE_KEY);
    currentUser = null;
    showScreen("auth", false);
});

const deleteStep1Btn = document.getElementById("delete-step1-btn");
const deleteConfirmBox = document.getElementById("delete-confirm-box");
const deleteStep2Btn = document.getElementById("delete-step2-btn");

function resetDeleteConfirmation() {
    if (deleteTimerInterval) clearInterval(deleteTimerInterval);
    deleteStep1Btn.classList.remove("hidden");
    deleteConfirmBox.classList.add("hidden");
    deleteStep2Btn.disabled = true;
    deleteStep2Btn.innerText = "Wait 5s...";
}

deleteStep1Btn.addEventListener("click", () => {
    if (!confirm("Are you sure you want to permanently delete your account?")) return;
    deleteStep1Btn.classList.add("hidden");
    deleteConfirmBox.classList.remove("hidden");
    deleteStep2Btn.disabled = true;

    let secondsLeft = 5;
    deleteStep2Btn.innerText = `Confirm Delete (${secondsLeft}s)`;

    deleteTimerInterval = setInterval(() => {
        secondsLeft -= 1;
        if (secondsLeft > 0) {
            deleteStep2Btn.innerText = `Confirm Delete (${secondsLeft}s)`;
        } else {
            clearInterval(deleteTimerInterval);
            deleteStep2Btn.disabled = false;
            deleteStep2Btn.innerText = "Confirm Delete Now";
        }
    }, 1000);
});

document.getElementById("cancel-delete-btn").addEventListener("click", resetDeleteConfirmation);

deleteStep2Btn.addEventListener("click", async () => {
    if (currentUser && currentUser.username) {
        await db.ref(`users/${currentUser.username}`).remove();
    }
    clearChatListListeners();
    detachActiveChatListeners();
    localStorage.removeItem(USER_STORAGE_KEY);
    localStorage.removeItem(SECURITY_PREFS_KEY);
    currentUser = null;
    resetDeleteConfirmation();
    showScreen("auth", false);
});

// Start GHS Connect
initApp();
