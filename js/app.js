/**
 * App Module
 * Main application initialization and event binding
 * Coordinates between Timer and UI modules
 */

const App = (function() {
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
        
        // Bind all event listeners
        bindTimerEvents();
        bindUIEvents(elements);
        bindKeyboardShortcuts();
        
        // Request notification permission
        UIModule.requestNotificationPermission();
        
        // Set initial UI state
        updateUI();
        
        isInitialized = true;
        console.log('Pomodoro Timer initialized');
    }

    // ========================================
    // Timer Event Handlers
    // ========================================
    function bindTimerEvents() {
        // Timer tick - update display every second
        TimerModule.on('tick', (data) => {
            UIModule.updateTimerDisplay(TimerModule.formatTime(data.timeRemaining));
            UIModule.updateProgressRing(data.progress);
        });

        // Timer started
        TimerModule.on('start', () => {
            UIModule.setRunningState(true);
            AmbientSoundsModule.startSession();
        });

        // Timer paused
        TimerModule.on('pause', () => {
            UIModule.setRunningState(false);
            AmbientSoundsModule.stopSession();
        });

        // Timer reset
        TimerModule.on('reset', () => {
            AmbientSoundsModule.stopSession();
            updateUI();
        });

        // Session changed manually
        TimerModule.on('sessionChange', () => {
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
        });

        // Pomodoro completed
        TimerModule.on('pomodoroComplete', (data) => {
            UIModule.updateSessionIndicators(
                data.count, 
                TimerModule.POMODOROS_BEFORE_LONG_BREAK
            );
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
    }

    function handlePause() {
        TimerModule.pause();
    }

    function handleReset() {
        TimerModule.reset();
    }

    function handleTabClick(event) {
        const sessionType = event.currentTarget.dataset.session;
        if (sessionType && sessionType !== TimerModule.getCurrentSession()) {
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
                    TimerModule.setSession(TimerModule.SESSION_TYPES.POMODORO);
                    break;
                    
                case '2':
                    // 2: Short break
                    event.preventDefault();
                    TimerModule.setSession(TimerModule.SESSION_TYPES.SHORT_BREAK);
                    break;
                    
                case '3':
                    // 3: Long break
                    event.preventDefault();
                    TimerModule.setSession(TimerModule.SESSION_TYPES.LONG_BREAK);
                    break;
            }
        });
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
            sessionCount: TimerModule.getSessionCount()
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
        // Play alarm sound using Web Audio API
        UIModule.playAlarmSound(3);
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
