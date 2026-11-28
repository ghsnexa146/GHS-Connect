// ==========================================
// 1. FIREBASE CONFIGURATION (PinDrop Live Config)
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

// ==========================================
// 2. SOLID COLOR THEMES (12 Palettes - Default: Clean White & Deep Blue)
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
    localStorage.setItem("pindrop_solid_theme", t.id);
    renderThemeSwatches();
}

function renderThemeSwatches() {
    const grid = document.getElementById("theme-swatch-grid");
    if (!grid) return;
    const activeId = localStorage.getItem("pindrop_solid_theme") || "default-blue";
    grid.innerHTML = "";
    SOLID_THEMES.forEach(t => {
        const btn = document.createElement("button");
        btn.className = `theme-swatch-btn ${t.id === activeId ? "active-theme" : ""}`;
        btn.innerHTML = `
            <span class="swatch-dot" style="background-color:${t.primary};"></span>
            <span>${t.name}</span>
        `;
        btn.addEventListener("click", () => applySolidTheme(t.id));
        grid.appendChild(btn);
    });
}

// Apply saved theme or Default Light Blue immediately
applySolidTheme(localStorage.getItem("pindrop_solid_theme") || "default-blue");

// ==========================================
// 3. PERSISTENT PROFILE, ROOMS & SECURITY STATE
// ==========================================
const PROFILE_STORAGE_KEY = "pindrop_permanent_profile_v2";
const ROOMS_STORAGE_KEY = "pindrop_saved_rooms_v2";
const SECURITY_PREFS_KEY = "pindrop_security_prefs_v2";
const THIRTY_MINUTES_MS = 30 * 60 * 1000;

let userProfile = JSON.parse(localStorage.getItem(PROFILE_STORAGE_KEY)) || null;
let savedRooms = JSON.parse(localStorage.getItem(ROOMS_STORAGE_KEY)) || [];
let securityPrefs = JSON.parse(localStorage.getItem(SECURITY_PREFS_KEY)) || { appLock: false, privacyShield: true };

let activeRoom = null;
let cryptoKey = null;
let isViewOnceMode = false;
let editingMessageId = null;
let editingOldPayload = null;
let messagesRef = null;
let purgeInterval = null;
let deleteTimerInterval = null;

function refreshIcons() {
    if (window.lucide) {
        lucide.createIcons();
    }
}

// ==========================================
// 4. WEB CRYPTO API (AES-256-GCM END-TO-END ENCRYPTION)
// ==========================================
async function sha256(text) {
    const encoder = new TextEncoder();
    const hashBuffer = await crypto.subtle.digest("SHA-256", encoder.encode(text));
    return Array.from(new Uint8Array(hashBuffer)).map(b => b.toString(16).padStart(2, "0")).join("");
}

async function deriveRoomKey(secretCode) {
    const enc = new TextEncoder();
    const keyMaterial = await crypto.subtle.importKey(
        "raw",
        enc.encode(secretCode),
        { name: "PBKDF2" },
        false,
        ["deriveKey"]
    );
    return crypto.subtle.deriveKey(
        {
            name: "PBKDF2",
            salt: enc.encode("PinDrop_Permanent_Vault_2026"),
            iterations: 100000,
            hash: "SHA-256"
        },
        keyMaterial,
        { name: "AES-GCM", length: 256 },
        false,
        ["encrypt", "decrypt"]
    );
}

async function encryptData(plainObj) {
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const encoded = new TextEncoder().encode(JSON.stringify(plainObj));
    const cipherBuffer = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, cryptoKey, encoded);
    return {
        iv: btoa(String.fromCharCode(...iv)),
        cipher: btoa(String.fromCharCode(...new Uint8Array(cipherBuffer)))
    };
}

async function decryptData(encObj) {
    try {
        const iv = Uint8Array.from(atob(encObj.iv), c => c.charCodeAt(0));
        const cipher = Uint8Array.from(atob(encObj.cipher), c => c.charCodeAt(0));
        const decryptedBuffer = await crypto.subtle.decrypt({ name: "AES-GCM", iv }, cryptoKey, cipher);
        return JSON.parse(new TextDecoder().decode(decryptedBuffer));
    } catch (e) {
        return null;
    }
}

