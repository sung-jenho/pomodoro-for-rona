/**
 * Stretch Prompts Module
 * Suggests a quick stretch or eye exercise when a break starts
 */

const StretchPromptModule = (function () {
    'use strict';

    const PROMPTS = [
        { emoji: '🧘', title: 'Neck Roll', desc: 'Slowly roll your head in a full circle, 3 times each direction.' },
        { emoji: '🙆', title: 'Shoulder Shrug', desc: 'Raise both shoulders to your ears, hold 5 seconds, then release. Repeat 5 times.' },
        { emoji: '👁️', title: '20-20-20 Rule', desc: 'Look at something 20 feet away for 20 seconds to rest your eyes.' },
        { emoji: '🤸', title: 'Seated Spinal Twist', desc: 'Sit tall, twist your torso gently to each side, hold for 10 seconds.' },
        { emoji: '👐', title: 'Wrist Circles', desc: 'Extend your arms and rotate your wrists slowly, 10 circles each way.' },
        { emoji: '🦵', title: 'Standing Quad Stretch', desc: 'Stand up, grab one ankle behind you, hold 15 seconds per leg.' },
        { emoji: '👁️', title: 'Palming', desc: 'Rub your palms together until warm, then cup them over closed eyes for 30 seconds.' },
        { emoji: '🧘', title: 'Cat-Cow Stretch', desc: 'Arch your back upward, then let it sink down. Repeat 8 times slowly.' },
        { emoji: '🤲', title: 'Chest Opener', desc: 'Clasp hands behind your back, lift and open your chest. Hold 15 seconds.' },
        { emoji: '🦶', title: 'Ankle Circles', desc: 'Lift one foot and draw circles with your toes, 10 each direction per foot.' },
        { emoji: '🙆', title: 'Overhead Reach', desc: 'Interlace fingers, reach overhead and stretch upward. Hold 15 seconds.' },
        { emoji: '👁️', title: 'Eye Figure-8', desc: 'Trace a large figure-8 with your eyes, 5 times each direction.' },
        { emoji: '🧘', title: 'Forward Fold', desc: 'Stand and fold forward, letting your arms hang. Hold 20 seconds.' },
        { emoji: '👐', title: 'Finger Stretch', desc: 'Spread fingers wide, then make a fist. Repeat 10 times per hand.' },
        { emoji: '🤸', title: 'Side Bend', desc: 'Reach one arm overhead and lean to the opposite side. Hold 10 seconds each side.' },
        { emoji: '🦵', title: 'Hamstring Stretch', desc: 'Sit, extend one leg, reach for your toes. Hold 15 seconds per leg.' },
        { emoji: '👁️', title: 'Focus Shift', desc: 'Hold a pen at arm\'s length, focus on it, then focus far away. Alternate 10 times.' },
        { emoji: '🙆', title: 'Arm Circles', desc: 'Extend arms to the sides and make small circles, 15 forward then 15 backward.' },
        { emoji: '🧘', title: 'Deep Breathing', desc: 'Breathe in for 4 counts, hold for 4, exhale for 6. Repeat 5 times.' },
        { emoji: '🤲', title: 'Eagle Arms', desc: 'Cross one elbow over the other, press palms together. Hold 15 seconds each side.' }
    ];

    const STORAGE_KEY = 'pomodoro-stretch-last-index';
    let hideTimeout = null;

    function getNextPrompt() {
        let lastIndex = parseInt(localStorage.getItem(STORAGE_KEY) || '-1', 10);
        let nextIndex;
        do {
            nextIndex = Math.floor(Math.random() * PROMPTS.length);
        } while (nextIndex === lastIndex && PROMPTS.length > 1);
        localStorage.setItem(STORAGE_KEY, nextIndex.toString());
        return PROMPTS[nextIndex];
    }

    function show() {
        const container = document.getElementById('stretch-prompt');
        if (!container) return;

        const prompt = getNextPrompt();
        container.innerHTML = `
            <div class="stretch-emoji">${prompt.emoji}</div>
            <div class="stretch-title">${prompt.title}</div>
            <div class="stretch-desc">${prompt.desc}</div>
            <button class="stretch-dismiss" aria-label="Dismiss">&times;</button>
        `;

        container.classList.add('visible');

        // Clear any previous timeout
        if (hideTimeout) clearTimeout(hideTimeout);
        hideTimeout = setTimeout(hide, 8000);

        // Dismiss button
        container.querySelector('.stretch-dismiss').addEventListener('click', hide);
    }

    function hide() {
        const container = document.getElementById('stretch-prompt');
        if (!container) return;
        container.classList.remove('visible');
        if (hideTimeout) {
            clearTimeout(hideTimeout);
            hideTimeout = null;
        }
    }

    function onBreakStart() {
        show();
    }

    function init() {
        // Pre-load a prompt index
        getNextPrompt();
    }

    return {
        init,
        onBreakStart,
        show,
        hide
    };
})();
