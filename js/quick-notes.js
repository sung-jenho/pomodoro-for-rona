/**
 * Quick Notes Module
 * Minimalist notepad for "parking lot" technique during focus sessions
 */

const QuickNotesModule = (function () {
    'use strict';

    const STORAGE_KEY = 'pomodoro-quick-notes';
    const POS_KEY = 'pomodoro-quick-notes-pos';

    let notes = [];
    let isDragging = false;
    let dragStartX, dragStartY, startLeft, startTop;
    let notesAnim = null;

    function loadNotes() {
        try {
            const saved = localStorage.getItem(STORAGE_KEY);
            if (saved) notes = JSON.parse(saved);
        } catch (e) { notes = []; }
    }

    function saveNotes() {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
        } catch (e) { /* ignore */ }
    }

    function render() {
        const container = document.getElementById('quick-notes');
        const list = container?.querySelector('.quick-notes-list');
        const empty = container?.querySelector('.quick-notes-empty');
        if (!container || !list) return;

        list.innerHTML = '';
        const lottieEl = container.querySelector('.notes-lottie');
        if (notes.length === 0) {
            empty.style.display = 'block';
            if (lottieEl) lottieEl.style.display = 'block';
        } else {
            empty.style.display = 'none';
            if (lottieEl) lottieEl.style.display = 'none';
            notes.forEach((note, index) => {
                const item = document.createElement('div');
                item.className = 'quick-note-item';
                item.innerHTML = `
                    <span class="quick-note-text">${escapeHtml(note)}</span>
                    <button class="quick-note-remove" aria-label="Remove note">&times;</button>
                `;
                item.querySelector('.quick-note-remove').addEventListener('click', () => removeNote(index));
                list.appendChild(item);
            });
        }
    }

    function escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    function addNote(text) {
        const trimmed = text.trim();
        if (!trimmed) return;
        notes.push(trimmed);
        saveNotes();
        render();
    }

    function removeNote(index) {
        notes.splice(index, 1);
        saveNotes();
        render();
    }

    function clearAll() {
        notes = [];
        saveNotes();
        render();
    }

    function show() {
        const container = document.getElementById('quick-notes');
        if (container) {
            container.classList.add('visible');
            const input = container.querySelector('.quick-notes-input');
            if (input) input.focus();
        }
    }

    function hide() {
        const container = document.getElementById('quick-notes');
        if (container) container.classList.remove('visible');
    }

    function toggle() {
        const container = document.getElementById('quick-notes');
        if (container?.classList.contains('visible')) {
            hide();
        } else {
            show();
        }
    }

    function init() {
        loadNotes();
        const container = document.getElementById('quick-notes');
        if (!container) return;

        // Init notes lottie
        const lottieContainer = container.querySelector('.notes-lottie');
        if (lottieContainer && typeof lottie !== 'undefined') {
            notesAnim = lottie.loadAnimation({
                container: lottieContainer,
                renderer: 'svg',
                loop: true,
                autoplay: true,
                path: 'lottiefiles/notes.json'
            });
        }

        // Restore saved position
        const savedPos = JSON.parse(localStorage.getItem(POS_KEY) || 'null');
        if (savedPos) {
            container.style.left = savedPos.left + 'px';
            container.style.top = savedPos.top + 'px';
            container.style.right = 'auto';
            container.style.bottom = 'auto';
        }

        // Make header draggable
        const header = container.querySelector('.quick-notes-header');
        header.style.cursor = 'move';

        header.addEventListener('mousedown', (e) => {
            if (e.target.closest('.quick-notes-close')) return;
            isDragging = true;
            const rect = container.getBoundingClientRect();
            dragStartX = e.clientX;
            dragStartY = e.clientY;
            startLeft = rect.left;
            startTop = rect.top;
            container.style.right = 'auto';
            container.style.bottom = 'auto';
            container.style.transition = 'none';
            e.preventDefault();
        });

        document.addEventListener('mousemove', (e) => {
            if (!isDragging) return;
            const dx = e.clientX - dragStartX;
            const dy = e.clientY - dragStartY;
            const newLeft = Math.max(0, Math.min(window.innerWidth - container.offsetWidth, startLeft + dx));
            const newTop = Math.max(0, Math.min(window.innerHeight - container.offsetHeight, startTop + dy));
            container.style.left = newLeft + 'px';
            container.style.top = newTop + 'px';
        });

        document.addEventListener('mouseup', () => {
            if (!isDragging) return;
            isDragging = false;
            container.style.transition = '';
            const rect = container.getBoundingClientRect();
            localStorage.setItem(POS_KEY, JSON.stringify({ left: rect.left, top: rect.top }));
        });

        const input = container.querySelector('.quick-notes-input');
        const addBtn = container.querySelector('.quick-notes-add');
        const clearBtn = container.querySelector('.quick-notes-clear');
        const closeBtn = container.querySelector('.quick-notes-close');

        input?.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                addNote(input.value);
                input.value = '';
            }
        });

        addBtn?.addEventListener('click', () => {
            addNote(input.value);
            input.value = '';
            input.focus();
        });

        clearBtn?.addEventListener('click', clearAll);

        closeBtn?.addEventListener('click', hide);

        render();
    }

    return {
        init,
        show,
        hide,
        toggle,
        addNote,
        removeNote,
        clearAll
    };
})();
