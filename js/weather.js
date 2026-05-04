/**
 * Weather Module
 * Fetches local weather and suggests ambient sounds
 */

const WeatherModule = (function () {
    'use strict';

    const AMBIENT_MAP = {
        rain: [51, 53, 55, 56, 57, 61, 63, 65, 66, 67, 80, 81, 82],
        waves: [71, 73, 75, 77, 85, 86],
        forest: [95, 96, 99],
        fire: []
    };

    let currentWeather = null;
    let suggestedSound = null;

    async function fetchWeather() {
        if (!navigator.geolocation) return null;

        return new Promise((resolve) => {
            navigator.geolocation.getCurrentPosition(
                async (position) => {
                    const { latitude, longitude } = position.coords;
                    try {
                        const response = await fetch(
                            `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=weather_code,temperature_2m`
                        );
                        const data = await response.json();
                        currentWeather = {
                            code: data.current.weather_code,
                            temp: Math.round(data.current.temperature_2m)
                        };
                        resolve(currentWeather);
                    } catch (e) {
                        resolve(null);
                    }
                },
                () => resolve(null)
            );
        });
    }

    function getSuggestion(weatherCode) {
        for (const [sound, codes] of Object.entries(AMBIENT_MAP)) {
            if (codes.includes(weatherCode)) {
                return sound;
            }
        }
        return null;
    }

    function getWeatherEmoji(code) {
        if ([0].includes(code)) return '☀️';
        if ([1, 2, 3].includes(code)) return '⛅';
        if ([45, 48].includes(code)) return '🌫️';
        if ([51, 53, 55, 56, 57, 61, 63, 65, 66, 67, 80, 81, 82].includes(code)) return '🌧️';
        if ([71, 73, 75, 77, 85, 86].includes(code)) return '❄️';
        if ([95, 96, 99].includes(code)) return '⛈️';
        return '🌤️';
    }

    function render() {
        const container = document.getElementById('weather-widget');
        if (!container) return;

        if (!currentWeather) {
            container.innerHTML = `
                <div class="weather-loading">
                    <span class="weather-icon">🌤️</span>
                    <span class="weather-text">Detecting weather...</span>
                </div>
            `;
            return;
        }

        suggestedSound = getSuggestion(currentWeather.code);

        container.innerHTML = `
            <div class="weather-content">
                <span class="weather-icon">${getWeatherEmoji(currentWeather.code)}</span>
                <span class="weather-temp">${currentWeather.temp}°</span>
            </div>
            ${suggestedSound ? `
                <div class="weather-suggestion">
                    <span class="suggestion-label">Suggested:</span>
                    <button class="suggestion-btn" data-sound="${suggestedSound}">
                        ${getSoundIcon(suggestedSound)} ${capitalize(suggestedSound)}
                    </button>
                </div>
            ` : ''}
        `;

        container.querySelector('.suggestion-btn')?.addEventListener('click', (e) => {
            const sound = e.currentTarget.dataset.sound;
            document.dispatchEvent(new CustomEvent('applyWeatherSuggestion', { detail: { sound } }));
        });
    }

    function getSoundIcon(sound) {
        const icons = { rain: '🌧️', waves: '🌊', forest: '🌲', fire: '🔥' };
        return icons[sound] || '🎵';
    }

    function capitalize(str) {
        return str.charAt(0).toUpperCase() + str.slice(1);
    }

    async function init() {
        await fetchWeather();
        render();
    }

    return {
        init,
        getCurrentWeather: () => currentWeather,
        getSuggestedSound: () => suggestedSound
    };
})();