// ==========================================
// 5. IMAGE COMPRESSION (Client-Side Canvas)
// ==========================================
function compressImage(file, maxWidth = 800, quality = 0.7) {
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

// ==========================================
// 6. NAVIGATION, DROPDOWN MENU & PRIVACY LOCKS
// ==========================================
const screens = {
    onboarding: document.getElementById("onboarding-screen"),
    home: document.getElementById("home-screen"),
    chat: document.getElementById("chat-screen"),
    settings: document.getElementById("settings-hub-screen")
};

function showScreen(screenName) {
    Object.values(screens).forEach(s => s.classList.add("hidden"));
    screens[screenName].classList.remove("hidden");
    refreshIcons();
}

// Privacy Shield on Tab Switch
document.addEventListener("visibilitychange", () => {
    const curtain = document.getElementById("privacy-curtain");
    if (securityPrefs.privacyShield && document.hidden) {
        curtain.classList.remove("hidden");
    } else {
        curtain.classList.add("hidden");
    }
});

// Disable Copy & Context Menu
document.addEventListener("contextmenu", e => e.preventDefault());
document.addEventListener("copy", e => e.preventDefault());

// Close Modals
document.querySelectorAll(".close-modal").forEach(btn => {
    btn.addEventListener("click", () => {
        document.getElementById(btn.dataset.target).classList.add("hidden");
    });
});

document.getElementById("onboard-about-btn").addEventListener("click", () => {
    document.getElementById("dev-info-modal").classList.remove("hidden");
    refreshIcons();
});

// Home Dropdown Menu Logic
const homeDropdown = document.getElementById("home-dropdown");
document.getElementById("home-menu-btn").addEventListener("click", (e) => {
    e.stopPropagation();
    homeDropdown.classList.toggle("hidden");
});

document.addEventListener("click", () => {
    homeDropdown.classList.add("hidden");
});

document.querySelectorAll(".dropdown-item[data-nav]").forEach(btn => {
    btn.addEventListener("click", () => {
        homeDropdown.classList.add("hidden");
        openSettingsHub(btn.dataset.nav);
    });
});

document.getElementById("dropdown-about-btn").addEventListener("click", () => {
    homeDropdown.classList.add("hidden");
    document.getElementById("dev-info-modal").classList.remove("hidden");
    refreshIcons();
});

// Panic Quick Lock Button
document.getElementById("panic-lock-btn").addEventListener("click", () => {
    if (!userProfile) return;
    document.getElementById("unlock-pin-input").value = "";
    document.getElementById("lock-overlay").classList.remove("hidden");
    refreshIcons();
});

document.getElementById("unlock-app-btn").addEventListener("click", async () => {
    const enteredPin = document.getElementById("unlock-pin-input").value.trim();
    const enteredHash = await sha256(enteredPin);
    if (enteredHash === userProfile.pinHash) {
        document.getElementById("lock-overlay").classList.add("hidden");
    } else {
        alert("Incorrect Security PIN.");
    }
});

// ==========================================
// 7. STRUCTURED SETTINGS HUB & TABS
// ==========================================
function openSettingsHub(initialTab = "profile") {
    document.getElementById("profile-avatar-letter").innerText = userProfile.name.charAt(0).toUpperCase();
    document.getElementById("edit-profile-name").value = userProfile.name;
    document.getElementById("edit-profile-bio").value = userProfile.bio;
    document.getElementById("display-uid").innerText = userProfile.uid;

    document.getElementById("app-lock-toggle").checked = !!securityPrefs.appLock;
    document.getElementById("privacy-shield-toggle").checked = !!securityPrefs.privacyShield;

    // Reset account delete box
    resetDeleteConfirmation();
    renderThemeSwatches();
    switchSettingsTab(initialTab);
    showScreen("settings");
}

function switchSettingsTab(tabKey) {
    document.querySelectorAll(".tab-pill").forEach(pill => {
        pill.classList.toggle("active", pill.dataset.tab === tabKey);
    });
    document.querySelectorAll(".settings-tab-pane").forEach(pane => {
        pane.classList.add("hidden");
    });
    document.getElementById(`tab-${tabKey}`).classList.remove("hidden");
    const titles = {
        profile: "My Profile & ID",
        appearance: "Themes & Appearance",
        security: "Privacy & Security",
        developer: "Developer Info"
    };
    document.getElementById("settings-hub-title").innerText = titles[tabKey] || "Settings";
    refreshIcons();
}

document.querySelectorAll(".tab-pill").forEach(pill => {
    pill.addEventListener("click", () => switchSettingsTab(pill.dataset.tab));
});

document.getElementById("settings-back-btn").addEventListener("click", () => {
    resetDeleteConfirmation();
    renderSavedChatList();
    showScreen("home");
});

// Security Toggles
document.getElementById("app-lock-toggle").addEventListener("change", (e) => {
    securityPrefs.appLock = e.target.checked;
    localStorage.setItem(SECURITY_PREFS_KEY, JSON.stringify(securityPrefs));
});

document.getElementById("privacy-shield-toggle").addEventListener("change", (e) => {
    securityPrefs.privacyShield = e.target.checked;
    localStorage.setItem(SECURITY_PREFS_KEY, JSON.stringify(securityPrefs));
});

// Copy & Share Permanent ID
document.getElementById("copy-uid-btn").addEventListener("click", () => {
    navigator.clipboard.writeText(userProfile.uid);
    alert("Permanent ID copied: " + userProfile.uid);
});

document.getElementById("share-uid-btn").addEventListener("click", () => {
    const shareText = `Connect with me on PinDrop! My Permanent ID: ${userProfile.uid}`;
    if (navigator.share) {
        navigator.share({ title: "PinDrop ID", text: shareText });
    } else {
        navigator.clipboard.writeText(shareText);
        alert("ID details copied to clipboard for sharing.");
    }
});

// ==========================================
// 8. PERMANENT ACCOUNT CREATION & TWO-STEP DELETE (5s TIMER)
// ==========================================
function initApp() {
    if (userProfile && userProfile.uid) {
        renderSavedChatList();
        showScreen("home");
        if (securityPrefs.appLock) {
            document.getElementById("lock-overlay").classList.remove("hidden");
        }
    } else {
        showScreen("onboarding");
    }
    refreshIcons();
}

document.getElementById("create-profile-btn").addEventListener("click", async () => {
    const name = document.getElementById("setup-name").value.trim();
    const bio = document.getElementById("setup-bio").value.trim() || "Encrypted & Private";
    const pin = document.getElementById("setup-pin").value.trim();

    if (!name || pin.length < 4) {
        alert("Please enter your Display Name and a 4 to 8 digit Security PIN.");
        return;
    }

    const uid = "PD-" + Math.random().toString(36).substring(2, 8).toUpperCase();
    const pinHash = await sha256(pin);

    userProfile = {
        uid: uid,
        name: name,
        bio: bio,
        pinHash: pinHash,
        createdAt: Date.now()
    };

    localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(userProfile));
    await db.ref(`users/${uid}`).set({
        name: name,
        bio: bio,
        createdAt: userProfile.createdAt
    });

    renderSavedChatList();
    showScreen("home");
});

