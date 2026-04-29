/**
 * Ambient Sounds Module
 * Handles ambient background sounds during focus and break sessions
 */

const AmbientSoundsModule = (function() {
    'use strict';

    // ========================================
    // Configuration
    // ========================================
    const SOUNDS = {
        rain: { name: 'Rain', type: 'rain' },
        coffee: { name: 'Coffee Shop', type: 'coffee' },
        forest: { name: 'Forest', type: 'forest' },
        waves: { name: 'Waves', type: 'waves' },
        none: { name: 'None', type: 'none' }
    };

    const STORAGE_KEY = 'ambientSoundPreference';

    // ========================================
    // State
    // ========================================
    let state = {
        currentSound: 'none',
        isPlaying: false,
        audioContext: null,
        oscillators: [],
        gainNodes: [],
        enabled: false
    };

    // ========================================
    // Initialization
    // ========================================
    function init() {
        loadPreference();
        initAudioContext();
        bindEvents();
        updateUI();
    }

    function initAudioContext() {
        if (!state.audioContext) {
            state.audioContext = new (window.AudioContext || window.webkitAudioContext)();
        }
    }

    function bindEvents() {
        const ambientToggle = document.getElementById('ambient-toggle');
        const ambientControls = document.getElementById('ambient-controls');
        const soundBtns = document.querySelectorAll('.ambient-sound-btn');

        if (ambientToggle) {
            ambientToggle.addEventListener('click', toggleAmbient);
        }

        if (soundBtns) {
            soundBtns.forEach(btn => {
                btn.addEventListener('click', (e) => {
                    const sound = btn.dataset.sound;
                    setSound(sound);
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

        if (state.enabled && state.isPlaying) {
            play();
        } else if (!state.enabled) {
            stop();
        }
    }

    function setSound(soundType) {
        if (!SOUNDS[soundType]) return;

        state.currentSound = soundType;
        savePreference();
        updateUI();

        // If playing, switch to new sound
        if (state.isPlaying) {
            stop();
            if (state.enabled && soundType !== 'none') {
                play();
            }
        }
    }

    function play() {
        if (!state.enabled || state.currentSound === 'none') return;
        if (state.isPlaying) return;

        initAudioContext();

        if (state.audioContext.state === 'suspended') {
            state.audioContext.resume().then(() => {
                startSound();
            });
        } else {
            startSound();
        }
    }

    function stop() {
        state.oscillators.forEach(osc => osc.stop());
        state.gainNodes.forEach(gain => gain.disconnect());
        state.oscillators = [];
        state.gainNodes = [];
        state.isPlaying = false;
    }

    // ========================================
    // Sound Generation
    // ========================================
    function startSound() {
        switch (state.currentSound) {
            case 'rain':
                createRainSound();
                break;
            case 'coffee':
                createCoffeeSound();
                break;
            case 'forest':
                createForestSound();
                break;
            case 'waves':
                createWavesSound();
                break;
        }
        state.isPlaying = true;
    }

    function createNoiseBuffer(duration = 2) {
        const ctx = state.audioContext;
        const bufferSize = ctx.sampleRate * duration;
        const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
        const data = buffer.getChannelData(0);

        for (let i = 0; i < bufferSize; i++) {
            data[i] = Math.random() * 2 - 1;
        }
        return buffer;
    }

    function createRainSound() {
        const ctx = state.audioContext;
        const now = ctx.currentTime;
        const noiseBuffer = createNoiseBuffer();

        // Create white noise source
        const noiseSource = ctx.createBufferSource();
        noiseSource.buffer = noiseBuffer;
        noiseSource.loop = true;

        // Filter the noise to make it sound like rain (mid-to-high frequencies)
        const filter1 = ctx.createBiquadFilter();
        filter1.type = 'highpass';
        filter1.frequency.value = 1500;

        const filter2 = ctx.createBiquadFilter();
        filter2.type = 'lowpass';
        filter2.frequency.value = 8000;

        // Main volume
        const gainNode = ctx.createGain();
        gainNode.gain.value = 0.15;

        // Add some gentle modulation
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

        state.oscillators.push(noiseSource, lfo);
        state.gainNodes.push(gainNode, filter1, filter2, lfoGain);
    }

    function createCoffeeSound() {
        const ctx = state.audioContext;
        const now = ctx.currentTime;
        const noiseBuffer = createNoiseBuffer();

        // Main noise layer
        const noiseSource = ctx.createBufferSource();
        noiseSource.buffer = noiseBuffer;
        noiseSource.loop = true;

        // Filter for coffee shop chatter (emphasize mid frequencies)
        const filter1 = ctx.createBiquadFilter();
        filter1.type = 'highpass';
        filter1.frequency.value = 200;

        const filter2 = ctx.createBiquadFilter();
        filter2.type = 'lowpass';
        filter2.frequency.value = 4000;

        const gainNode = ctx.createGain();
        gainNode.gain.value = 0.12;

        // Add some tonal elements underneath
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

        state.oscillators.push(noiseSource, tone1, tone2);
        state.gainNodes.push(gainNode, filter1, filter2, tone1Gain, tone2Gain);
    }

    function createForestSound() {
        const ctx = state.audioContext;
        const now = ctx.currentTime;
        const noiseBuffer = createNoiseBuffer();

        // Soft noise base
        const noiseSource = ctx.createBufferSource();
        noiseSource.buffer = noiseBuffer;
        noiseSource.loop = true;

        // Filter for forest ambiance (warm, gentle)
        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.value = 3000;

        const gainNode = ctx.createGain();
        gainNode.gain.value = 0.1;

        // Add soft tonal elements for birds/natural sounds
        const tones = [150, 180, 220, 280].map(freq => {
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

            state.oscillators.push(osc, lfo);
            state.gainNodes.push(gain, lfoGain);

            return { osc, gain };
        });

        noiseSource.connect(filter);
        filter.connect(gainNode);
        gainNode.connect(ctx.destination);

        noiseSource.start(now);

        state.oscillators.push(noiseSource);
        state.gainNodes.push(gainNode, filter);
    }

    function createWavesSound() {
        const ctx = state.audioContext;
        const now = ctx.currentTime;
        const noiseBuffer = createNoiseBuffer();

        // Soft noise base
        const noiseSource = ctx.createBufferSource();
        noiseSource.buffer = noiseBuffer;
        noiseSource.loop = true;

        // Filter for wave sounds (low frequency emphasis)
        const filter1 = ctx.createBiquadFilter();
        filter1.type = 'lowpass';
        filter1.frequency.value = 2000;

        const filter2 = ctx.createBiquadFilter();
        filter2.type = 'highpass';
        filter2.frequency.value = 100;

        const gainNode = ctx.createGain();
        gainNode.gain.value = 0.13;

        // Add low-frequency swell
        const baseTone = ctx.createOscillator();
        baseTone.frequency.value = 60;
        baseTone.type = 'sine';
        const baseToneGain = ctx.createGain();
        baseToneGain.gain.value = 0.03;

        // Modulate for wave-like effect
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

        state.oscillators.push(noiseSource, baseTone, lfo);
        state.gainNodes.push(gainNode, filter1, filter2, baseToneGain, lfoGain);
    }

    // ========================================
    // UI Updates
    // ========================================
    function updateUI() {
        const ambientToggle = document.getElementById('ambient-toggle');
        const ambientControls = document.getElementById('ambient-controls');
        const soundBtns = document.querySelectorAll('.ambient-sound-btn');

        // Update toggle button
        if (ambientToggle) {
            if (state.enabled && state.currentSound !== 'none') {
                ambientToggle.classList.add('active');
            } else {
                ambientToggle.classList.remove('active');
            }
        }

        // Show/hide controls
        if (ambientControls) {
            ambientControls.style.display = state.enabled ? 'grid' : 'none';
        }

        // Update active button
        soundBtns.forEach(btn => {
            if (btn.dataset.sound === state.currentSound && state.enabled) {
                btn.classList.add('active');
            } else {
                btn.classList.remove('active');
            }
        });
    }

    // ========================================
    // Persistence
    // ========================================
    function savePreference() {
        const preference = {
            sound: state.currentSound,
            enabled: state.enabled
        };
        localStorage.setItem(STORAGE_KEY, JSON.stringify(preference));
    }

    function loadPreference() {
        try {
            const preference = JSON.parse(localStorage.getItem(STORAGE_KEY));
            if (preference) {
                state.currentSound = preference.sound || 'none';
                state.enabled = preference.enabled || false;
            }
        } catch (e) {
            console.warn('Could not load ambient sound preference');
        }
    }

    // ========================================
    // Event Integration
    // ========================================
    function startSession() {
        if (state.enabled && state.currentSound !== 'none') {
            play();
        }
    }

    function stopSession() {
        stop();
    }

    // ========================================
    // Public API
    // ========================================
    return {
        init,
        play,
        stop,
        setSound,
        toggleAmbient,
        startSession,
        stopSession
    };
})();
