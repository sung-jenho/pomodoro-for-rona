/**
 * Garden Module
 * Virtual plant that grows with completed focus sessions and wilts if breaks are skipped
 */

const GardenModule = (function () {
    'use strict';

    const STORAGE_KEY = 'pomodoro-garden';
    const STAGE_NAMES = ['Seed', 'Sprout', 'Seedling', 'Small Plant', 'Growing', 'Blooming', 'Full Bloom'];
    const SESSIONS_PER_STAGE = 2;

    let state = {
        xp: 0,
        health: 100,
        lastBreakSkipped: false,
        consecutiveBreaksSkipped: 0,
        totalSessionsCompleted: 0
    };

    let prevStage = 0;

    function loadState() {
        try {
            const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
            if (saved) Object.assign(state, saved);
        } catch (e) { /* ignore */ }
    }

    function saveState() {
        try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) { /* ignore */ }
    }

    function getCurrentStage() {
        return Math.min(6, Math.floor(state.xp / SESSIONS_PER_STAGE));
    }

    function getHealthClass() {
        if (state.health >= 70) return 'healthy';
        if (state.health >= 40) return 'drooping';
        return 'wilted';
    }

    function onPomodoroComplete() {
        const oldStage = getCurrentStage();
        state.xp += 1;
        state.totalSessionsCompleted += 1;
        if (!state.lastBreakSkipped) state.health = Math.min(100, state.health + 10);
        state.lastBreakSkipped = false;
        saveState();
        render();
        const newStage = getCurrentStage();
        if (newStage > oldStage) triggerAnimation('stage-up');
    }

    function onBreakTaken() {
        state.lastBreakSkipped = false;
        state.consecutiveBreaksSkipped = 0;
        state.health = Math.min(100, state.health + 5);
        saveState();
        render();
    }

    function onBreakSkipped() {
        state.lastBreakSkipped = true;
        state.consecutiveBreaksSkipped += 1;
        state.health = Math.max(0, state.health - (15 + state.consecutiveBreaksSkipped * 5));
        if (state.health < 30 && state.xp > 0) state.xp = Math.max(0, state.xp - 1);
        saveState();
        render();
        triggerAnimation('wilt-shake');
    }

    function getColors(hc) {
        const palettes = {
            healthy: { stem: '#2ECC71', leaf: '#27AE60', flower: '#FF6B75', center: '#FFD93D', pot: '#C0392B', rim: '#E74C3C', soil: '#5D4037' },
            drooping: { stem: '#8BC34A', leaf: '#7CB342', flower: '#FFB74D', center: '#FFE082', pot: '#C0392B', rim: '#E74C3C', soil: '#5D4037' },
            wilted: { stem: '#A1887F', leaf: '#8D6E63', flower: '#BCAAA4', center: '#D7CCC8', pot: '#8D6E63', rim: '#A1887F', soil: '#4E342E' }
        };
        return palettes[hc] || palettes.healthy;
    }

    function leaf(cx, cy, rx, ry, angle, c) {
        return `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${c}" transform="rotate(${angle},${cx},${cy})"/>`;
    }

    function generatePlantSVG(stage, hc) {
        const c = getColors(hc);
        const h = 140, w = 120;
        let s = `<svg viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg" class="plant-svg">`;

        // Pot
        s += `<path d="M30,${h-30} L35,${h-10} L85,${h-10} L90,${h-30} Z" fill="${c.pot}"/>`;
        s += `<rect x="26" y="${h-35}" width="68" height="8" rx="3" fill="${c.rim}"/>`;
        s += `<ellipse cx="60" cy="${h-30}" rx="28" ry="4" fill="${c.soil}"/>`;

        const base = h - 32;

        if (stage === 0) {
            s += `<ellipse cx="60" cy="${base-2}" rx="4" ry="3" fill="#8D6E63"/>`;
        } else if (stage === 1) {
            s += `<line x1="60" y1="${base}" x2="60" y2="${base-16}" stroke="${c.stem}" stroke-width="2.5" stroke-linecap="round"/>`;
            s += leaf(55, base-14, 5, 3, -30, c.leaf);
            s += leaf(65, base-14, 5, 3, 30, c.leaf);
        } else if (stage === 2) {
            s += `<line x1="60" y1="${base}" x2="60" y2="${base-28}" stroke="${c.stem}" stroke-width="3" stroke-linecap="round"/>`;
            s += leaf(50, base-18, 7, 4, -40, c.leaf);
            s += leaf(70, base-18, 7, 4, 40, c.leaf);
            s += leaf(48, base-10, 6, 3.5, -50, c.leaf);
            s += leaf(72, base-10, 6, 3.5, 50, c.leaf);
        } else if (stage === 3) {
            s += `<line x1="60" y1="${base}" x2="60" y2="${base-43}" stroke="${c.stem}" stroke-width="3.5" stroke-linecap="round"/>`;
            s += leaf(47, base-18, 9, 5, -45, c.leaf);
            s += leaf(73, base-18, 9, 5, 45, c.leaf);
            s += leaf(45, base-8, 8, 4.5, -55, c.leaf);
            s += leaf(75, base-8, 8, 4.5, 55, c.leaf);
            s += leaf(50, base-30, 7, 4, -35, c.leaf);
            s += leaf(70, base-30, 7, 4, 35, c.leaf);
            s += `<circle cx="60" cy="${base-43}" r="4" fill="${c.flower}" opacity="0.6"/>`;
        } else if (stage === 4) {
            const top = base - 56;
            s += `<line x1="60" y1="${base}" x2="60" y2="${top}" stroke="${c.stem}" stroke-width="4" stroke-linecap="round"/>`;
            s += leaf(44, base-16, 10, 5.5, -45, c.leaf);
            s += leaf(76, base-16, 10, 5.5, 45, c.leaf);
            s += leaf(42, base-6, 9, 5, -55, c.leaf);
            s += leaf(78, base-6, 9, 5, 55, c.leaf);
            s += leaf(48, base-30, 9, 5, -35, c.leaf);
            s += leaf(72, base-30, 9, 5, 35, c.leaf);
            s += leaf(52, base-44, 7, 4, -25, c.leaf);
            s += leaf(68, base-44, 7, 4, 25, c.leaf);
            s += `<circle cx="60" cy="${top+2}" r="6" fill="${c.flower}" opacity="0.8"/>`;
            s += `<circle cx="60" cy="${top}" r="3" fill="${c.center}"/>`;
        } else if (stage === 5) {
            const top = base - 63;
            s += `<line x1="60" y1="${base}" x2="60" y2="${top+10}" stroke="${c.stem}" stroke-width="4" stroke-linecap="round"/>`;
            s += leaf(42, base-16, 11, 6, -45, c.leaf);
            s += leaf(78, base-16, 11, 6, 45, c.leaf);
            s += leaf(40, base-4, 10, 5.5, -55, c.leaf);
            s += leaf(80, base-4, 10, 5.5, 55, c.leaf);
            s += leaf(46, base-30, 10, 5.5, -35, c.leaf);
            s += leaf(74, base-30, 10, 5.5, 35, c.leaf);
            s += leaf(50, base-46, 8, 4.5, -25, c.leaf);
            s += leaf(70, base-46, 8, 4.5, 25, c.leaf);
            const fx = 60, fy = top;
            for (let i = 0; i < 6; i++) {
                const a = i * 60 * Math.PI / 180;
                const px = fx + Math.cos(a) * 10, py = fy + Math.sin(a) * 10;
                s += `<ellipse cx="${px}" cy="${py}" rx="7" ry="5" fill="${c.flower}" transform="rotate(${i*60},${px},${py})"/>`;
            }
            s += `<circle cx="${fx}" cy="${fy}" r="5" fill="${c.center}"/>`;
        } else {
            const top = base - 68;
            s += `<line x1="60" y1="${base}" x2="60" y2="${top+12}" stroke="${c.stem}" stroke-width="5" stroke-linecap="round"/>`;
            s += leaf(40, base-13, 12, 6, -45, c.leaf);
            s += leaf(80, base-13, 12, 6, 45, c.leaf);
            s += leaf(38, base-2, 11, 5.5, -55, c.leaf);
            s += leaf(82, base-2, 11, 5.5, 55, c.leaf);
            s += leaf(44, base-26, 11, 6, -35, c.leaf);
            s += leaf(76, base-26, 11, 6, 35, c.leaf);
            s += leaf(48, base-40, 9, 5, -25, c.leaf);
            s += leaf(72, base-40, 9, 5, 25, c.leaf);
            s += leaf(52, base-54, 8, 4.5, -15, c.leaf);
            s += leaf(68, base-54, 8, 4.5, 15, c.leaf);
            const fx = 60, fy = top;
            for (let i = 0; i < 8; i++) {
                const a = i * 45 * Math.PI / 180;
                const px = fx + Math.cos(a) * 12, py = fy + Math.sin(a) * 12;
                s += `<ellipse cx="${px}" cy="${py}" rx="9" ry="6" fill="${c.flower}" transform="rotate(${i*45},${px},${py})"/>`;
            }
            s += `<circle cx="${fx}" cy="${fy}" r="6" fill="${c.center}"/>`;
            s += `<circle cx="35" cy="${top+5}" r="1.5" fill="#FFD93D" opacity="0.8" class="garden-sparkle"/>`;
            s += `<circle cx="85" cy="${top+8}" r="1.5" fill="#FFD93D" opacity="0.8" class="garden-sparkle"/>`;
            s += `<circle cx="45" cy="${top-5}" r="1" fill="#FFD93D" opacity="0.6" class="garden-sparkle"/>`;
            s += `<circle cx="75" cy="${top-3}" r="1" fill="#FFD93D" opacity="0.6" class="garden-sparkle"/>`;
        }

        s += '</svg>';
        return s;
    }

    function render() {
        const container = document.getElementById('garden-container');
        if (!container) return;

        const stage = getCurrentStage();
        const hc = getHealthClass();
        const emoji = state.health >= 70 ? '💚' : state.health >= 40 ? '💛' : '❤️‍🩹';

        container.className = `garden-container ${hc} stage-${stage}`;
        container.title = `${STAGE_NAMES[stage]} — Health: ${state.health}%`;

        const plantEl = container.querySelector('.garden-plant');
        const infoEl = container.querySelector('.garden-info');
        const healthBar = container.querySelector('.garden-health-fill');
        const stageLabel = container.querySelector('.garden-stage-label');

        if (plantEl) plantEl.innerHTML = generatePlantSVG(stage, hc);
        if (infoEl) infoEl.textContent = `${emoji} ${state.health}%`;
        if (healthBar) {
            healthBar.style.width = state.health + '%';
            healthBar.className = `garden-health-fill ${hc}`;
        }
        if (stageLabel) stageLabel.textContent = STAGE_NAMES[stage];
    }

    function triggerAnimation(className) {
        const container = document.getElementById('garden-container');
        if (!container) return;
        container.classList.remove(className);
        // Force reflow to restart animation
        void container.offsetWidth;
        container.classList.add(className);
        container.addEventListener('animationend', function handler() {
            container.classList.remove(className);
            container.removeEventListener('animationend', handler);
        });
    }

    function init() {
        loadState();
        prevStage = getCurrentStage();
        render();
    }

    return {
        init,
        onPomodoroComplete,
        onBreakTaken,
        onBreakSkipped,
        getCurrentStage,
        getHealthClass
    };
})();