document.getElementById("save-profile-btn").addEventListener("click", async () => {
    const updatedName = document.getElementById("edit-profile-name").value.trim();
    const updatedBio = document.getElementById("edit-profile-bio").value.trim();
    if (!updatedName) {
        alert("Display name cannot be empty.");
        return;
    }

    userProfile.name = updatedName;
    userProfile.bio = updatedBio || "Encrypted & Private";
    localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(userProfile));
    document.getElementById("profile-avatar-letter").innerText = userProfile.name.charAt(0).toUpperCase();

    await db.ref(`users/${userProfile.uid}`).update({
        name: userProfile.name,
        bio: userProfile.bio
    });

    alert("Profile updated and saved permanently.");
});

// Two-Step Account Deletion with 5-Second Delay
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
    const firstCheck = confirm("Are you sure you want to initiate permanent account deletion?");
    if (!firstCheck) return;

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
    if (userProfile && userProfile.uid) {
        await db.ref(`users/${userProfile.uid}`).remove();
    }
    localStorage.removeItem(PROFILE_STORAGE_KEY);
    localStorage.removeItem(ROOMS_STORAGE_KEY);
    localStorage.removeItem(SECURITY_PREFS_KEY);
    userProfile = null;
    savedRooms = [];
    resetDeleteConfirmation();
    showScreen("onboarding");
});

// ==========================================
// 9. SAVED CHATS LIST & SINGLE-INPUT SECRET CODE
// ==========================================
function saveRoomsToLocal() {
    localStorage.setItem(ROOMS_STORAGE_KEY, JSON.stringify(savedRooms));
}

