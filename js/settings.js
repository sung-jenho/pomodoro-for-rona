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
        const customFilename = localStorage.getItem('pomodoro-custom-alarm-filename');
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
                    <div class="custom-select" id="alarm-select">
                        <div class="custom-select-trigger" data-value="${alarmType}">${alarmType === 'digital' ? 'Digital' : alarmType === 'softBell' ? 'Soft Bell' : alarmType === 'gong' ? 'Gong' : alarmType === 'custom' && customFilename ? customFilename : 'Digital'}</div>
                        <div class="custom-select-options">
                            <div class="custom-select-option ${alarmType === 'digital' ? 'selected' : ''}" data-value="digital">Digital</div>
                            <div class="custom-select-option ${alarmType === 'softBell' ? 'selected' : ''}" data-value="softBell">Soft Bell</div>
                            <div class="custom-select-option ${alarmType === 'gong' ? 'selected' : ''}" data-value="gong">Gong</div>
                            ${hasCustomAlarm && customFilename ? `<div class="custom-select-option ${alarmType === 'custom' ? 'selected' : ''}" data-value="custom">${customFilename}</div>` : ''}
                        </div>
                    </div>
                    <input type="hidden" id="setting-alarm" value="${alarmType}">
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

        // Custom dropdown logic
        const customSelect = panel.querySelector('#alarm-select');
        const trigger = customSelect.querySelector('.custom-select-trigger');
        const options = customSelect.querySelector('.custom-select-options');
        const hiddenInput = panel.querySelector('#setting-alarm');

        trigger.addEventListener('click', (e) => {
            e.stopPropagation();
            customSelect.classList.toggle('open');
        });

        options.querySelectorAll('.custom-select-option').forEach(opt => {
            opt.addEventListener('click', (e) => {
                e.stopPropagation();
                options.querySelectorAll('.custom-select-option').forEach(o => o.classList.remove('selected'));
                opt.classList.add('selected');
                trigger.textContent = opt.textContent;
                trigger.setAttribute('data-value', opt.getAttribute('data-value'));
                hiddenInput.value = opt.getAttribute('data-value');
                customSelect.classList.remove('open');
            });
        });

        document.addEventListener('click', (e) => {
            if (!customSelect.contains(e.target)) {
                customSelect.classList.remove('open');
            }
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

        const lottieContainer = document.getElementById('settings-lottie');
        if (lottieContainer && typeof lottie !== 'undefined') {
            lottie.loadAnimation({
                container: lottieContainer,
                renderer: 'svg',
                loop: true,
                autoplay: true,
                path: 'lottiefiles/settings.json'
            });
        }
    }

    return {
        init
    };
})();
