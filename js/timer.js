/**
 * Timer Module
 * Handles all timer logic including countdown, session management, and state
 */

const TimerModule = (function () {
    'use strict';

    // ========================================
    // Configuration
    // ========================================
    const savedDurations = JSON.parse(localStorage.getItem('pomodoro-durations')) || {};

    let DURATIONS = {
        pomodoro: (savedDurations.pomodoro || 25) * 60,
        shortBreak: (savedDurations.shortBreak || 5) * 60,
        longBreak: (savedDurations.longBreak || 15) * 60
    };

    const SESSION_TYPES = {
        POMODORO: 'pomodoro',
        SHORT_BREAK: 'shortBreak',
        LONG_BREAK: 'longBreak'
    };

    const POMODOROS_BEFORE_LONG_BREAK = 4;

    // ========================================
    // State
    // ========================================
    let state = {
        currentSession: SESSION_TYPES.POMODORO,
        timeRemaining: DURATIONS.pomodoro,
        totalTime: DURATIONS.pomodoro,
        isRunning: false,
        completedPomodoros: 0,
        intervalId: null
    };

    // ========================================
    // Event System
    // ========================================
    const eventListeners = new Map();

    function on(event, callback) {
        if (!eventListeners.has(event)) {
            eventListeners.set(event, []);
        }
        eventListeners.get(event).push(callback);
        return () => off(event, callback);
    }

    function off(event, callback) {
        if (eventListeners.has(event)) {
            const callbacks = eventListeners.get(event);
            const index = callbacks.indexOf(callback);
            if (index > -1) {
                callbacks.splice(index, 1);
            }
        }
    }

    function emit(event, data) {
        if (eventListeners.has(event)) {
            eventListeners.get(event).forEach(callback => callback(data));
        }
    }

    // ========================================
    // Timer Control Functions
    // ========================================
    function start() {
        if (state.isRunning) return false;

        state.isRunning = true;
        state.intervalId = setInterval(tick, 1000);
        emit('start', { session: state.currentSession, timeRemaining: state.timeRemaining });
        return true;
    }

    function pause() {
        if (!state.isRunning) return false;

        state.isRunning = false;
        if (state.intervalId) {
            clearInterval(state.intervalId);
            state.intervalId = null;
        }
        emit('pause', { timeRemaining: state.timeRemaining });
        return true;
    }

    function reset() {
        const wasRunning = state.isRunning;

        if (state.intervalId) {
            clearInterval(state.intervalId);
            state.intervalId = null;
        }

        state.isRunning = false;
        state.timeRemaining = DURATIONS[state.currentSession];
        state.totalTime = DURATIONS[state.currentSession];

        emit('reset', {
            session: state.currentSession,
            timeRemaining: state.timeRemaining,
            wasRunning
        });
        return true;
    }

    function tick() {
        if (state.timeRemaining > 0) {
            state.timeRemaining--;
            emit('tick', {
                timeRemaining: state.timeRemaining,
                totalTime: state.totalTime,
                progress: getProgress()
            });
        } else {
            completeSession();
        }
    }

    function completeSession() {
        pause();

        const completedSession = state.currentSession;

        if (state.currentSession === SESSION_TYPES.POMODORO) {
            state.completedPomodoros++;
            emit('pomodoroComplete', {
                count: state.completedPomodoros
            });
        }

        emit('sessionComplete', {
            session: completedSession,
            completedPomodoros: state.completedPomodoros
        });

        // Auto-switch to next session
        switchToNextSession();
    }

    function switchToNextSession() {
        let nextSession;

        if (state.currentSession === SESSION_TYPES.POMODORO) {
            // After pomodoro, determine break type
            if (state.completedPomodoros % POMODOROS_BEFORE_LONG_BREAK === 0) {
                nextSession = SESSION_TYPES.LONG_BREAK;
            } else {
                nextSession = SESSION_TYPES.SHORT_BREAK;
            }
        } else {
            // After any break, return to pomodoro
            nextSession = SESSION_TYPES.POMODORO;
        }

        // Set session silently (no sessionChange event) to avoid double updateUI
        state.currentSession = nextSession;
        state.timeRemaining = DURATIONS[nextSession];
        state.totalTime = DURATIONS[nextSession];

        emit('autoSwitch', {
            session: state.currentSession,
            completedPomodoros: state.completedPomodoros
        });
    }

    function setSession(sessionType) {
        if (!DURATIONS[sessionType]) {
            console.error(`Invalid session type: ${sessionType}`);
            return false;
        }

        const wasRunning = state.isRunning;

        if (wasRunning) {
            pause();
        }

        state.currentSession = sessionType;
        state.timeRemaining = DURATIONS[sessionType];
        state.totalTime = DURATIONS[sessionType];

        emit('sessionChange', {
            session: sessionType,
            timeRemaining: state.timeRemaining,
            wasRunning
        });

        return true;
    }

    function updateDurations(newPomodoro, newShortBreak, newLongBreak) {
        DURATIONS.pomodoro = newPomodoro * 60;
        DURATIONS.shortBreak = newShortBreak * 60;
        DURATIONS.longBreak = newLongBreak * 60;

        localStorage.setItem('pomodoro-durations', JSON.stringify({
            pomodoro: newPomodoro,
            shortBreak: newShortBreak,
            longBreak: newLongBreak
        }));

        if (!state.isRunning) {
            state.timeRemaining = DURATIONS[state.currentSession];
            state.totalTime = DURATIONS[state.currentSession];
            emit('sessionChange', {
                session: state.currentSession,
                timeRemaining: state.timeRemaining,
                wasRunning: false
            });
        }
    }

    // ========================================
    // Getters
    // ========================================
    function getTimeRemaining() {
        return state.timeRemaining;
    }

    function getTotalTime() {
        return state.totalTime;
    }

    function getProgress() {
        if (state.totalTime === 0) return 1;
        return state.timeRemaining / state.totalTime;
    }

    function isRunning() {
        return state.isRunning;
    }

    function getCurrentSession() {
        return state.currentSession;
    }

    function getCompletedPomodoros() {
        return state.completedPomodoros;
    }

    function getSessionCount() {
        return (state.completedPomodoros % POMODOROS_BEFORE_LONG_BREAK) + 1;
    }

    function getDurations() {
        return { ...DURATIONS };
    }

    function getSessionTypes() {
        return { ...SESSION_TYPES };
    }

    // ========================================
    // Utility Functions
    // ========================================
    function formatTime(seconds) {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }

    // ========================================
    // Public API
    // ========================================
    return {
        // Control methods
        start,
        pause,
        reset,
        setSession,
        updateDurations,

        // Getters
        getTimeRemaining,
        getTotalTime,
        getProgress,
        isRunning,
        getCurrentSession,
        getCompletedPomodoros,
        getSessionCount,
        getDurations,
        getSessionTypes,

        // Event system
        on,
        off,

        // Utilities
        formatTime,

        // Constants (exposed for convenience)
        SESSION_TYPES,
        POMODOROS_BEFORE_LONG_BREAK
    };
})();

// Export for module systems (optional)
if (typeof module !== 'undefined' && module.exports) {
    module.exports = TimerModule;
}
