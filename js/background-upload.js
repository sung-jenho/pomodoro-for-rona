/**
 * Background Upload Module
 * Allows users to upload custom background images/GIFs for each session type
 * Uses IndexedDB for persistence (large files don't fit in localStorage)
 */

const BackgroundUploadModule = (function () {
    'use strict';

    // ========================================
    // Configuration
    // ========================================
    const DB_NAME = 'pomodoro-backgrounds';
    const DB_VERSION = 1;
    const STORE_NAME = 'custom-backgrounds';
    const ACCEPTED_TYPES = ['image/gif', 'image/png', 'image/jpeg', 'image/webp', 'image/svg+xml'];
    const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB

    const SESSION_KEYS = ['idle', 'pomodoro', 'shortBreak', 'longBreak'];
    const SESSION_LABELS = {
        idle: 'Default',
        pomodoro: 'Focus',
        shortBreak: 'Short Break',
        longBreak: 'Long Break'
    };

    // Default GIFs per session key
    const DEFAULT_BACKGROUNDS = {
        idle: 'images/background.gif',
        pomodoro: 'images/focus.gif',
        shortBreak: 'images/short-break.gif',
        longBreak: 'images/long-break.gif'
    };

    let db = null;

    // ========================================
    // IndexedDB
    // ========================================
    function openDB() {
        return new Promise((resolve, reject) => {
            if (db) { resolve(db); return; }

            const request = indexedDB.open(DB_NAME, DB_VERSION);

            request.onupgradeneeded = (e) => {
                const database = e.target.result;
                if (!database.objectStoreNames.contains(STORE_NAME)) {
                    database.createObjectStore(STORE_NAME, { keyPath: 'sessionKey' });
                }
            };

            request.onsuccess = (e) => {
                db = e.target.result;
                resolve(db);
            };

            request.onerror = (e) => {
                console.warn('IndexedDB error:', e.target.error);
                reject(e.target.error);
            };
        });
    }

    function saveCustomBackground(sessionKey, dataURL) {
        return openDB().then(database => {
            return new Promise((resolve, reject) => {
                const tx = database.transaction(STORE_NAME, 'readwrite');
                const store = tx.objectStore(STORE_NAME);
                store.put({ sessionKey, dataURL, timestamp: Date.now() });
                tx.oncomplete = () => resolve();
                tx.onerror = (e) => reject(e.target.error);
            });
        });
    }

    function getCustomBackground(sessionKey) {
        return openDB().then(database => {
            return new Promise((resolve, reject) => {
                const tx = database.transaction(STORE_NAME, 'readonly');
                const store = tx.objectStore(STORE_NAME);
                const request = store.get(sessionKey);
                request.onsuccess = () => resolve(request.result ? request.result.dataURL : null);
                request.onerror = (e) => reject(e.target.error);
            });
        });
    }

    function deleteCustomBackground(sessionKey) {
        return openDB().then(database => {
            return new Promise((resolve, reject) => {
                const tx = database.transaction(STORE_NAME, 'readwrite');
                const store = tx.objectStore(STORE_NAME);
                store.delete(sessionKey);
                tx.oncomplete = () => resolve();
                tx.onerror = (e) => reject(e.target.error);
            });
        });
    }

    function getAllCustomBackgrounds() {
        return openDB().then(database => {
            return new Promise((resolve, reject) => {
                const tx = database.transaction(STORE_NAME, 'readonly');
                const store = tx.objectStore(STORE_NAME);
                const request = store.getAll();
                request.onsuccess = () => {
                    const result = {};
                    request.result.forEach(item => {
                        result[item.sessionKey] = item.dataURL;
                    });
                    resolve(result);
                };
                request.onerror = (e) => reject(e.target.error);
            });
        });
    }

    // ========================================
    // File Handling
    // ========================================
    function readFileAsDataURL(file) {
        return new Promise((resolve, reject) => {
            if (!ACCEPTED_TYPES.includes(file.type)) {
                reject(new Error('Invalid file type. Please upload an image (GIF, PNG, JPG, WebP, or SVG).'));
                return;
            }

            if (file.size > MAX_FILE_SIZE) {
                reject(new Error('File too large. Maximum size is 10MB.'));
                return;
            }

            const reader = new FileReader();
            reader.onload = (e) => resolve(e.target.result);
            reader.onerror = () => reject(new Error('Failed to read file.'));
            reader.readAsDataURL(file);
        });
    }

    // ========================================
    // Determine which session key is currently visible
    // ========================================
    function getActiveKey() {
        const activeTab = document.querySelector('.tab-btn.active');
        if (activeTab && activeTab.dataset.session) {
            return activeTab.dataset.session;
        }
        return 'idle';
    }

    // ========================================
    // Apply background directly on the .bg element
    // ========================================
    function applyLiveBackground(src) {
        const bgImg = document.querySelector('.bg');
        if (!bgImg) return;

        bgImg.style.opacity = '0';
        setTimeout(() => {
            bgImg.onload = () => { bgImg.style.opacity = '1'; };
            bgImg.onerror = () => { bgImg.style.opacity = '1'; };
            bgImg.src = src;
            // Fallback: if already cached, onload won't fire – restore opacity after short delay
            setTimeout(() => { bgImg.style.opacity = '1'; }, 600);
        }, 400);
    }

    // ========================================
    // UI Rendering
    // ========================================
    function renderUploadPanel() {
        const existing = document.getElementById('bg-upload-panel');
        if (existing) { existing.remove(); return; }

        const panel = document.createElement('div');
        panel.id = 'bg-upload-panel';
        panel.className = 'bg-upload-panel';
        panel.innerHTML = `
            <div class="bg-upload-header">
                <span class="bg-upload-title">Custom Backgrounds</span>
                <button class="bg-upload-close" aria-label="Close panel">&times;</button>
            </div>
            <div class="bg-upload-body"></div>
        `;

        document.body.appendChild(panel);

        // Close button
        panel.querySelector('.bg-upload-close').addEventListener('click', () => {
            panel.remove();
        });

        // Render rows
        const body = panel.querySelector('.bg-upload-body');
        getAllCustomBackgrounds().then(customs => {
            SESSION_KEYS.forEach(key => {
                body.appendChild(buildRow(key, customs[key] || null));
            });
        });
    }

    // Build a single row (reusable for updates)
    function buildRow(key, customURL) {
        const row = document.createElement('div');
        row.className = 'bg-upload-row';
        row.dataset.rowKey = key;
        row.innerHTML = `
            <span class="bg-upload-label">${SESSION_LABELS[key]}</span>
            <div class="bg-upload-actions">
                ${customURL ? `<img src="${customURL}" class="bg-upload-preview" alt="${SESSION_LABELS[key]} preview">` : ''}
                <label class="bg-upload-btn" title="Upload image for ${SESSION_LABELS[key]}">
                    <input type="file" accept="image/*" data-session="${key}" hidden>
                    Upload
                </label>
                ${customURL ? `<button class="bg-upload-remove" data-session="${key}" title="Remove custom image">Remove</button>` : ''}
            </div>
        `;

        // File input handler
        row.querySelector('input[type="file"]').addEventListener('change', handleFileSelect);

        // Remove button handler
        const removeBtn = row.querySelector('.bg-upload-remove');
        if (removeBtn) {
            removeBtn.addEventListener('click', handleRemove);
        }

        return row;
    }

    // Replace just one row inside the panel without closing it
    function refreshRow(key, customURL) {
        const panel = document.getElementById('bg-upload-panel');
        if (!panel) return; // Panel not open — nothing to update visually

        const existingRow = panel.querySelector(`.bg-upload-row[data-row-key="${key}"]`);
        const newRow = buildRow(key, customURL);

        if (existingRow) {
            existingRow.replaceWith(newRow);
        } else {
            panel.querySelector('.bg-upload-body').appendChild(newRow);
        }
    }

    function handleFileSelect(event) {
        const file = event.target.files[0];
        const sessionKey = event.target.dataset.session;
        if (!file || !sessionKey) return;

        readFileAsDataURL(file).then(dataURL => {
            return saveCustomBackground(sessionKey, dataURL).then(() => dataURL);
        }).then(dataURL => {
            // ── Real-time background update ──────────────────────────────────
            const activeKey = getActiveKey();
            if (sessionKey === activeKey) {
                applyLiveBackground(dataURL);
            }
            // ── Refresh just this row in the panel ───────────────────────────
            refreshRow(sessionKey, dataURL);
        }).catch(err => {
            alert(err.message);
        });
    }

    function handleRemove(event) {
        const sessionKey = event.target.dataset.session;
        if (!sessionKey) return;

        deleteCustomBackground(sessionKey).then(() => {
            // ── Real-time background restore ─────────────────────────────────
            const activeKey = getActiveKey();
            if (sessionKey === activeKey) {
                applyLiveBackground(DEFAULT_BACKGROUNDS[sessionKey] || DEFAULT_BACKGROUNDS.idle);
            }
            // ── Refresh just this row in the panel ───────────────────────────
            refreshRow(sessionKey, null);
        });
    }

    // ========================================
    // Initialization
    // ========================================
    function init() {
        // Init gallery lottie
        const lottieContainer = document.getElementById('gallery-lottie');
        if (lottieContainer && typeof lottie !== 'undefined') {
            lottie.loadAnimation({
                container: lottieContainer,
                renderer: 'svg',
                loop: true,
                autoplay: true,
                path: 'lottiefiles/gallery.json'
            });
        }

        // Add the toggle button to the UI
        const toggleBtn = document.getElementById('bg-upload-toggle');
        if (toggleBtn) {
            toggleBtn.addEventListener('click', renderUploadPanel);
        }

        // Pre-open DB
        openDB().catch(() => { });
    }

    // ========================================
    // Public API
    // ========================================
    return {
        init,
        getCustomBackground,
        renderUploadPanel
    };
})();
