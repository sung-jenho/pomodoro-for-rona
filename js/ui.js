/**
 * UI Module
 * Handles all DOM manipulation and UI updates
 */

const UIModule = (function () {
    'use strict';

    // ========================================
    // DOM Element Cache
    // ========================================
    const elements = {
        timerDisplay: null,
        sessionLabel: null,
        sessionCounter: null,
        sessionIndicators: null,
        startBtn: null,
        pauseBtn: null,
        resetBtn: null,
        tabBtns: null,
        progressRing: null,
        appContainer: null
    };

    // ========================================
    // Configuration
    // ========================================
    const SESSION_LABELS = {
        pomodoro: 'Focus Time',
        shortBreak: 'Short Break',
        longBreak: 'Long Break'
    };

    const PROGRESS_CIRCUMFERENCE = 565.48; // 2 * PI * 90

    const BACKGROUNDS = {
        idle: 'images/background.gif',
        pomodoro: 'images/focus.gif',
        shortBreak: 'images/short-break.gif',
        longBreak: 'images/long-break.gif'
    };

    let sessionManuallySelected = false;

    // ========================================
    // Initialization
    // ========================================
    function init() {
        cacheElements();
        return elements;
    }

    function cacheElements() {
        elements.timerDisplay = document.getElementById('timer-display');
        elements.sessionLabel = document.getElementById('session-label');
        elements.sessionCounter = document.getElementById('session-counter');
        elements.sessionIndicators = document.querySelectorAll('.indicator');
        elements.startBtn = document.getElementById('start-btn');
        elements.pauseBtn = document.getElementById('pause-btn');
        elements.resetBtn = document.getElementById('reset-btn');
        elements.tabBtns = document.querySelectorAll('.tab-btn');
        elements.progressRing = document.querySelector('.progress-ring-progress');
        elements.appContainer = document.querySelector('.app-container');
    }

    // ========================================
    // Timer Display Updates
    // ========================================
    function updateTimerDisplay(formattedTime) {
        if (elements.timerDisplay) {
            elements.timerDisplay.textContent = formattedTime;
        }
    }

    function updateSessionLabel(sessionType) {
        if (elements.sessionLabel) {
            elements.sessionLabel.textContent = SESSION_LABELS[sessionType] || sessionType;
        }
    }

    function updateSessionCounter(sessionCount, totalSessions) {
        if (elements.sessionCounter) {
            elements.sessionCounter.textContent = `Session ${sessionCount} of ${totalSessions}`;
        }
    }

    // ========================================
    // Progress Ring Updates
    // ========================================
    function updateProgressRing(progress) {
        if (elements.progressRing) {
            const offset = PROGRESS_CIRCUMFERENCE * (1 - progress);
            elements.progressRing.style.strokeDashoffset = offset;
        }
    }

    function resetProgressRing() {
        updateProgressRing(1);
    }

    // ========================================
    // Session Indicators
    // ========================================
    function updateSessionIndicators(completedCount, totalSessions) {
        elements.sessionIndicators.forEach((indicator, index) => {
            const isCompleted = index < completedCount;
            indicator.classList.toggle('completed', isCompleted);
            indicator.setAttribute('aria-label',
                `Session ${index + 1} ${isCompleted ? 'complete' : 'incomplete'}`
            );
        });
    }

    // ========================================
    // Background Management
    // ========================================
    function updateBackground(sessionType) {
        const bgImg = document.querySelector('.bg');
        // Only change background if the user has explicitly selected a session
        const targetKey = sessionManuallySelected ? sessionType : 'idle';
        const defaultSrc = BACKGROUNDS[targetKey];

        // Check for custom uploaded background first
        if (typeof BackgroundUploadModule !== 'undefined') {
            BackgroundUploadModule.getCustomBackground(targetKey).then(customURL => {
                if (customURL) {
                    applyBackgroundSrc(bgImg, customURL);
                } else if (defaultSrc) {
                    applyBackgroundSrc(bgImg, defaultSrc);
                }
            });
        } else if (bgImg && defaultSrc) {
            applyBackgroundSrc(bgImg, defaultSrc);
        }
    }

    function applyBackgroundSrc(bgImg, newSrc) {
        if (!bgImg) return;
        const currentSrc = bgImg.getAttribute('src') || bgImg.src;
        // For data URLs, compare directly; for file paths, compare filenames
        const isNewDataURL = newSrc.startsWith('data:');
        const isCurrentDataURL = currentSrc.startsWith('data:');

        let isSame;
        if (isNewDataURL && isCurrentDataURL) {
            // Both data URLs — compare first 200 chars (full comparison is too slow for large GIFs)
            isSame = currentSrc.substring(0, 200) === newSrc.substring(0, 200);
        } else if (!isNewDataURL && !isCurrentDataURL) {
            // Both file paths — compare filenames
            const targetFilename = newSrc.split('/').pop();
            const currentFilename = currentSrc.split('/').pop().split('?')[0];
            isSame = currentFilename === targetFilename;
        } else {
            isSame = false;
        }

        if (!isSame) {
            bgImg.style.opacity = '0';
            setTimeout(() => {
                bgImg.src = newSrc;
                bgImg.onload = () => {
                    bgImg.style.opacity = '1';
                };
            }, 800);
        }
    }

    function markSessionSelected() {
        sessionManuallySelected = true;
    }

    function resetBackground() {
        sessionManuallySelected = false;
        const bgImg = document.querySelector('.bg');
        if (!bgImg) return;

        // Check for custom idle background first
        if (typeof BackgroundUploadModule !== 'undefined') {
            BackgroundUploadModule.getCustomBackground('idle').then(customURL => {
                if (customURL) {
                    applyBackgroundSrc(bgImg, customURL);
                } else {
                    applyBackgroundSrc(bgImg, BACKGROUNDS.idle);
                }
            });
        } else {
            applyBackgroundSrc(bgImg, BACKGROUNDS.idle);
        }
    }

    // ========================================
    // Theme Management
    // ========================================
    function setTheme(sessionType) {
        if (!elements.appContainer) return;

        // Remove all theme classes
        elements.appContainer.classList.remove(
            'theme-pomodoro',
            'theme-shortBreak',
            'theme-longBreak'
        );

        // Add appropriate theme class
        elements.appContainer.classList.add(`theme-${sessionType}`);
    }

    // ========================================
    // Button States
    // ========================================
    function setRunningState(isRunning) {
        if (elements.startBtn && elements.pauseBtn) {
            elements.startBtn.disabled = isRunning;
            elements.pauseBtn.disabled = !isRunning;

            // Update start button text
            elements.startBtn.innerHTML = createButtonContent('play', 'Start');
        }

        // Add running class for animation
        if (elements.appContainer) {
            elements.appContainer.classList.toggle('timer-running', isRunning);
        }
    }

    function createButtonContent(icon, text) {
        const icons = {
            play: '<polygon points="5,3 19,12 5,21"></polygon>',
            pause: '<rect x="6" y="4" width="4" height="16"></rect><rect x="14" y="4" width="4" height="16"></rect>'
        };

        return `
            <svg class="btn-icon" viewBox="0 0 24 24" aria-hidden="true">
                ${icons[icon] || icons.play}
            </svg>
            ${text}
        `;
    }

    // ========================================
    // Tab Management
    // ========================================
    function setActiveTab(sessionType, isRunning) {
        elements.tabBtns.forEach(btn => {
            const isActive = sessionManuallySelected && btn.dataset.session === sessionType;
            btn.classList.toggle('active', isActive);
            btn.setAttribute('aria-selected', isActive);
            btn.setAttribute('tabindex', isActive ? '0' : '-1');
        });
    }

    // ========================================
    // Notifications & Animations
    // ========================================
    function showSessionComplete() {
        if (elements.appContainer) {
            elements.appContainer.classList.add('session-complete');
            setTimeout(() => {
                elements.appContainer.classList.remove('session-complete');
            }, 500);
        }
    }

    // ========================================
    // Audio Alarm System
    // ========================================
    let audioContext = null;
    let alarmTimeout = null;

    function initAudioContext() {
        if (!audioContext) {
            audioContext = new (window.AudioContext || window.webkitAudioContext)();
        }
        // Resume context if suspended (browser autoplay policy)
        if (audioContext.state === 'suspended') {
            audioContext.resume();
        }
        return audioContext;
    }

    function playAlarmSound(repeatCount = 3) {
        const ctx = initAudioContext();
        if (!ctx) return;

        const alarmType = localStorage.getItem('pomodoro-alarm-type') || 'digital';
        let currentRepeat = 0;

        function playSynthetic() {
            if (currentRepeat >= repeatCount) return;

            const gainNode = ctx.createGain();
            gainNode.connect(ctx.destination);

            let duration = 0.3;
            let nextTimeout = 400;

            if (alarmType === 'digital') {
                const osc = ctx.createOscillator();
                osc.type = 'square';
                osc.frequency.setValueAtTime(880, ctx.currentTime);
                osc.connect(gainNode);

                gainNode.gain.setValueAtTime(0, ctx.currentTime);
                gainNode.gain.linearRampToValueAtTime(0.1, ctx.currentTime + 0.05);
                gainNode.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.1);
                gainNode.gain.setValueAtTime(0, ctx.currentTime + 0.15);
                gainNode.gain.linearRampToValueAtTime(0.1, ctx.currentTime + 0.2);
                gainNode.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.3);

                duration = 0.3;
                nextTimeout = 600;

                osc.start(ctx.currentTime);
                osc.stop(ctx.currentTime + duration);
            }
            else if (alarmType === 'softBell') {
                const osc = ctx.createOscillator();
                osc.type = 'sine';
                osc.frequency.setValueAtTime(659.25, ctx.currentTime); // E5
                osc.connect(gainNode);

                gainNode.gain.setValueAtTime(0, ctx.currentTime);
                gainNode.gain.linearRampToValueAtTime(0.6, ctx.currentTime + 0.02);
                gainNode.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1.2);

                duration = 1.2;
                nextTimeout = 1400;

                osc.start(ctx.currentTime);
                osc.stop(ctx.currentTime + duration);
            }
            else if (alarmType === 'gong') {
                const osc = ctx.createOscillator();
                osc.type = 'triangle';
                osc.frequency.setValueAtTime(130.81, ctx.currentTime); // C3

                const osc2 = ctx.createOscillator();
                osc2.type = 'sine';
                osc2.frequency.setValueAtTime(138.59, ctx.currentTime); // C#3

                osc.connect(gainNode);
                osc2.connect(gainNode);

                gainNode.gain.setValueAtTime(0, ctx.currentTime);
                gainNode.gain.linearRampToValueAtTime(0.8, ctx.currentTime + 0.1);
                gainNode.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 2.5);

                duration = 2.5;
                nextTimeout = 2800; // Gong repeats slower

                osc.start(ctx.currentTime);
                osc2.start(ctx.currentTime);
                osc.stop(ctx.currentTime + duration);
                osc2.stop(ctx.currentTime + duration);
            } else {
                // Fallback basic beep
                const osc = ctx.createOscillator();
                osc.type = 'sine';
                osc.frequency.setValueAtTime(880, ctx.currentTime);
                osc.connect(gainNode);
                gainNode.gain.setValueAtTime(0, ctx.currentTime);
                gainNode.gain.linearRampToValueAtTime(0.5, ctx.currentTime + 0.05);
                gainNode.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.3);
                osc.start(ctx.currentTime);
                osc.stop(ctx.currentTime + 0.3);
            }

            currentRepeat++;
            if (currentRepeat < repeatCount) {
                alarmTimeout = setTimeout(playSynthetic, nextTimeout);
            }
        }

        playSynthetic();
    }

    function playPreWarningTick() {
        const ctx = initAudioContext();
        if (!ctx) return;

        const enabled = localStorage.getItem('pomodoro-prewarning') !== 'false';
        if (!enabled) return;

        const gainNode = ctx.createGain();
        gainNode.connect(ctx.destination);

        const osc = ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(1046.50, ctx.currentTime); // C6
        osc.connect(gainNode);

        gainNode.gain.setValueAtTime(0, ctx.currentTime);
        gainNode.gain.linearRampToValueAtTime(0.15, ctx.currentTime + 0.02);
        gainNode.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.2);

        osc.start(ctx.currentTime);
        osc.stop(ctx.currentTime + 0.2);
    }

    function stopAlarmSound() {
        if (alarmTimeout) {
            clearTimeout(alarmTimeout);
            alarmTimeout = null;
        }
    }

    function requestNotificationPermission() {
        if ('Notification' in window && Notification.permission === 'default') {
            Notification.requestPermission();
        }
    }

    function showNotification(title, body) {
        if ('Notification' in window && Notification.permission === 'granted') {
            new Notification(title, {
                body,
                icon: 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><text y=".9em" font-size="90">🍅</text></svg>'
            });
        }
    }

    // ========================================
    // Full Update Method
    // ========================================
    function update(timerState) {
        const {
            timeRemaining,
            totalTime,
            currentSession,
            completedPomodoros,
            isRunning,
            sessionCount,
            formattedTime
        } = timerState;

        // Calculate progress
        const progress = totalTime > 0 ? timeRemaining / totalTime : 1;

        // Update all UI elements
        updateTimerDisplay(formattedTime || formatTime(timeRemaining));
        updateProgressRing(progress);
        updateSessionLabel(currentSession);
        updateSessionCounter(sessionCount, 4);
        updateSessionIndicators(completedPomodoros, 4);
        setActiveTab(currentSession, isRunning);
        setTheme(currentSession);
        updateBackground(currentSession);
        setRunningState(isRunning);
    }

    function formatTime(seconds) {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }

    // ========================================
    // Event Listener Setup
    // ========================================
    function getElements() {
        return elements;
    }

    // ========================================
    // Public API
    // ========================================
    return {
        init,
        update,
        getElements,

        // Individual update methods
        updateTimerDisplay,
        updateSessionLabel,
        updateSessionCounter,
        updateProgressRing,
        resetProgressRing,
        updateSessionIndicators,
        setTheme,
        setRunningState,
        setActiveTab,
        showSessionComplete,

        // Notifications
        requestNotificationPermission,
        showNotification,

        // Audio Alarm
        playAlarmSound,
        stopAlarmSound,
        playPreWarningTick,

        // Background
        resetBackground,
        updateBackground,
        markSessionSelected
    };
})();

// Export for module systems (optional)
if (typeof module !== 'undefined' && module.exports) {
    module.exports = UIModule;
}
