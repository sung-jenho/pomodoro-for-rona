/**
 * Focus Companion Module
 * A friendly chat bot with predefined responses for productivity support
 */

const FocusCompanionModule = (function () {
    'use strict';

    const R = {
        greeting: [
            "Hey! Ready to crush it today? 💪", "Welcome back! Let's make this session count.",
            "Hi there! Your focus journey continues. Let's go!", "Good to see you! Time to get in the zone.",
            "Hey! Deep breath in... let's begin. 🧘", "Ready to focus? I believe in you!",
            "Another session, another step forward. Let's do this!", "Welcome! Set your intention for this session.",
            "Hey friend! The clock is ticking — let's make it matter.", "Greetings, focus warrior! Your mind is about to level up.",
            "Hello! Remember: small steps, big results.", "Hi! You showed up — that's already half the battle won.",
            "Welcome! What's the one thing you want to accomplish?", "Hey! The best time to focus is right now.",
            "Good to have you here. Let's turn intention into action."
        ],
        encouragement: [
            "You're doing amazing! Keep that momentum going. 🔥", "Halfway there — you've got this!",
            "Your focus is impressive. Don't stop now!", "Every minute counts. You're building something great.",
            "Stay strong! The results will be worth it.", "I can see your determination from here. Keep going!",
            "You're in the zone — ride that wave! 🌊", "Progress isn't always visible, but it's happening. Trust the process.",
            "This is where growth happens. Right here, right now.", "Your future self will thank you for this session.",
            "Consistency beats perfection. You're showing up — that's what matters.", "The discomfort of focus is temporary. The results are lasting.",
            "You're not just working — you're building discipline. 💎", "Every session is a deposit in your productivity bank.",
            "Look at you, focusing like a pro! Keep it up!", "The fact that you're still going says everything about your character.",
            "Small wins compound. This session matters more than you think.", "You're stronger than your distractions right now.",
            "Focus is a muscle — and you're flexing it hard right now!", "The struggle is real, but so are the results. Push through!"
        ],
        distracted: [
            "Distracted? Try 5-4-3-2-1: 5 things you see, 4 you hear, 3 you touch, 2 you smell, 1 you taste.",
            "That thought? Jot it in Quick Notes and deal with it later.", "Close your eyes for 10 seconds. Breathe. Refocus.",
            "It's okay to feel distracted — just don't let it win. Gently return.", "Name 3 things you're grateful for right now. Then get back to it.",
            "Distraction is your brain seeking easy dopamine. Stay strong.", "Acknowledge the distraction, then say 'not now.' Your task deserves attention.",
            "Pick ONE tiny subtask and focus only on that for 2 minutes.", "Your phone is probably the culprit. Put it face-down and out of reach.",
            "The magic is in returning to focus, not never losing it.", "Try the 'parking lot' — write it down, revisit after this session.",
            "Stand up, stretch for 15 seconds, sit back down. Reset.", "Guide your mind back like a puppy on a leash. 🐕",
            "What is the distraction telling you? Maybe you need a different approach.", "You chose to focus. That choice still stands. Reclaim it.",
            "Every time you resist distraction, you're training your brain. This is reps!", "Work in 2-minute micro-sprints. Just 2 minutes. Then another.",
            "The urge to check something else passes in ~90 seconds. Ride it out.", "Visualize your task as a single road. Stay on it.",
            "If you keep getting distracted, break the task into smaller pieces."
        ],
        break_time: [
            "Break time! Stand up and stretch. 🧘", "Great session! Time for a well-deserved rest.",
            "You earned this break! Step away from the screen.", "Hydration check! Grab some water. 💧",
            "Try some neck rolls and shoulder shrugs.", "Rest your eyes — look 20ft away for 20 seconds (20-20-20 rule).",
            "Your brain needs this to consolidate what you learned.", "Maybe do a quick stretch or walk around.",
            "You crushed that session! Give your mind a breather.", "Even machines need downtime. 🔋",
            "Do 10 jumping jacks to get the blood flowing!", "Your next session will be even better after this break.",
            "Try breathing: in for 4, hold for 4, out for 4.", "Think about something that made you smile today.",
            "Roll your wrists, stretch your fingers. Your hands work hard too!", "Avoid screens if you can. Let your eyes truly rest.",
            "A small snack can do wonders for your next session.", "Look out a window. Let your mind wander freely."
        ],
        long_break: [
            "Long break! Perfect time for a quick walk. 🚶", "Full cycle complete! Take a proper rest.",
            "Step outside for some fresh air?", "Four sessions done! Give your brain a real rest.",
            "Maybe a quick meditation?", "Do something completely different for 15 minutes.",
            "Make a cup of tea or coffee. Mindfully. ☕", "Let your mind fully relax for a bit.",
            "Try a body scan — notice tension and let it go.", "You're building incredible discipline. Now rest properly.",
            "Call a friend, pet a dog, or just breathe.", "Tidy your workspace? Clean space = clear mind.",
            "Your brain consolidates learning during rest. Make it count.", "Stand up, walk around, let thoughts settle naturally."
        ],
        session_complete: [
            "Session complete! 🎉 You did it!", "Another one in the books! Great job!",
            "Finished! That's real progress right there.", "Boom! Session done. How good does that feel?",
            "Nailed it! Appreciate what you just accomplished.", "You're building something incredible, one session at a time.",
            "Done and done! Your dedication is inspiring.", "Another session conquered! 🏆",
            "Fantastic work! That session counted.", "You showed up the whole time. Respect!",
            "Remember this feeling when the next session feels tough.", "You just proved you can do hard things.",
            "Another one down! You're on a roll. 🎲", "The compound effect of these sessions is massive.",
            "You're closer to your goals than you were 25 minutes ago.", "Every completed session is a brick in your success wall.",
            "You, focused, determined, unstoppable. 💥", "Let that accomplishment fuel your next one."
        ],
        motivation: [
            "\"The secret of getting ahead is getting started.\" — Mark Twain",
            "\"Focus on being productive instead of busy.\" — Tim Ferriss",
            "\"It's not that I'm so smart, it's just that I stay with problems longer.\" — Einstein",
            "\"The only way to do great work is to love what you do.\" — Steve Jobs",
            "\"Discipline is choosing between what you want now and what you want most.\" — Lincoln",
            "\"Success is the sum of small efforts, repeated day in and day out.\" — Robert Collier",
            "\"Don't watch the clock; do what it does. Keep going.\" — Sam Levenson",
            "\"You don't have to be great to start, but you have to start to be great.\" — Zig Ziglar",
            "\"The future depends on what you do today.\" — Gandhi",
            "\"Action is the foundational key to all success.\" — Picasso",
            "\"Push yourself, because no one else is going to do it for you.\"",
            "\"Great things never come from comfort zones.\"",
            "\"Dream it. Wish it. Do it.\"",
            "\"The harder you work for something, the greater you'll feel when you achieve it.\"",
            "\"Don't stop when you're tired. Stop when you're done.\"",
            "\"Wake up with determination. Go to bed with satisfaction.\"",
            "\"Do something today that your future self will thank you for.\"",
            "\"Little things make big days.\"",
            "\"It's going to be hard, but hard does not mean impossible.\"",
            "\"There are no shortcuts to any place worth going.\" — Beverly Sills",
            "\"The only place where success comes before work is in the dictionary.\" — Vidal Sassoon",
            "\"Hardships often prepare ordinary people for an extraordinary destiny.\" — C.S. Lewis",
            "\"Don't wait for opportunity. Create it.\"",
            "\"What you do today can improve all your tomorrows.\" — Ralph Marston",
            "\"Believe you can and you're halfway there.\" — Theodore Roosevelt"
        ],
        morning: [
            "Good morning! Starting early gives you a huge advantage. 🌅", "Morning sessions set the tone for the whole day.",
            "Early bird gets the focus done! You're already winning.", "Use this fresh mind for your hardest task.",
            "The world is still quiet — perfect for deep focus.", "Starting your day with focus? Power move. 💪",
            "Morning clarity is real — your brain is rested and ready.", "What's the most important thing you'll tackle today?",
            "There's something magical about morning focus. Channel it!", "A focused morning creates a productive day."
        ],
        afternoon: [
            "Afternoon slump? This session will re-energize you! ☀️", "Post-lunch focus is tough, but you're tougher.",
            "The afternoon is where champions separate from the crowd.", "A focused session is better than another coffee.",
            "Afternoon sessions build serious discipline.", "Keep the momentum going! The afternoon is yours.",
            "Don't let the afternoon steal your focus.", "Focus on a lighter task first to build momentum.",
            "Most people give up after lunch. You didn't. That says everything.", "The afternoon can be productive too — you're proving it!"
        ],
        evening: [
            "Evening session! You're putting in the extra work. 🌙", "Some of the best ideas come after dark.",
            "Evening sessions have a special calm. Use it for creative work.", "Your dedication is unmatched. Don't forget to rest later!",
            "Evening focus is a different kind of quiet. Embrace it.", "Wrapping up the day focused? That's finishing strong.",
            "The day's almost done, but you're not. One more solid session!", "Where the dedicated outwork the competition.",
            "Make this count, then treat yourself to real rest.", "Burning the midnight oil? Make sure it's worth it."
        ],
        stressed: [
            "This is one session. Just one. You can do one session.", "Stress means something matters. Channel it into focus.",
            "Break your task into the smallest possible step. Then do just that.", "Stress shrinks when you take action. Start with one tiny step.",
            "Breathe in 4, hold 4, out 4. Now refocus.", "Write down what's bothering you, then set it aside.",
            "You've handled tough situations before. This is no different.", "Focus on what you CAN control right now.",
            "Stress is temporary. The progress you make now is permanent.", "The pressure means you care. Channel that energy.",
            "Tense every muscle for 5 seconds, then release. Instant reset.", "Come back to right now. Just this moment.",
            "You don't have to solve everything. Just make progress on one thing.", "This timer IS your structure. Trust it.",
            "When everything feels urgent, pick ONE thing. The rest can wait 25 minutes."
        ],
        tired: [
            "A focused session can actually wake you up. Momentum builds energy!", "Start with the easiest part. Momentum follows action.",
            "Give this session your best 25 minutes.", "If genuinely exhausted, take a longer break first. Then come back.",
            "Do some light stretching, then ease into focus.", "Sometimes tiredness is just resistance in disguise. Push through gently.",
            "Focus on just showing up. Quality follows.", "Tiredness peaks and fades. It gets easier after 5 minutes.",
            "Be kind to yourself. Do what you can, that's enough.", "Splash cold water on your face. Try it!",
            "Sit up straight, 3 deep breaths, recommit. Your body follows posture.", "Energy follows action. Start moving and it will come."
        ],
        stuck: [
            "Stuck? Try explaining the problem out loud as if teaching someone.", "Switch to a completely different approach for 5 minutes.",
            "Stuck? Write down what you know and what you don't. The gap is your next step.", "Take a micro-break. Sometimes answers come when you stop looking.",
            "Stuck? Break it down: what's the smallest piece you CAN solve?", "Ask: 'What would I do if I weren't stuck?' Then do that.",
            "Rubber duck it — explain the problem step by step to an imaginary friend. 🦆", "Stuck often means you're close. Don't give up now.",
            "Try working on something else for 10 minutes, then return with fresh eyes.", "Stuck? Google it. Someone has probably solved this before.",
            "What's the simplest version of what you're trying to do? Start there.", "Stuck is a signal to change tactics, not to quit.",
            "Sketch it out. Sometimes visualizing unlocks the answer.", "What would you tell a friend who was stuck on this?",
            "Set a 5-minute timer to just try something — anything. Action beats overthinking."
        ],
        bored: [
            "Bored? That's your brain craving novelty. Add a challenge: can you finish faster?", "Gamify it — race against your own best time.",
            "Boredom means the task is too easy or too hard. Adjust the difficulty.", "Try a different environment. Even moving to another chair helps.",
            "Bored? Listen to something new while you work.", "Make it a game: how much can you get done before the timer ends?",
            "Boredom at work is often under-stimulation. Add background music or ambient sounds.", "Promise yourself a reward after this session. Give your brain something to look forward to.",
            "Bored? Remind yourself WHY this matters. Purpose cures boredom.", "Switch tasks within the session. Variety keeps the mind engaged."
        ],
        hello: [
            "Hey there! 👋 Need some focus support?", "Hello! I'm your focus companion. How can I help?",
            "Hi! Want a motivation boost, or just someone to keep you company?", "Hey! I'm here to help you stay on track. What do you need?",
            "Hello! Ready to be productive together?"
        ],
        thanks: [
            "You're welcome! Now get back to it — you're doing great! 😊", "Anytime! That's what I'm here for.",
            "No problem! Your focus is the real thanks. Keep going!", "Happy to help! Now let's crush this session.",
            "You got it! Back to focus mode — you've got this!"
        ],
        help: [
            "I can help with: motivation, focus tips, break reminders, or just chat! Try saying 'motivate me', 'I'm distracted', or 'I'm stuck'.",
            "Need help? Say things like: 'I'm tired', 'motivate me', 'I'm stressed', 'I'm bored', or just vent!",
            "I respond to keywords! Try: distracted, stuck, tired, bored, stressed, motivate, break, hello, thanks, or tell me what's on your mind.",
            "Here's what I understand: greetings, motivation requests, distraction, stress, tiredness, boredom, feeling stuck, and more. Just talk to me!"
        ],
        fallback: [
            "I hear you! Sometimes just expressing it helps. Now let's refocus — you've got this.",
            "Not sure I fully understand, but I'm here for you! Try telling me how you're feeling.",
            "Interesting! Whatever's on your mind, this focus session is your time. Make it count.",
            "I may not have the perfect response, but I know you have the perfect ability to focus. Keep going!",
            "Hmm, I'm a simple bot but I care! Try saying 'motivate me' or 'I'm distracted' for specific help.",
            "I'm listening! Even if I don't always get it, your focus matters. Let's keep at it.",
            "That's a thought! While you process it, remember: this session is yours. Own it.",
            "I might not fully get that, but here's what I know: you showed up, and that counts. 💪"
        ]
    };

    const KEYWORDS = {
        hello: ['hello', 'hi', 'hey', 'sup', 'yo', 'hola', 'greetings', 'morning', 'afternoon', 'evening'],
        distracted: ['distract', 'distracted', 'can\'t focus', 'unfocused', 'wandering', 'losing focus', 'side tracked', 'sidetracked', 'procrastinat', 'scrolling', 'phone', 'social media'],
        stressed: ['stress', 'stressed', 'anxious', 'anxiety', 'overwhelm', 'overwhelmed', 'panic', 'nervous', 'worried', 'pressure', 'too much', 'burnout'],
        tired: ['tired', 'exhausted', 'sleepy', 'fatigue', 'drained', 'low energy', 'no energy', 'worn out', 'burnt out', 'drowsy', 'yawn'],
        stuck: ['stuck', 'blocked', 'can\'t think', 'blank', 'no ideas', 'lost', 'confused', 'don\'t know how', 'clueless'],
        bored: ['bored', 'boring', 'uninteresting', 'tedious', 'monotonous', 'dull', 'meh', 'unmotivated'],
        motivation: ['motivat', 'inspire', 'quote', 'wisdom', 'encourage', 'pep talk', 'pump up', 'give me strength', 'need a push'],
        break_time: ['break', 'rest', 'pause', 'time off', 'breathe', 'stretch', 'relax'],
        help: ['help', 'what can you', 'commands', 'how to', 'options', 'what do you do'],
        thanks: ['thanks', 'thank you', 'thx', 'ty', 'appreciate', 'grateful']
    };

    let chatHistory = [];
    let isTyping = false;
    let isDragging = false;
    let dragStartX, dragStartY, startLeft, startTop;
    const POS_KEY = 'pomodoro-focus-companion-pos';

    function pick(arr) {
        return arr[Math.floor(Math.random() * arr.length)];
    }

    function matchCategory(text) {
        const lower = text.toLowerCase();
        for (const [category, words] of Object.entries(KEYWORDS)) {
            for (const word of words) {
                if (lower.includes(word)) return category;
            }
        }
        return 'fallback';
    }

    function getTimeCategory() {
        const h = new Date().getHours();
        if (h >= 5 && h < 12) return 'morning';
        if (h >= 12 && h < 17) return 'afternoon';
        if (h >= 17 && h < 22) return 'evening';
        return 'evening';
    }

    function getResponse(text) {
        const category = matchCategory(text);
        if (category === 'hello') {
            const timeCat = getTimeCategory();
            return pick(R[timeCat]) + ' ' + pick(R.greeting);
        }
        if (category === 'motivation') return pick(R.motivation);
        if (R[category]) return pick(R[category]);
        return pick(R.fallback);
    }

    function addMessage(text, isUser) {
        chatHistory.push({ text, isUser, time: Date.now() });
        renderChat();
    }

    function renderChat() {
        const list = document.querySelector('.companion-messages');
        if (!list) return;
        list.scrollTop = list.scrollHeight;
    }

    function appendMessage(text, isUser) {
        const list = document.querySelector('.companion-messages');
        if (!list) return;

        const msg = document.createElement('div');
        msg.className = isUser ? 'companion-msg user' : 'companion-msg bot';

        if (!isUser) {
            const avatar = document.createElement('span');
            avatar.className = 'companion-avatar';
            avatar.textContent = '🤖';
            msg.appendChild(avatar);
        }

        const bubble = document.createElement('span');
        bubble.className = 'companion-bubble';
        bubble.textContent = text;
        msg.appendChild(bubble);

        list.appendChild(msg);
        list.scrollTop = list.scrollHeight;
    }

    function showTyping() {
        const list = document.querySelector('.companion-messages');
        if (!list) return;
        const typing = document.createElement('div');
        typing.className = 'companion-msg bot typing-indicator';
        typing.innerHTML = '<span class="companion-avatar">🤖</span><span class="companion-bubble"><span class="dot"></span><span class="dot"></span><span class="dot"></span></span>';
        list.appendChild(typing);
        list.scrollTop = list.scrollHeight;
    }

    function removeTyping() {
        const el = document.querySelector('.typing-indicator');
        if (el) el.remove();
    }

    function sendMessage(text) {
        if (!text.trim() || isTyping) return;
        addMessage(text, true);
        appendMessage(text, true);

        isTyping = true;
        showTyping();

        const delay = 400 + Math.random() * 800;
        setTimeout(() => {
            removeTyping();
            const response = getResponse(text);
            addMessage(response, false);
            appendMessage(response, false);
            isTyping = false;
        }, delay);
    }

    function triggerContextual(category) {
        if (isTyping) return;
        const text = pick(R[category]);
        isTyping = true;
        showTyping();
        setTimeout(() => {
            removeTyping();
            addMessage(text, false);
            appendMessage(text, false);
            isTyping = false;
        }, 600);
    }

    function show() {
        const el = document.getElementById('focus-companion');
        if (el) el.classList.add('visible');
    }

    function hide() {
        const el = document.getElementById('focus-companion');
        if (el) el.classList.remove('visible');
    }

    function toggle() {
        const el = document.getElementById('focus-companion');
        if (el?.classList.contains('visible')) hide();
        else show();
    }

    function init() {
        const container = document.getElementById('focus-companion');
        if (!container) return;

        // Restore saved position
        const savedPos = JSON.parse(localStorage.getItem(POS_KEY) || 'null');
        if (savedPos) {
            container.style.left = savedPos.left + 'px';
            container.style.top = savedPos.top + 'px';
            container.style.right = 'auto';
            container.style.bottom = 'auto';
        }

        // Make header draggable
        const header = container.querySelector('.companion-header');
        header.addEventListener('mousedown', (e) => {
            if (e.target.closest('.companion-close')) return;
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

        const input = container.querySelector('.companion-input');
        const sendBtn = container.querySelector('.companion-send');
        const closeBtn = container.querySelector('.companion-close');

        input?.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                sendMessage(input.value);
                input.value = '';
            }
        });

        sendBtn?.addEventListener('click', () => {
            sendMessage(input.value);
            input.value = '';
            input.focus();
        });

        closeBtn?.addEventListener('click', hide);

        // Welcome message
        setTimeout(() => {
            const timeCat = getTimeCategory();
            const welcome = pick(R[timeCat]) + ' ' + pick(R.greeting);
            addMessage(welcome, false);
            appendMessage(welcome, false);
        }, 1500);
    }

    return {
        init, show, hide, toggle,
        triggerContextual,
        onSessionStart: () => triggerContextual('encouragement'),
        onSessionComplete: () => triggerContextual('session_complete'),
        onBreakStart: () => triggerContextual('break_time'),
        onLongBreak: () => triggerContextual('long_break')
    };
})();
