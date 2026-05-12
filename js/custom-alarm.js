/**
 * Custom Alarm Module
 * Allows users to upload custom MP3/WAV for session complete sound
 */

const CustomAlarmModule = (function () {
    'use strict';

    const STORAGE_KEY = 'pomodoro-custom-alarm';
    const FILENAME_KEY = 'pomodoro-custom-alarm-filename';
    const MAX_SIZE = 5 * 1024 * 1024; // 5MB limit

    let audioElement = null;
    let currentAudioBlob = null;
    let currentFilename = null;

    function showPanel() {
        const container = document.getElementById('custom-alarm');
        if (container) container.classList.add('visible');
    }

    function hidePanel() {
        const container = document.getElementById('custom-alarm');
        if (container) container.classList.remove('visible');
    }

    function togglePanel() {
        const container = document.getElementById('custom-alarm');
        if (!container) return;
        container.classList.toggle('visible');
    }

    function init() {
        const container = document.getElementById('custom-alarm');
        if (!container) return;

        // Init notif lottie
        const lottieContainer = document.getElementById('notif-lottie');
        if (lottieContainer && typeof lottie !== 'undefined') {
            lottie.loadAnimation({
                container: lottieContainer,
                renderer: 'svg',
                loop: true,
                autoplay: true,
                path: 'lottiefiles/notif.json'
            });
        }

        // Toggle button (like settings/background upload)
        const toggleBtn = document.getElementById('custom-alarm-toggle');
        toggleBtn?.addEventListener('click', (e) => {
            e.stopPropagation();
            togglePanel();
        });

        document.addEventListener('click', (e) => {
            if (!container.classList.contains('visible')) return;
            const t = e.target;
            if (toggleBtn && (t === toggleBtn || toggleBtn.contains(t))) return;
            if (container.contains(t)) return;
            hidePanel();
        });

        const uploadInput = container.querySelector('.alarm-upload-input');
        const playBtn = container.querySelector('.alarm-play-btn');
        const clearBtn = container.querySelector('.alarm-clear-btn');
        const statusText = container.querySelector('.alarm-status');

        loadSavedAlarm();

        uploadInput?.addEventListener('change', (e) => {
            const file = e.target.files?.[0];
            if (!file) return;

            if (file.size > MAX_SIZE) {
                showStatus('File too large. Max 5MB.', true);
                return;
            }

            const validTypes = ['audio/mpeg', 'audio/wav', 'audio/mp3', 'audio/wave', 'audio/x-wav'];
            if (!validTypes.includes(file.type) && !file.name.match(/\.(mp3|wav)$/i)) {
                showStatus('Invalid format. Use MP3 or WAV.', true);
                return;
            }

            currentAudioBlob = file;
            const url = URL.createObjectURL(file);
            
            if (!audioElement) {
                audioElement = new Audio();
            }
            audioElement.src = url;

            currentFilename = file.name;

            // Save to localStorage as base64
            const reader = new FileReader();
            reader.onload = () => {
                try {
                    localStorage.setItem(STORAGE_KEY, reader.result);
                    localStorage.setItem(FILENAME_KEY, file.name);
                    showStatus('Custom alarm set!', false);
                    updateUI();
                } catch (e) {
                    showStatus('File too large to save.', true);
                }
            };
            reader.readAsDataURL(file);
        });

        playBtn?.addEventListener('click', () => {
            if (audioElement) {
                audioElement.currentTime = 0;
                audioElement.play().catch(() => {
                    showStatus('Could not play audio.', true);
                });
            }
        });

        clearBtn?.addEventListener('click', () => {
            clearAlarm();
        });
    }

    function loadSavedAlarm() {
        const saved = localStorage.getItem(STORAGE_KEY);
        const savedFilename = localStorage.getItem(FILENAME_KEY);
        if (saved) {
            if (!audioElement) {
                audioElement = new Audio();
            }
            audioElement.src = saved;
            currentAudioBlob = saved;
            currentFilename = savedFilename;
            updateUI();
        }
    }

    function showStatus(msg, isError) {
        const container = document.getElementById('custom-alarm');
        const status = container?.querySelector('.alarm-status');
        if (status) {
            status.textContent = msg;
            status.style.color = isError ? 'var(--color-accent)' : 'var(--color-text-muted)';
            setTimeout(() => {
                status.textContent = '';
            }, 3000);
        }
    }

    function updateUI() {
        const container = document.getElementById('custom-alarm');
        if (!container) return;

        const hasCustom = !!currentAudioBlob;
        container.classList.toggle('has-custom', hasCustom);

        const uploadBtn = container.querySelector('.alarm-upload-btn');
        if (uploadBtn) {
            uploadBtn.textContent = hasCustom && currentFilename ? currentFilename : 'Choose File';
        }
    }

    function clearAlarm() {
        currentAudioBlob = null;
        currentFilename = null;
        if (audioElement) {
            audioElement.src = '';
        }
        localStorage.removeItem(STORAGE_KEY);
        localStorage.removeItem(FILENAME_KEY);
        updateUI();
        showStatus('Custom alarm cleared.', false);
    }

    function play() {
        if (audioElement && currentAudioBlob) {
            audioElement.currentTime = 0;
            audioElement.play().catch(() => {});
        }
    }

    function hasCustomAlarm() {
        return !!currentAudioBlob;
    }

    return {
        init,
        play,
        hasCustomAlarm
    };
})();