function renderSavedChatList(filterText = "") {
    const container = document.getElementById("chat-list-container");
    container.innerHTML = "";

    const filtered = savedRooms.filter(r => r.label.toLowerCase().includes(filterText.toLowerCase()));

    if (filtered.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <i data-lucide="message-square-lock"></i>
                <h3>No Saved Secret Rooms</h3>
                <p>Tap "New Secret Code" below to enter a shared code and start chatting.</p>
            </div>
        `;
        refreshIcons();
        return;
    }

    filtered.sort((a, b) => (b.lastUpdated || 0) - (a.lastUpdated || 0));

    filtered.forEach(room => {
        const item = document.createElement("div");
        item.className = "chat-item";
        const timeText = room.lastUpdated
            ? new Date(room.lastUpdated).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
            : "";

        item.innerHTML = `
            <div class="room-avatar">${room.label.charAt(0).toUpperCase()}</div>
            <div class="chat-item-info">
                <div class="chat-item-top">
                    <h3>${room.label}</h3>
                    <span class="chat-time">${timeText}</span>
                </div>
                <p class="chat-preview">${room.lastPreview || "Tap to open encrypted chat"}</p>
            </div>
        `;
        item.addEventListener("click", () => openChatRoom(room));
        container.appendChild(item);
    });
    refreshIcons();
}

document.getElementById("search-chats").addEventListener("input", (e) => {
    renderSavedChatList(e.target.value);
});

document.getElementById("new-chat-fab").addEventListener("click", () => {
    document.getElementById("new-room-code").value = "";
    document.getElementById("new-room-modal").classList.remove("hidden");
    refreshIcons();
});

// Single Secret Code Input -> Auto-Resolve Room Profile Name
document.getElementById("confirm-add-room-btn").addEventListener("click", async () => {
    const secretCode = document.getElementById("new-room-code").value.trim();
    if (!secretCode) {
        alert("Please enter a Secret Shared Code.");
        return;
    }

    const roomHash = await sha256("PinDrop_Room_" + secretCode);
    cryptoKey = await deriveRoomKey(secretCode);

    // Register current user presence in room metadata so partner sees real profile name
    await db.ref(`rooms/${roomHash}/members/${userProfile.uid}`).set({
        name: userProfile.name,
        bio: userProfile.bio,
        joinedAt: Date.now()
    });

    // Fetch partner's account name automatically if present
    let resolvedLabel = "Room • " + roomHash.slice(0, 6).toUpperCase();
    const membersSnap = await db.ref(`rooms/${roomHash}/members`).once("value");
    const members = membersSnap.val();
    if (members) {
        const partnerEntry = Object.entries(members).find(([uid]) => uid !== userProfile.uid);
        if (partnerEntry && partnerEntry[1].name) {
            resolvedLabel = partnerEntry[1].name;
        }
    }

    let existing = savedRooms.find(r => r.roomHash === roomHash);
    if (!existing) {
        existing = {
            roomHash: roomHash,
            label: resolvedLabel,
            secretCode: secretCode,
            lastPreview: "Encrypted room connected",
            lastUpdated: Date.now()
        };
        savedRooms.push(existing);
    } else if (resolvedLabel && !resolvedLabel.startsWith("Room •")) {
        existing.label = resolvedLabel;
    }

    saveRoomsToLocal();
    document.getElementById("new-room-modal").classList.add("hidden");
    openChatRoom(existing);
});

// ==========================================
// 10. ACTIVE CONVERSATION LOGIC
// ==========================================
const messagesContainer = document.getElementById("messages-container");
const messageInput = document.getElementById("message-input");
const viewOnceBtn = document.getElementById("view-once-btn");
const editBanner = document.getElementById("edit-banner");

async function openChatRoom(room) {
    activeRoom = room;
    cryptoKey = await deriveRoomKey(room.secretCode);

    // Sync latest partner name dynamically
    db.ref(`rooms/${room.roomHash}/members`).once("value", snap => {
        const members = snap.val();
        if (members) {
            const partnerEntry = Object.entries(members).find(([uid]) => uid !== userProfile.uid);
            if (partnerEntry && partnerEntry[1].name) {
                activeRoom.label = partnerEntry[1].name;
                saveRoomsToLocal();
                document.getElementById("active-room-name").innerText = activeRoom.label;
                document.getElementById("active-room-avatar").innerText = activeRoom.label.charAt(0).toUpperCase();
            }
        }
    });

    document.getElementById("active-room-name").innerText = room.label;
    document.getElementById("active-room-avatar").innerText = room.label.charAt(0).toUpperCase();

    showScreen("chat");
    listenToMessages();
    startAutoPurgeWorker();
}

document.getElementById("back-home-btn").addEventListener("click", () => {
    if (messagesRef) messagesRef.off();
    if (purgeInterval) clearInterval(purgeInterval);
    activeRoom = null;
    cryptoKey = null;
    editingMessageId = null;
    editBanner.classList.add("hidden");
    renderSavedChatList();
    showScreen("home");
});

document.getElementById("room-info-btn").addEventListener("click", () => {
    document.getElementById("rename-room-input").value = activeRoom.label;
    document.getElementById("room-options-modal").classList.remove("hidden");
    refreshIcons();
});

document.getElementById("save-room-name-btn").addEventListener("click", () => {
    const newName = document.getElementById("rename-room-input").value.trim();
    if (newName) {
        activeRoom.label = newName;
        saveRoomsToLocal();
        document.getElementById("active-room-name").innerText = newName;
        document.getElementById("active-room-avatar").innerText = newName.charAt(0).toUpperCase();
        document.getElementById("room-options-modal").classList.add("hidden");
    }
});

document.getElementById("clear-history-btn").addEventListener("click", async () => {
    if (confirm("Delete all messages in this chat for everyone?")) {
        await db.ref(`rooms/${activeRoom.roomHash}/messages`).remove();
        activeRoom.lastPreview = "Chat cleared";
        activeRoom.lastUpdated = Date.now();
        saveRoomsToLocal();
        document.getElementById("room-options-modal").classList.add("hidden");
    }
});

document.getElementById("remove-chat-btn").addEventListener("click", () => {
    if (confirm("Remove this chat room from your saved list?")) {
        savedRooms = savedRooms.filter(r => r.roomHash !== activeRoom.roomHash);
        saveRoomsToLocal();
        document.getElementById("room-options-modal").classList.add("hidden");
        document.getElementById("back-home-btn").click();
    }
});

viewOnceBtn.addEventListener("click", () => {
    isViewOnceMode = !isViewOnceMode;
    viewOnceBtn.classList.toggle("active-burn", isViewOnceMode);
});

document.getElementById("cancel-edit-btn").addEventListener("click", () => {
    editingMessageId = null;
    editingOldPayload = null;
    editBanner.classList.add("hidden");
    messageInput.value = "";
});

async function sendTextMessage() {
    const text = messageInput.value.trim();
    if (!text || !activeRoom) return;

    const now = Date.now();

    if (editingMessageId && editingOldPayload) {
        const updatedHistory = editingOldPayload.history || [];
        updatedHistory.push({
            text: editingOldPayload.text,
            editedAt: now
        });

        const newPayload = {
            ...editingOldPayload,
            text: text,
            edited: true,
            history: updatedHistory
        };

        const encrypted = await encryptData(newPayload);
        await db.ref(`rooms/${activeRoom.roomHash}/messages/${editingMessageId}`).update({
            enc: encrypted,
            updatedAt: now
        });

        editingMessageId = null;
        editingOldPayload = null;
        editBanner.classList.add("hidden");
        messageInput.value = "";
        return;
    }

    const payload = {
        senderId: userProfile.uid,
        senderName: userProfile.name,
        type: "text",
        text: text,
        viewOnce: isViewOnceMode,
        edited: false,
        history: [],
        timestamp: now
    };

    const encrypted = await encryptData(payload);
    await db.ref(`rooms/${activeRoom.roomHash}/messages`).push({
        enc: encrypted,
        createdAt: now,
        expiresAt: null
    });

    activeRoom.lastPreview = isViewOnceMode ? "View-once secret message" : text;
    activeRoom.lastUpdated = now;
    saveRoomsToLocal();

    messageInput.value = "";
    if (isViewOnceMode) {
        isViewOnceMode = false;
        viewOnceBtn.classList.remove("active-burn");
    }
}

document.getElementById("send-btn").addEventListener("click", sendTextMessage);
messageInput.addEventListener("keypress", (e) => {
    if (e.key === "Enter") sendTextMessage();
});

document.getElementById("attach-btn").addEventListener("click", () => {
    document.getElementById("image-input").click();
});

document.getElementById("image-input").addEventListener("change", async (e) => {
    const file = e.target.files[0];
    if (!file || !activeRoom) return;

    try {
        const compressedBase64 = await compressImage(file, 800, 0.7);
        const now = Date.now();
        const expiresAt = now + THIRTY_MINUTES_MS;

        const payload = {
            senderId: userProfile.uid,
            senderName: userProfile.name,
            type: "image",
            imageData: compressedBase64,
            viewOnce: isViewOnceMode,
            timestamp: now,
            expiresAt: expiresAt
        };

        const encrypted = await encryptData(payload);
        await db.ref(`rooms/${activeRoom.roomHash}/messages`).push({
            enc: encrypted,
            createdAt: now,
            expiresAt: expiresAt
        });

        activeRoom.lastPreview = "Encrypted photo (30m auto-delete)";
        activeRoom.lastUpdated = now;
        saveRoomsToLocal();

        if (isViewOnceMode) {
            isViewOnceMode = false;
            viewOnceBtn.classList.remove("active-burn");
        }
    } catch (err) {
        alert("Could not process image.");
    }
    e.target.value = "";
});

// ==========================================
// 11. REAL-TIME LISTENER, REACTIONS & HISTORY
// ==========================================
function listenToMessages() {
    messagesRef = db.ref(`rooms/${activeRoom.roomHash}/messages`);
    messagesRef.on("value", async (snapshot) => {
        messagesContainer.innerHTML = "";
        const data = snapshot.val();
        if (!data) {
            refreshIcons();
            return;
        }

        const now = Date.now();
        const entries = Object.entries(data);

        for (const [msgId, rawMsg] of entries) {
            if (rawMsg.expiresAt && now >= rawMsg.expiresAt) {
                db.ref(`rooms/${activeRoom.roomHash}/messages/${msgId}`).remove();
                continue;
            }

            const decrypted = await decryptData(rawMsg.enc);
            if (!decrypted) continue;

            renderMessageBubble(msgId, decrypted, rawMsg.reactions || {});
        }

        refreshIcons();
        messagesContainer.scrollTop = messagesContainer.scrollHeight;
    });
}

function renderMessageBubble(msgId, msg, reactions) {
    const isMine = msg.senderId === userProfile.uid;
    const row = document.createElement("div");
    row.className = `msg-row ${isMine ? "sent" : "received"}`;

    const senderLabel = document.createElement("span");
    senderLabel.className = "msg-sender";
    senderLabel.innerText = isMine ? "You" : msg.senderName;
    row.appendChild(senderLabel);

    const bubble = document.createElement("div");
    bubble.className = "msg-bubble";

    if (msg.viewOnce) {
        const pill = document.createElement("div");
        pill.className = "view-once-pill";
        pill.innerHTML = isMine
            ? `<i data-lucide="flame"></i><span>View-Once Secret Sent</span>`
            : `<i data-lucide="flame"></i><span>Tap to View Secret</span>`;
        if (!isMine) {
            pill.addEventListener("click", () => openViewOnceSecret(msgId, msg));
        }
        bubble.appendChild(pill);
    } else if (msg.type === "image") {
        const img = document.createElement("img");
        img.src = msg.imageData;
        img.className = "msg-image";
        bubble.appendChild(img);

        const minsLeft = Math.max(1, Math.ceil((msg.expiresAt - Date.now()) / 60000));
        const expTag = document.createElement("span");
        expTag.className = "expiry-tag";
        expTag.innerHTML = `<i data-lucide="clock" class="tiny-icon"></i> Deletes in ${minsLeft}m`;
        bubble.appendChild(expTag);
    } else {
        const textNode = document.createElement("div");
        textNode.innerText = msg.text;
        bubble.appendChild(textNode);
    }

    row.appendChild(bubble);

    if (!msg.viewOnce) {
        const reactStrip = document.createElement("div");
        reactStrip.className = "reaction-strip";
        const iconReactions = [
            { key: "heart", icon: "heart" },
            { key: "like", icon: "thumbs-up" },
            { key: "check", icon: "check-circle-2" }
        ];

        iconReactions.forEach(item => {
            const usersMap = reactions[item.key] || {};
            const count = Object.keys(usersMap).length;
            const chip = document.createElement("button");
            chip.className = `react-chip ${usersMap[userProfile.uid] ? "active-react" : ""}`;
            chip.innerHTML = count > 0
                ? `<i data-lucide="${item.icon}"></i><span>${count}</span>`
                : `<i data-lucide="${item.icon}"></i>`;
            chip.style.opacity = count > 0 ? "1" : "0.5";
            chip.addEventListener("click", () => toggleReaction(msgId, item.key));
            reactStrip.appendChild(chip);
        });
        row.appendChild(reactStrip);
    }

    const footer = document.createElement("div");
    footer.className = "msg-footer";
    const timeStr = new Date(msg.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    footer.innerHTML = `<span>${timeStr}</span>`;

    if (msg.edited) {
        const editBadge = document.createElement("span");
        editBadge.className = "edited-badge";
        editBadge.innerText = "(edited)";
        editBadge.addEventListener("click", () => showEditHistory(msg));
        footer.appendChild(editBadge);
    }

    if (isMine) {
        const actions = document.createElement("span");
        actions.className = "msg-actions";

        if (msg.type === "text" && !msg.viewOnce) {
            const editBtn = document.createElement("button");
            editBtn.title = "Edit Message";
            editBtn.innerHTML = `<i data-lucide="pencil" class="tiny-icon"></i>`;
            editBtn.addEventListener("click", () => {
                editingMessageId = msgId;
                editingOldPayload = msg;
                messageInput.value = msg.text;
                editBanner.classList.remove("hidden");
                messageInput.focus();
                refreshIcons();
            });
            actions.appendChild(editBtn);
        }

        const delBtn = document.createElement("button");
        delBtn.title = "Delete for Everyone";
        delBtn.innerHTML = `<i data-lucide="trash-2" class="tiny-icon"></i>`;
        delBtn.addEventListener("click", () => {
            db.ref(`rooms/${activeRoom.roomHash}/messages/${msgId}`).remove();
        });
        actions.appendChild(delBtn);
        footer.appendChild(actions);
    }

    row.appendChild(footer);
    messagesContainer.appendChild(row);
}

function openViewOnceSecret(msgId, msg) {
    const modal = document.getElementById("view-once-modal");
    const body = document.getElementById("view-once-body");
    body.innerHTML = "";

    if (msg.type === "image") {
        const img = document.createElement("img");
        img.src = msg.imageData;
        body.appendChild(img);
    } else {
        const p = document.createElement("p");
        p.style.fontSize = "1.05rem";
        p.innerText = msg.text;
        body.appendChild(p);
    }

    modal.classList.remove("hidden");
    refreshIcons();

    document.getElementById("burn-now-btn").onclick = () => {
        db.ref(`rooms/${activeRoom.roomHash}/messages/${msgId}`).remove();
        modal.classList.add("hidden");
        body.innerHTML = "";
    };
}

function showEditHistory(msg) {
    const list = document.getElementById("history-list");
    list.innerHTML = "";

    (msg.history || []).forEach((item, idx) => {
        const div = document.createElement("div");
        div.className = "history-item";
        const t = new Date(item.editedAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
        div.innerHTML = `<p>${item.text}</p><small>Version ${idx + 1} • Edited at ${t}</small>`;
        list.appendChild(div);
    });

    const currentDiv = document.createElement("div");
    currentDiv.className = "history-item";
    currentDiv.innerHTML = `<p><strong>${msg.text}</strong></p><small>Current Version</small>`;
    list.appendChild(currentDiv);

    document.getElementById("history-modal").classList.remove("hidden");
    refreshIcons();
}

function toggleReaction(msgId, reactionKey) {
    const ref = db.ref(`rooms/${activeRoom.roomHash}/messages/${msgId}/reactions/${reactionKey}/${userProfile.uid}`);
    ref.once("value", snap => {
        if (snap.exists()) {
            ref.remove();
        } else {
            ref.set(true);
        }
    });
}

function startAutoPurgeWorker() {
    if (purgeInterval) clearInterval(purgeInterval);
    purgeInterval = setInterval(() => {
        if (!activeRoom) return;
        const now = Date.now();
        db.ref(`rooms/${activeRoom.roomHash}/messages`).once("value", snap => {
            const data = snap.val();
            if (!data) return;
            Object.entries(data).forEach(([id, item]) => {
                if (item.expiresAt && now >= item.expiresAt) {
                    db.ref(`rooms/${activeRoom.roomHash}/messages/${id}`).remove();
                }
            });
        });
    }, 30000);
}

// Start App
initApp();
