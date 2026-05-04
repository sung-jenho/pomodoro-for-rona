/**
 * Settings Module
 * Handles timer duration customization and UI
 */

const SettingsModule = (function () {
    'use strict';

    function renderSettingsPanel() {
        const existing = document.getElementById('settings-panel');
        if (existing) { existing.remove(); return; }

        const panel = document.createElement('div');
        panel.id = 'settings-panel';
        panel.className = 'bg-upload-panel'; // Recycle existing panel styling

        const durations = TimerModule.getDurations();

        const alarmType = localStorage.getItem('pomodoro-alarm-type') || 'digital';
        const prewarnEnabled = localStorage.getItem('pomodoro-prewarning') !== 'false';
        const hasCustomAlarm = !!localStorage.getItem('pomodoro-custom-alarm');

        panel.innerHTML = `
            <div class="bg-upload-header">
                <span class="bg-upload-title">Settings</span>
                <button class="settings-close bg-upload-close" aria-label="Close panel">&times;</button>
            </div>
            <div class="bg-upload-body">
                ${buildInputRow('Focus (min)', 'setting-pomodoro', durations.pomodoro / 60, 1, 120)}
                ${buildInputRow('Short Break', 'setting-shortBreak', durations.shortBreak / 60, 1, 60)}
                ${buildInputRow('Long Break', 'setting-longBreak', durations.longBreak / 60, 1, 60)}

                <div class="bg-upload-row">
                    <span class="bg-upload-label">Alarm Sound</span>
                    <select id="setting-alarm" class="settings-select">
                        <option value="digital" ${alarmType === 'digital' ? 'selected' : ''}>Digital</option>
                        <option value="softBell" ${alarmType === 'softBell' ? 'selected' : ''}>Soft Bell</option>
                        <option value="gong" ${alarmType === 'gong' ? 'selected' : ''}>Gong</option>
                        ${hasCustomAlarm ? `<option value="custom" ${alarmType === 'custom' ? 'selected' : ''}>Custom Upload</option>` : ''}
                    </select>
                </div>
                
                <div class="bg-upload-row">
                    <span class="bg-upload-label" title="Tick sound 1 min before break ends">Pre-Warning</span>
                    <label class="settings-checkbox-wrapper">
                        <input type="checkbox" id="setting-prewarn" ${prewarnEnabled ? 'checked' : ''}>
                        <span class="checkmark"></span>
                    </label>
                </div>

                <div style="margin-top: 10px; display: flex; justify-content: flex-end;">
                    <button id="settings-save" class="btn btn-primary" style="font-size: 12px; padding: 4px 12px; min-width: auto;">Save</button>
                </div>
            </div>
        `;

        document.body.appendChild(panel);

        // Close button
        panel.querySelector('.settings-close').addEventListener('click', () => {
            panel.remove();
        });

        // Save button
        panel.querySelector('#settings-save').addEventListener('click', () => {
            const pomo = parseInt(document.getElementById('setting-pomodoro').value, 10) || 25;
            const shortBreak = parseInt(document.getElementById('setting-shortBreak').value, 10) || 5;
            const longBreak = parseInt(document.getElementById('setting-longBreak').value, 10) || 15;
            const alarmSel = document.getElementById('setting-alarm').value;
            const pwEnabled = document.getElementById('setting-prewarn').checked;

            TimerModule.updateDurations(handleBounds(pomo, 1, 120), handleBounds(shortBreak, 1, 60), handleBounds(longBreak, 1, 60));
            localStorage.setItem('pomodoro-alarm-type', alarmSel);
            localStorage.setItem('pomodoro-prewarning', pwEnabled ? 'true' : 'false');

            panel.remove();
        });

        // Attach stepper events
        panel.querySelectorAll('.number-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const input = e.currentTarget.parentElement.querySelector('input');
                const isPlus = e.currentTarget.classList.contains('plus');
                let val = parseInt(input.value, 10) || 0;
                const min = parseInt(input.min, 10) || 1;
                const max = parseInt(input.max, 10) || 120;

                val = isPlus ? val + 1 : val - 1;
                input.value = handleBounds(val, min, max);
            });
        });
    }

    function handleBounds(val, min, max) {
        if (val < min) return min;
        if (val > max) return max;
        return val;
    }

    function buildInputRow(label, id, value, min, max) {
        return `
            <div class="bg-upload-row">
                <span class="bg-upload-label">${label}</span>
                <div class="number-input-group">
                    <button class="number-btn minus" aria-label="Decrease">&minus;</button>
                    <input type="number" id="${id}" class="settings-input" min="${min}" max="${max}" value="${value}">
                    <button class="number-btn plus" aria-label="Increase">&plus;</button>
                </div>
            </div>
        `;
    }

    function init() {
        const toggleBtn = document.getElementById('settings-toggle');
        if (toggleBtn) {
            toggleBtn.addEventListener('click', renderSettingsPanel);
        }
    }

    return {
        init
    };
})();
