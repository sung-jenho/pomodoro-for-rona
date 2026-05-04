/**
 * Ambient Sounds Module
 * Handles ambient background sounds during focus and break sessions
 * Supports real audio files (preferred) with Web Audio API synthesis as fallback
 */

const AmbientSoundsModule = (function () {
    'use strict';

    // ========================================
    // Configuration
    // ========================================
    const SOUNDS = {
        rain: { name: 'Rain', file: 'sounds/rain.wav' },
        fireplace: { name: 'Fireplace', file: 'sounds/fireplace.mp3' },
        forest: { name: 'Forest', file: 'sounds/forest.wav' },
        waves: { name: 'Waves', file: 'sounds/waves.wav' },
        none: { name: 'None', file: null }
    };

    const STORAGE_KEY = 'ambientVolumes';

    // ========================================
    // State
    // ========================================
    let state = {
        enabled: false,
        volumes: { rain: 0, fireplace: 0, forest: 0, waves: 0 },
        audioElements: {},
        fallbackSounds: {},
        audioContext: null,
        activeNodes: { rain: [], fireplace: [], forest: [], waves: [] }
    };

    // ========================================
    // Initialization
    // ========================================
    function init() {
        loadPreference();
        preloadAudioFiles();
        bindEvents();
        initLottie();
        updateUI();
    }

    function initLottie() {
        const rainContainer = document.getElementById('rain-lottie');
        if (rainContainer) {
            lottie.loadAnimation({
                container: rainContainer,
                renderer: 'svg',
                loop: true,
                autoplay: true,
                path: 'lottiefiles/rain.json'
            });
        }

        const fireContainer = document.getElementById('fire-lottie');
        if (fireContainer) {
            lottie.loadAnimation({
                container: fireContainer,
                renderer: 'svg',
                loop: true,
                autoplay: true,
                path: 'lottiefiles/fire.json'
            });
        }

        const forestContainer = document.getElementById('forest-lottie');
        if (forestContainer) {
            lottie.loadAnimation({
                container: forestContainer,
                renderer: 'svg',
                loop: true,
                autoplay: true,
                path: 'lottiefiles/deer.json'
            });
        }

        const wavesContainer = document.getElementById('waves-lottie');
        if (wavesContainer) {
            lottie.loadAnimation({
                container: wavesContainer,
                renderer: 'svg',
                loop: true,
                autoplay: true,
                path: 'lottiefiles/waves.json'
            });
        }
    }

    function preloadAudioFiles() {
        Object.keys(SOUNDS).forEach(key => {
            if (key === 'none' || !SOUNDS[key].file) return;

            const audio = new Audio(SOUNDS[key].file);
            audio.loop = true;
            audio.volume = 1; // volume is controlled per-track via sliders
            audio.preload = 'auto';

            audio.addEventListener('error', () => {
                console.info(`Audio file not found for "${key}", will use synthesized fallback.`);
                state.fallbackSounds[key] = true;
            });

            state.audioElements[key] = audio;
        });
    }

    function getAudioContext() {
        if (!state.audioContext) {
            state.audioContext = new (window.AudioContext || window.webkitAudioContext)();
        }
        return state.audioContext;
    }

    function bindEvents() {
        const ambientToggle = document.getElementById('ambient-toggle');
        const sliders = document.querySelectorAll('.volume-slider');

        if (ambientToggle) {
            ambientToggle.addEventListener('click', toggleAmbient);
        }

        if (sliders) {
            sliders.forEach(slider => {
                slider.addEventListener('input', (e) => {
                    const sound = e.target.dataset.sound;
                    const vol = parseInt(e.target.value, 10);
                    setVolume(sound, vol);
                });
            });
        }
    }

    // ========================================
    // Public Methods
    // ========================================
    function toggleAmbient() {
        state.enabled = !state.enabled;
        savePreference();
        updateUI();

        if (state.enabled) {
            playActive();
        } else {
            stopAll();
        }
    }

    function setVolume(soundType, val) {
        if (!SOUNDS[soundType] || soundType === 'none') return;

        state.volumes[soundType] = val;
        savePreference();

        // immediately apply if playing
        if (state.enabled) {
            if (val > 0) {
                playSpecific(soundType);
                updateLiveVolume(soundType);
            } else {
                stopSpecific(soundType);
            }
        }
    }

    function updateLiveVolume(soundType) {
        const audio = state.audioElements[soundType];
        if (audio) {
            audio.volume = state.volumes[soundType] / 100;
        }
    }

    function playActive() {
        if (!state.enabled) return;
        Object.keys(state.volumes).forEach(key => {
            if (state.volumes[key] > 0) {
                playSpecific(key);
                updateLiveVolume(key);
            }
        });
    }

    function playSpecific(key) {
        if (!state.enabled || state.volumes[key] === 0) return;

        if (state.fallbackSounds[key] || !state.audioElements[key]) {
            playSynthesized(key);
        } else {
            const audio = state.audioElements[key];
            if (audio.paused) {
                audio.play().catch(() => { });
            }
        }
    }

    function stopAll() {
        Object.keys(SOUNDS).forEach(key => {
            if (key !== 'none') stopSpecific(key);
        });
    }

    function stopSpecific(key) {
        // Stop Audio element
        const audio = state.audioElements[key];
        if (audio && !audio.paused) {
            audio.pause();
        }

        // Stop synthesized
        if (state.activeNodes[key]) {
            state.activeNodes[key].forEach(node => {
                try {
                    if (node.stop) node.stop();
                    if (node.disconnect) node.disconnect();
                } catch (e) { }
            });
            state.activeNodes[key] = [];
        }
    }

    // ========================================
    // Synthesized Sound Generation (Fallback)
    // ========================================
    function playSynthesized(key) {
        if (state.activeNodes[key] && state.activeNodes[key].length > 0) return; // Already synth playing

        const ctx = getAudioContext();
        if (ctx.state === 'suspended') {
            ctx.resume().then(() => startSynthesizedSound(key));
        } else {
            startSynthesizedSound(key);
        }
    }

    function startSynthesizedSound(key) {
        switch (key) {
            case 'rain': createRainSound(); break;
            case 'fireplace': createFireplaceSound(); break;
            case 'forest': createForestSound(); break;
            case 'waves': createWavesSound(); break;
        }
    }

    function createNoiseBuffer(duration = 2) {
        const ctx = getAudioContext();
        const bufferSize = ctx.sampleRate * duration;
        const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
        const data = buffer.getChannelData(0);

        for (let i = 0; i < bufferSize; i++) {
            data[i] = Math.random() * 2 - 1;
        }
        return buffer;
    }

    function createRainSound() {
        const ctx = getAudioContext();
        const now = ctx.currentTime;
        const noiseBuffer = createNoiseBuffer();

        const noiseSource = ctx.createBufferSource();
        noiseSource.buffer = noiseBuffer;
        noiseSource.loop = true;

        const filter1 = ctx.createBiquadFilter();
        filter1.type = 'highpass';
        filter1.frequency.value = 1500;

        const filter2 = ctx.createBiquadFilter();
        filter2.type = 'lowpass';
        filter2.frequency.value = 8000;

        const gainNode = ctx.createGain();
        gainNode.gain.value = (state.volumes.rain / 100) * 0.3;

        const lfo = ctx.createOscillator();
        const lfoGain = ctx.createGain();
        lfo.frequency.value = 0.3;
        lfoGain.gain.value = 0.05;

        noiseSource.connect(filter1);
        filter1.connect(filter2);
        filter2.connect(gainNode);
        gainNode.connect(ctx.destination);

        lfo.connect(lfoGain);
        lfoGain.connect(filter2.frequency);

        noiseSource.start(now);
        lfo.start(now);

        state.activeNodes.rain.push(noiseSource, lfo, gainNode, filter1, filter2, lfoGain);
    }

    function createFireplaceSound() {
        const ctx = getAudioContext();
        const now = ctx.currentTime;
        const noiseBuffer = createNoiseBuffer();

        const noiseSource = ctx.createBufferSource();
        noiseSource.buffer = noiseBuffer;
        noiseSource.loop = true;

        const filter1 = ctx.createBiquadFilter();
        filter1.type = 'highpass';
        filter1.frequency.value = 200;

        const filter2 = ctx.createBiquadFilter();
        filter2.type = 'lowpass';
        filter2.frequency.value = 4000;

        const gainNode = ctx.createGain();
        gainNode.gain.value = (state.volumes.fireplace / 100) * 0.24;

        const tone1 = ctx.createOscillator();
        tone1.frequency.value = 200;
        tone1.type = 'sine';
        const tone1Gain = ctx.createGain();
        tone1Gain.gain.value = 0.02;

        const tone2 = ctx.createOscillator();
        tone2.frequency.value = 120;
        tone2.type = 'sine';
        const tone2Gain = ctx.createGain();
        tone2Gain.gain.value = 0.01;

        noiseSource.connect(filter1);
        filter1.connect(filter2);
        filter2.connect(gainNode);
        gainNode.connect(ctx.destination);

        tone1.connect(tone1Gain);
        tone1Gain.connect(ctx.destination);

        tone2.connect(tone2Gain);
        tone2Gain.connect(ctx.destination);

        noiseSource.start(now);
        tone1.start(now);
        tone2.start(now);

        state.activeNodes.fireplace.push(noiseSource, tone1, tone2, gainNode, filter1, filter2, tone1Gain, tone2Gain);
    }

    function createForestSound() {
        const ctx = getAudioContext();
        const now = ctx.currentTime;
        const noiseBuffer = createNoiseBuffer();

        const noiseSource = ctx.createBufferSource();
        noiseSource.buffer = noiseBuffer;
        noiseSource.loop = true;

        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.value = 3000;

        const gainNode = ctx.createGain();
        gainNode.gain.value = (state.volumes.forest / 100) * 0.2;

        [150, 180, 220, 280].map(freq => {
            const osc = ctx.createOscillator();
            osc.frequency.value = freq;
            osc.type = 'sine';

            const gain = ctx.createGain();
            gain.gain.value = 0.005;

            const lfo = ctx.createOscillator();
            lfo.frequency.value = 0.08;
            const lfoGain = ctx.createGain();
            lfoGain.gain.value = freq * 0.2;

            osc.connect(gain);
            gain.connect(ctx.destination);

            lfo.connect(lfoGain);
            lfoGain.connect(osc.frequency);

            osc.start(now);
            lfo.start(now);

            state.activeNodes.forest.push(osc, lfo, gain, lfoGain);
        });

        noiseSource.connect(filter);
        filter.connect(gainNode);
        gainNode.connect(ctx.destination);

        noiseSource.start(now);

        state.activeNodes.forest.push(noiseSource, gainNode, filter);
    }

    function createWavesSound() {
        const ctx = getAudioContext();
        const now = ctx.currentTime;
        const noiseBuffer = createNoiseBuffer();

        const noiseSource = ctx.createBufferSource();
        noiseSource.buffer = noiseBuffer;
        noiseSource.loop = true;

        const filter1 = ctx.createBiquadFilter();
        filter1.type = 'lowpass';
        filter1.frequency.value = 2000;

        const filter2 = ctx.createBiquadFilter();
        filter2.type = 'highpass';
        filter2.frequency.value = 100;

        const gainNode = ctx.createGain();
        gainNode.gain.value = (state.volumes.waves / 100) * 0.26;

        const baseTone = ctx.createOscillator();
        baseTone.frequency.value = 60;
        baseTone.type = 'sine';
        const baseToneGain = ctx.createGain();
        baseToneGain.gain.value = 0.03;

        const lfo = ctx.createOscillator();
        lfo.frequency.value = 0.15;
        const lfoGain = ctx.createGain();
        lfoGain.gain.value = 30;

        noiseSource.connect(filter1);
        filter1.connect(filter2);
        filter2.connect(gainNode);
        gainNode.connect(ctx.destination);

        baseTone.connect(baseToneGain);
        baseToneGain.connect(ctx.destination);

        lfo.connect(lfoGain);
        lfoGain.connect(filter2.frequency);

        noiseSource.start(now);
        baseTone.start(now);
        lfo.start(now);

        state.activeNodes.waves.push(noiseSource, baseTone, lfo, gainNode, filter1, filter2, baseToneGain, lfoGain);
    }

    // ========================================
    // UI Updates
    // ========================================
    function updateUI() {
        const ambientToggle = document.getElementById('ambient-toggle');
        const ambientControls = document.getElementById('ambient-controls');
        const sliders = document.querySelectorAll('.volume-slider');

        if (ambientToggle) {
            let anyEnabled = Object.values(state.volumes).some(v => v > 0);
            if (state.enabled && anyEnabled) {
                ambientToggle.classList.add('active');
            } else {
                ambientToggle.classList.remove('active');
            }
        }

        if (ambientControls) {
            if (state.enabled) {
                ambientControls.classList.add('open');
            } else {
                ambientControls.classList.remove('open');
            }
        }

        if (sliders) {
            sliders.forEach(slider => {
                const sound = slider.dataset.sound;
                slider.value = state.volumes[sound] || 0;
            });
        }
    }

    // ========================================
    // Persistence
    // ========================================
    function savePreference() {
        const preference = {
            enabled: state.enabled,
            volumes: state.volumes
        };
        localStorage.setItem(STORAGE_KEY, JSON.stringify(preference));
    }

    function loadPreference() {
        try {
            const preference = JSON.parse(localStorage.getItem(STORAGE_KEY));
            if (preference) {
                state.enabled = preference.enabled || false;
                if (preference.volumes) state.volumes = preference.volumes;
            }
        } catch (e) {
            console.warn('Could not load ambient volume preference');
        }
    }

    // ========================================
    // Event Integration
    // ========================================
    function startSession() {
        if (state.enabled) {
            playActive();
        }
    }

    function stopSession() {
        stopAll();
    }

    // ========================================
    // Public API
    // ========================================
    return {
        init,
        playActive,
        stopAll,
        setVolume,
        toggleAmbient,
        startSession,
        stopSession
    };
})();
