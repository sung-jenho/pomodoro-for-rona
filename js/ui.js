/**
 * UI Module
 * Handles all DOM manipulation and UI updates
 */

const UIModule = (function() {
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
            elements.startBtn.innerHTML = isRunning ? 
                createButtonContent('play', 'Start') :
                createButtonContent('play', 'Start');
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
    function setActiveTab(sessionType) {
        elements.tabBtns.forEach(btn => {
            const isActive = btn.dataset.session === sessionType;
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

        let currentRepeat = 0;

        function playBeep() {
            if (currentRepeat >= repeatCount) return;

            const oscillator = ctx.createOscillator();
            const gainNode = ctx.createGain();

            oscillator.connect(gainNode);
            gainNode.connect(ctx.destination);

            // Configure beep sound
            oscillator.type = 'sine';
            oscillator.frequency.setValueAtTime(880, ctx.currentTime); // A5 note

            // Envelope for smooth sound
            gainNode.gain.setValueAtTime(0, ctx.currentTime);
            gainNode.gain.linearRampToValueAtTime(0.5, ctx.currentTime + 0.05);
            gainNode.gain.linearRampToValueAtTime(0.5, ctx.currentTime + 0.2);
            gainNode.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.3);

            oscillator.start(ctx.currentTime);
            oscillator.stop(ctx.currentTime + 0.3);

            currentRepeat++;
            if (currentRepeat < repeatCount) {
                alarmTimeout = setTimeout(playBeep, 400);
            }
        }

        playBeep();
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
            sessionCount 
        } = timerState;
        
        // Calculate progress
        const progress = totalTime > 0 ? timeRemaining / totalTime : 1;
        
        // Update all UI elements
        updateTimerDisplay(TimerModule.formatTime(timeRemaining));
        updateProgressRing(progress);
        updateSessionLabel(currentSession);
        updateSessionCounter(sessionCount, TimerModule.POMODOROS_BEFORE_LONG_BREAK);
        updateSessionIndicators(completedPomodoros, TimerModule.POMODOROS_BEFORE_LONG_BREAK);
        setActiveTab(currentSession);
        setTheme(currentSession);
        setRunningState(isRunning);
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
        stopAlarmSound
    };
})();

// Export for module systems (optional)
if (typeof module !== 'undefined' && module.exports) {
    module.exports = UIModule;
}
