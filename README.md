# Ronami's Pomodoro Timer

A clean, modular Pomodoro Timer built with vanilla JavaScript following professional coding standards and separation of concerns.

## Features

- **Three Session Types**: Focus (25min), Short Break (5min), Long Break (15min)
- **Smart Session Flow**: Automatic transition between work and break sessions
- **Session Tracking**: Visual indicators for completed pomodoros (4 cycles → long break)
- **Progress Ring**: Animated circular progress indicator
- **Audio Alerts**: Web Audio API-generated alarm when sessions complete
- **Browser Notifications**: Desktop notifications (with permission)
- **Keyboard Shortcuts**: Full keyboard accessibility
- **Responsive Design**: Works on desktop and mobile (320px+)
- **Accessibility**: ARIA labels, focus states, reduced motion support

## Quick Start

1. Clone the repository:
   ```bash
   git clone https://github.com/sung-jenho/pomodoro-for-rona.git
   cd pomodoro-for-rona
   ```

2. Serve locally (any static server works):
   ```bash
   # Python 3
   python -m http.server 3000

   # Node.js (with npx)
   npx serve

   # PHP
   php -S localhost:3000
   ```

3. Open `http://localhost:3000` in your browser

## Keyboard Shortcuts

| Key | Action |
|-----|--------|
| `Space` | Start / Pause timer |
| `R` | Reset current session |
| `1` | Switch to Focus session |
| `2` | Switch to Short Break |
| `3` | Switch to Long Break |

## Project Structure

```
pomodoro-for-rona/
├── index.html              # Main HTML with semantic markup
├── css/
│   └── styles.css          # Responsive styles with CSS custom properties
├── js/
│   ├── timer.js            # Timer logic and state management
│   ├── ui.js               # DOM manipulation and visual updates
│   ├── ambient-sounds.js   # Ambient sound playback (audio files or synthesized)
│   └── app.js              # Initialization and event coordination
├── sounds/                 # Ambient audio files (rain.wav, fireplace.mp3, etc.)
└── images/
    └── background.gif      # Animated background image
```

## Architecture

The application follows the **Revealing Module Pattern** with clear separation of concerns:

### `timer.js` - Business Logic Layer

Handles all timer-related logic independent of the UI:

- **State Management**: Encapsulates timer state (time remaining, session type, pomodoro count)
- **Event System**: Pub/sub pattern (`on`/`off`/`emit`) for loose coupling
- **Session Control**: Start, pause, reset, and session switching
- **Auto-transitions**: Intelligent session flow (focus → break → focus)

```javascript
// Example usage
TimerModule.start();
TimerModule.pause();
TimerModule.setSession('shortBreak');
TimerModule.on('tick', (data) => console.log(data.timeRemaining));
```

### `ui.js` - Presentation Layer

Manages all DOM interactions and visual feedback:

- **Element Caching**: Performance optimization via DOM reference storage
- **Display Updates**: Timer, progress ring, session labels
- **Theme Management**: Dynamic color schemes per session type
- **Notifications**: Browser notifications and audio alerts

```javascript
// Example usage
UIModule.updateTimerDisplay('05:00');
UIModule.playAlarmSound(3);
UIModule.setTheme('pomodoro');
```

### `app.js` - Coordination Layer

Acts as the bridge between timer and UI modules:

- **Event Binding**: Subscribes to timer events, triggers UI updates
- **User Interaction**: Handles button clicks and keyboard shortcuts
- **Initialization**: Bootstraps the application on DOM ready

## Customization

### Timer Durations

Edit `js/timer.js` to modify session lengths:

```javascript
const DURATIONS = {
    pomodoro: 25 * 60,      // 25 minutes (in seconds)
    shortBreak: 5 * 60,     // 5 minutes
    longBreak: 15 * 60      // 15 minutes
};
```

### Color Themes

Modify CSS custom properties in `css/styles.css`:

```css
:root {
    --color-pomodoro: #e94560;      /* Focus session color */
    --color-short-break: #4ecca3;   /* Short break color */
    --color-long-break: #3b82f6;    /* Long break color */
}
```

### Alarm Sound

Adjust the audio frequency and pattern in `js/ui.js`:

```javascript
oscillator.frequency.setValueAtTime(880, ctx.currentTime); // Hz (A5 note)
oscillator.type = 'sine'; // Options: sine, square, sawtooth, triangle
```

## Browser Support

- Chrome 66+
- Firefox 60+
- Safari 12+
- Edge 79+

Requires Web Audio API and CSS Custom Properties support.

## Accessibility

- **ARIA Labels**: All interactive elements properly labeled
- **Focus Management**: Visible focus states for keyboard navigation
- **Reduced Motion**: Respects `prefers-reduced-motion` preference
- **High Contrast**: Enhanced styles for `prefers-contrast: high`
- **Screen Readers**: Live regions announce timer updates

## Development Philosophy

1. **Separation of Concerns**: Logic, UI, and coordination are isolated
2. **No Global Variables**: State encapsulated within modules
3. **Event-Driven Architecture**: Modules communicate via events, not direct calls
4. **Progressive Enhancement**: Works without JavaScript (displays initial state)
5. **Mobile-First**: Responsive design starts from smallest screens
6. **Graceful Fallback**: Ambient sounds use real audio files when available, synthesized via Web Audio API as fallback

## License

MIT License - feel free to use and modify for your own projects.

---

Built with vanilla JavaScript, no dependencies required.
