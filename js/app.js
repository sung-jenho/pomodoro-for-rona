/**
 * App Module
 * Main application initialization and event binding
 * Coordinates between Timer and UI modules
 */

const App = (function () {
    'use strict';

    // ========================================
    // State
    // ========================================
    let isInitialized = false;

    // ========================================
    // Initialization
    // ========================================
    function init() {
        if (isInitialized) {
            console.warn('App already initialized');
            return;
        }

        // Initialize UI and get cached elements
        const elements = UIModule.init();

        // Initialize Ambient Sounds
        AmbientSoundsModule.init();

        // Initialize Background Upload
        BackgroundUploadModule.init();

        // Initialize Settings
        SettingsModule.init();

        // Initialize Garden
        GardenModule.init();

        // Initialize Quick Notes
        QuickNotesModule.init();

        // Initialize Weather
        WeatherModule.init();

        // Listen for weather suggestion clicks
        document.addEventListener('applyWeatherSuggestion', (e) => {
            const sound = e.detail.sound;
            const slider = document.querySelector(`.volume-slider[data-sound="${sound}"]`);
            if (slider) {
                slider.value = 70;
                slider.dispatchEvent(new Event('input', { bubbles: true }));
            }
        });

        // Initialize Focus Companion
        FocusCompanionModule.init();

        // Initialize Daily Quote
        DailyQuoteModule.init();

        // Initialize Custom Alarm
        CustomAlarmModule.init();

        // Initialize Stretch Prompts
        StretchPromptModule.init();

        // Spotify Widget - plain player without header

        // Generate animated favicon from timer.json Lottie animation
        (function initFavicon() {
            const wrapper = document.createElement('div');
            wrapper.style.cssText = 'position:fixed;top:0;left:0;width:64px;height:64px;z-index:-9999;opacity:0;overflow:hidden;';
            document.body.appendChild(wrapper);

            const anim = lottie.loadAnimation({
                container: wrapper,
                renderer: 'svg',
                loop: true,
                autoplay: true,
                path: 'lottiefiles/timer.json'
            });

            let faviconLink = null;
            const frameRate = 15; // 15fps for favicon animation
            const interval = 1000 / frameRate;

            function updateFavicon() {
                const svgEl = wrapper.querySelector('svg');
                if (svgEl) {
                    svgEl.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
                    const svgStr = new XMLSerializer().serializeToString(svgEl);
                    const blob = new Blob([svgStr], { type: 'image/svg+xml' });
                    const url = URL.createObjectURL(blob);

                    if (!faviconLink) {
                        faviconLink = document.querySelector('link[rel*="icon"]');
                        if (!faviconLink) {
                            faviconLink = document.createElement('link');
                            faviconLink.rel = 'icon';
                            document.head.appendChild(faviconLink);
                        }
                    }
                    faviconLink.href = url;
                    faviconLink.type = 'image/svg+xml';
                }
            }

            anim.addEventListener('DOMLoaded', () => {
                updateFavicon();
                setInterval(updateFavicon, interval);
            });
        })();

        // Bind all event listeners
        bindTimerEvents();
        bindUIEvents(elements);
        bindKeyboardShortcuts();

        // Request notification permission
        UIModule.requestNotificationPermission();

        // Set initial UI state
        updateUI();

        // Render weekly stats
        StatsModule.renderWeeklyStats();

        isInitialized = true;
        console.log('Pomodoro Timer initialized');
    }

    // ========================================
    // Timer Event Handlers
    // ========================================
    function bindTimerEvents() {
        TimerModule.on('tick', (data) => {
            UIModule.updateTimerDisplay(TimerModule.formatTime(data.timeRemaining));
            UIModule.updateProgressRing(data.progress);

            // 1-minute pre-warning for breaks
            if (data.timeRemaining === 60) {
                const session = TimerModule.getCurrentSession();
                if (session === TimerModule.SESSION_TYPES.SHORT_BREAK || session === TimerModule.SESSION_TYPES.LONG_BREAK) {
                    UIModule.playPreWarningTick();
                }
            }
        });

        // Timer started
        TimerModule.on('start', () => {
            updateUI();
            AmbientSoundsModule.startSession();
        });

        // Timer paused
        TimerModule.on('pause', () => {
            updateUI();
            AmbientSoundsModule.stopSession();
        });

        // Timer reset
        TimerModule.on('reset', () => {
            AmbientSoundsModule.stopSession();
            UIModule.resetBackground();
            updateUI();
        });

        // Session changed manually
        TimerModule.on('sessionChange', () => {
            // Show quick notes for focus sessions, hide for breaks
            const session = TimerModule.getCurrentSession();
            if (session === TimerModule.SESSION_TYPES.POMODORO) {
                QuickNotesModule.show();
            } else {
                QuickNotesModule.hide();
            }
            updateUI();
        });

        // Session completed
        TimerModule.on('sessionComplete', (data) => {
            const sessionLabel = getSessionLabel(data.session);

            // Stop ambient sounds
            AmbientSoundsModule.stopSession();

            // Show visual feedback
            UIModule.showSessionComplete();

            // Show notification
            UIModule.showNotification(
                'Session Complete! 🎉',
                `${sessionLabel} finished. ${getNextSessionMessage(data.completedPomodoros)}`
            );

            // Play sound if available
            playNotificationSound();

            // Notify garden: break was taken properly (not skipped)
            if (data.session === TimerModule.SESSION_TYPES.SHORT_BREAK || data.session === TimerModule.SESSION_TYPES.LONG_BREAK) {
                GardenModule.onBreakTaken();
                FocusCompanionModule.onBreakStart();
            }

            // Suggest stretch when a pomodoro completes (break is about to start)
            if (data.session === TimerModule.SESSION_TYPES.POMODORO) {
                StretchPromptModule.onBreakStart();
            }
            if (data.session === TimerModule.SESSION_TYPES.LONG_BREAK) {
                FocusCompanionModule.onLongBreak();
            }
        });

        // Pomodoro completed
        TimerModule.on('pomodoroComplete', (data) => {
            UIModule.updateSessionIndicators(
                data.count,
                TimerModule.POMODOROS_BEFORE_LONG_BREAK
            );

            // Record focus session for weekly stats
            StatsModule.recordFocusSession();

            // Grow the garden plant
            GardenModule.onPomodoroComplete();

            // Companion celebrates
            FocusCompanionModule.onSessionComplete();
        });

        // Auto-switch between sessions
        TimerModule.on('autoSwitch', () => {
            updateUI();
        });
    }

    // ========================================
    // UI Event Handlers
    // ========================================
    function bindUIEvents(elements) {
        // Start button
        elements.startBtn?.addEventListener('click', handleStart);

        // Pause button
        elements.pauseBtn?.addEventListener('click', handlePause);

        // Reset button
        elements.resetBtn?.addEventListener('click', handleReset);

        // Session tabs
        elements.tabBtns?.forEach(btn => {
            btn.addEventListener('click', handleTabClick);

            // Keyboard navigation for tabs
            btn.addEventListener('keydown', handleTabKeydown);
        });
    }

    // ========================================
    // Button Handlers
    // ========================================
    function handleStart() {
        TimerModule.start();
        FocusCompanionModule.onSessionStart();
        DailyQuoteModule.show();
    }

    function handlePause() {
        TimerModule.pause();
    }

    function handleReset() {
        TimerModule.reset();
    }

    function handleTabClick(event) {
        const sessionType = event.currentTarget.dataset.session;
        const currentSession = TimerModule.getCurrentSession();

        // Detect break-skipping: switching from a break to focus while timer was running
        if ((currentSession === TimerModule.SESSION_TYPES.SHORT_BREAK || currentSession === TimerModule.SESSION_TYPES.LONG_BREAK)
            && sessionType === TimerModule.SESSION_TYPES.POMODORO
            && TimerModule.isRunning()) {
            GardenModule.onBreakSkipped();
        }

        UIModule.markSessionSelected();
        if (sessionType) {
            TimerModule.setSession(sessionType);
        }
    }

    // ========================================
    // Keyboard Navigation
    // ========================================
    function handleTabKeydown(event) {
        const tabs = Array.from(UIModule.getElements().tabBtns);
        const currentIndex = tabs.indexOf(event.currentTarget);
        let nextIndex;

        switch (event.key) {
            case 'ArrowLeft':
            case 'ArrowUp':
                event.preventDefault();
                nextIndex = currentIndex > 0 ? currentIndex - 1 : tabs.length - 1;
                tabs[nextIndex].focus();
                break;

            case 'ArrowRight':
            case 'ArrowDown':
                event.preventDefault();
                nextIndex = currentIndex < tabs.length - 1 ? currentIndex + 1 : 0;
                tabs[nextIndex].focus();
                break;

            case 'Home':
                event.preventDefault();
                tabs[0].focus();
                break;

            case 'End':
                event.preventDefault();
                tabs[tabs.length - 1].focus();
                break;
        }
    }

    // ========================================
    // Keyboard Shortcuts
    // ========================================
    function bindKeyboardShortcuts() {
        document.addEventListener('keydown', (event) => {
            // Ignore if user is typing in an input
            if (event.target.tagName === 'INPUT' || event.target.tagName === 'TEXTAREA') {
                return;
            }

            switch (event.key.toLowerCase()) {
                case ' ':
                    // Space: Toggle start/pause
                    event.preventDefault();
                    toggleTimer();
                    break;

                case 'r':
                    // R: Reset timer
                    event.preventDefault();
                    handleReset();
                    break;

                case '1':
                    // 1: Focus session
                    event.preventDefault();
                    detectBreakSkip(TimerModule.SESSION_TYPES.POMODORO);
                    TimerModule.setSession(TimerModule.SESSION_TYPES.POMODORO);
                    break;

                case '2':
                    // 2: Short break
                    event.preventDefault();
                    detectBreakSkip(TimerModule.SESSION_TYPES.SHORT_BREAK);
                    TimerModule.setSession(TimerModule.SESSION_TYPES.SHORT_BREAK);
                    break;

                case '3':
                    // 3: Long break
                    event.preventDefault();
                    detectBreakSkip(TimerModule.SESSION_TYPES.LONG_BREAK);
                    TimerModule.setSession(TimerModule.SESSION_TYPES.LONG_BREAK);
                    break;

                case 'n':
                    // N: Toggle quick notes
                    event.preventDefault();
                    QuickNotesModule.toggle();
                    break;

                case 'b':
                    // B: Toggle focus buddy
                    event.preventDefault();
                    FocusCompanionModule.toggle();
                    break;
            }
        });
    }

    function detectBreakSkip(targetSession) {
        const currentSession = TimerModule.getCurrentSession();
        // Detect break-skipping: switching from a running break to focus
        if ((currentSession === TimerModule.SESSION_TYPES.SHORT_BREAK || currentSession === TimerModule.SESSION_TYPES.LONG_BREAK)
            && targetSession === TimerModule.SESSION_TYPES.POMODORO
            && TimerModule.isRunning()) {
            GardenModule.onBreakSkipped();
        }
    }

    function toggleTimer() {
        if (TimerModule.isRunning()) {
            handlePause();
        } else {
            handleStart();
        }
    }

    // ========================================
    // UI Update Helper
    // ========================================
    function updateUI() {
        UIModule.update({
            timeRemaining: TimerModule.getTimeRemaining(),
            totalTime: TimerModule.getTotalTime(),
            currentSession: TimerModule.getCurrentSession(),
            completedPomodoros: TimerModule.getCompletedPomodoros(),
            isRunning: TimerModule.isRunning(),
            sessionCount: TimerModule.getSessionCount(),
            formattedTime: TimerModule.formatTime(TimerModule.getTimeRemaining())
        });
    }

    // ========================================
    // Utility Functions
    // ========================================
    function getSessionLabel(sessionType) {
        const labels = {
            pomodoro: 'Focus session',
            shortBreak: 'Short break',
            longBreak: 'Long break'
        };
        return labels[sessionType] || sessionType;
    }

    function getNextSessionMessage(completedPomodoros) {
        const remaining = TimerModule.POMODOROS_BEFORE_LONG_BREAK - (completedPomodoros % TimerModule.POMODOROS_BEFORE_LONG_BREAK);

        if (remaining === TimerModule.POMODOROS_BEFORE_LONG_BREAK) {
            return 'Time for a long break!';
        }
        return `${remaining} pomodoro${remaining > 1 ? 's' : ''} until long break.`;
    }

    function playNotificationSound() {
        // Play custom alarm if selected and available, otherwise use default
        const alarmType = localStorage.getItem('pomodoro-alarm-type') || 'digital';
        if (alarmType === 'custom' && CustomAlarmModule.hasCustomAlarm()) {
            CustomAlarmModule.play();
        } else {
            UIModule.playAlarmSound(3);
        }
    }

    // ========================================
    // Public API
    // ========================================
    return {
        init
    };
})();

// ========================================
// Initialize on DOM Ready
// ========================================
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', App.init);
} else {
    App.init();
}
