/**
 * Music Module
 * Modern focus music widget with preset stations
 */

const MusicModule = (function () {
    'use strict';

    const STATIONS = [
        {
            id: 'lofi-girl',
            name: 'Lofi Girl',
            desc: 'Beats to relax/study to',
            emoji: '🎧',
            type: 'youtube',
            src: 'https://www.youtube.com/embed/jfKfPfyJRdk?autoplay=1&controls=0',
            color: '#FF5E5B'
        },
        {
            id: 'lofi-chill',
            name: 'Chilled Cow',
            desc: 'Hip hop radio',
            emoji: '🌙',
            type: 'youtube',
            src: 'https://www.youtube.com/embed/5yx6BWlEVcY?autoplay=1&controls=0',
            color: '#A78BFA'
        },
        {
            id: 'deep-focus',
            name: 'Deep Focus',
            desc: 'Spotify playlist',
            emoji: '🧠',
            type: 'spotify',
            src: 'https://open.spotify.com/embed/playlist/37i9dQZF1DXZeqnlAZoCZE?utm_source=generator',
            color: '#1DB954'
        },
        {
            id: 'lofi-beats',
            name: 'Lofi Beats',
            desc: 'Spotify playlist',
            emoji: '🎵',
            type: 'spotify',
            src: 'https://open.spotify.com/embed/playlist/37i9dQZF1DWWQRwui0ExPn?utm_source=generator',
            color: '#06D6A0'
        },
        {
            id: 'jazz-vibes',
            name: 'Jazz Vibes',
            desc: 'Cozy jazz for focus',
            emoji: '🎷',
            type: 'youtube',
            src: 'https://www.youtube.com/embed/Dx5qFachd3A?autoplay=1&controls=0',
            color: '#F59E0B'
        },
        {
            id: 'nature',
            name: 'Nature Sounds',
            desc: 'Spotify playlist',
            emoji: '🌿',
            type: 'spotify',
            src: 'https://open.spotify.com/embed/playlist/37i9dQZF1DX4PP3DA4J0N8?utm_source=generator',
            color: '#34D399'
        }
    ];

    let currentStation = localStorage.getItem('pomodoro-music-station') || 'lofi-girl';

    function renderMusicPanel() {
        const existing = document.getElementById('music-panel');
        if (existing) { existing.remove(); return; }

        const panel = document.createElement('div');
        panel.id = 'music-panel';
        panel.className = 'bg-upload-panel music-panel';

        panel.innerHTML = `
            <div class="bg-upload-header">
                <span class="bg-upload-title">🎵 Focus Music</span>
                <button class="music-close bg-upload-close" aria-label="Close panel">&times;</button>
            </div>
            <div class="music-stations">
                ${STATIONS.map(s => `
                    <button class="station-card ${s.id === currentStation ? 'active' : ''}" 
                        data-id="${s.id}" title="${s.desc}"
                        style="--station-color: ${s.color}">
                        <span class="station-emoji">${s.emoji}</span>
                        <span class="station-name">${s.name}</span>
                        <span class="station-desc">${s.desc}</span>
                    </button>
                `).join('')}
            </div>
            <div id="music-player-container" class="music-player-embed"></div>
        `;

        document.body.appendChild(panel);

        panel.querySelector('.music-close').addEventListener('click', () => panel.remove());

        panel.querySelectorAll('.station-card').forEach(card => {
            card.addEventListener('click', () => {
                panel.querySelectorAll('.station-card').forEach(c => c.classList.remove('active'));
                card.classList.add('active');
                currentStation = card.dataset.id;
                localStorage.setItem('pomodoro-music-station', currentStation);
                embedStation(currentStation);
            });
        });

        embedStation(currentStation);
    }

    function embedStation(id) {
        const station = STATIONS.find(s => s.id === id);
        const container = document.getElementById('music-player-container');
        if (!station || !container) return;

        container.innerHTML = '';
        const iframe = document.createElement('iframe');
        iframe.src = station.src;
        iframe.width = '100%';
        iframe.height = station.type === 'spotify' ? '152' : '120';
        iframe.frameBorder = '0';
        iframe.allow = 'autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture';
        iframe.loading = 'lazy';
        if (station.type === 'spotify') {
            iframe.setAttribute('allowtransparency', 'true');
        }
        container.appendChild(iframe);
    }

    function init() {
        const toggle = document.getElementById('music-toggle');
        if (toggle) {
            toggle.addEventListener('click', renderMusicPanel);
        }
    }

    return { init };
})();
