/**
 * Stats Module
 * Tracks weekly focus statistics with localStorage persistence
 */

const StatsModule = (function() {
    'use strict';

    // ========================================
    // Configuration
    // ========================================
    const STORAGE_KEY = 'pomodoro-weekly-stats';
    const FOCUS_DURATION_MINUTES = 25; // matches timer config

    // ========================================
    // Data Management
    // ========================================
    function loadStats() {
        try {
            const data = localStorage.getItem(STORAGE_KEY);
            return data ? JSON.parse(data) : {};
        } catch (e) {
            console.warn('Failed to load stats:', e);
            return {};
        }
    }

    function saveStats(stats) {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(stats));
        } catch (e) {
            console.warn('Failed to save stats:', e);
        }
    }

    function getTodayKey() {
        const now = new Date();
        return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    }

    function getWeekDates() {
        const today = new Date();
        const dayOfWeek = today.getDay(); // 0=Sun, 1=Mon...
        const mondayOffset = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;

        const dates = [];
        for (let i = 0; i < 7; i++) {
            const d = new Date(today);
            d.setDate(today.getDate() + mondayOffset + i);
            dates.push(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`);
        }
        return dates;
    }

    // ========================================
    // Recording
    // ========================================
    function recordFocusSession(durationMinutes) {
        const stats = loadStats();
        const key = getTodayKey();

        if (!stats[key]) {
            stats[key] = { focusMinutes: 0, sessions: 0 };
        }

        stats[key].focusMinutes += durationMinutes || FOCUS_DURATION_MINUTES;
        stats[key].sessions += 1;

        saveStats(stats);
        renderWeeklyStats();
    }

    // ========================================
    // Rendering
    // ========================================
    function getDayLabel(dateStr) {
        const d = new Date(dateStr + 'T00:00:00');
        const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
        const dayOfWeek = d.getDay();
        // Map: JS getDay() 0=Sun -> our index 6, 1=Mon -> 0, etc.
        const idx = dayOfWeek === 0 ? 6 : dayOfWeek - 1;
        return days[idx];
    }

    function renderWeeklyStats() {
        const container = document.getElementById('weekly-stats');
        if (!container) return;

        const stats = loadStats();
        const weekDates = getWeekDates();
        const todayKey = getTodayKey();

        // Calculate max for bar scaling
        let maxMinutes = 0;
        weekDates.forEach(dateStr => {
            const dayData = stats[dateStr];
            if (dayData && dayData.focusMinutes > maxMinutes) {
                maxMinutes = dayData.focusMinutes;
            }
        });
        if (maxMinutes === 0) maxMinutes = 60; // default scale

        let totalSessions = 0;
        let totalMinutes = 0;

        let barsHTML = '';
        weekDates.forEach(dateStr => {
            const dayData = stats[dateStr] || { focusMinutes: 0, sessions: 0 };
            totalSessions += dayData.sessions;
            totalMinutes += dayData.focusMinutes;

            const heightPercent = maxMinutes > 0 ? (dayData.focusMinutes / maxMinutes) * 100 : 0;
            const isToday = dateStr === todayKey;
            const hasData = dayData.focusMinutes > 0;

            barsHTML += `
                <div class="stats-bar-wrapper${isToday ? ' today' : ''}">
                    <div class="stats-bar-value">${hasData ? dayData.focusMinutes + 'm' : ''}</div>
                    <div class="stats-bar-track">
                        <div class="stats-bar-fill${hasData ? ' has-data' : ''}" style="height: ${heightPercent}%"></div>
                    </div>
                    <div class="stats-bar-label">${getDayLabel(dateStr)}</div>
                    <div class="stats-bar-sessions">${hasData ? dayData.sessions + 's' : ''}</div>
                </div>
            `;
        });

        container.innerHTML = `
            <div class="stats-header">
                <span class="stats-title">This Week</span>
                <span class="stats-summary">${totalMinutes}m / ${totalSessions} sessions</span>
            </div>
            <div class="stats-bars">
                ${barsHTML}
            </div>
        `;
    }

    // ========================================
    // Public API
    // ========================================
    return {
        recordFocusSession,
        renderWeeklyStats
    };
})();
