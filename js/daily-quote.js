/**
 * Daily Quote Module
 * Shows a productivity/focus quote each day
 */

const DailyQuoteModule = (function () {
    'use strict';

    const QUOTES = [
        { text: "The secret of getting ahead is getting started.", author: "Mark Twain" },
        { text: "Focus on being productive instead of busy.", author: "Tim Ferriss" },
        { text: "It's not that I'm so smart, it's just that I stay with problems longer.", author: "Albert Einstein" },
        { text: "The only way to do great work is to love what you do.", author: "Steve Jobs" },
        { text: "Discipline is choosing between what you want now and what you want most.", author: "Abraham Lincoln" },
        { text: "Success is the sum of small efforts, repeated day in and day out.", author: "Robert Collier" },
        { text: "Don't watch the clock; do what it does. Keep going.", author: "Sam Levenson" },
        { text: "You don't have to be great to start, but you have to start to be great.", author: "Zig Ziglar" },
        { text: "The future depends on what you do today.", author: "Mahatma Gandhi" },
        { text: "Action is the foundational key to all success.", author: "Pablo Picasso" },
        { text: "Push yourself, because no one else is going to do it for you.", author: "Unknown" },
        { text: "Great things never come from comfort zones.", author: "Unknown" },
        { text: "Dream it. Wish it. Do it.", author: "Unknown" },
        { text: "Success doesn't just find you. You have to go out and get it.", author: "Unknown" },
        { text: "The harder you work for something, the greater you'll feel when you achieve it.", author: "Unknown" },
        { text: "Don't stop when you're tired. Stop when you're done.", author: "Unknown" },
        { text: "Wake up with determination. Go to bed with satisfaction.", author: "Unknown" },
        { text: "Do something today that your future self will thank you for.", author: "Sean Patrick Flanery" },
        { text: "Little things make big days.", author: "Unknown" },
        { text: "It's going to be hard, but hard does not mean impossible.", author: "Unknown" },
        { text: "Don't wait for opportunity. Create it.", author: "Unknown" },
        { text: "There are no shortcuts to any place worth going.", author: "Beverly Sills" },
        { text: "The only place where success comes before work is in the dictionary.", author: "Vidal Sassoon" },
        { text: "Hardships often prepare ordinary people for an extraordinary destiny.", author: "C.S. Lewis" },
        { text: "Believe you can and you're halfway there.", author: "Theodore Roosevelt" },
        { text: "What you do today can improve all your tomorrows.", author: "Ralph Marston" },
        { text: "The way to get started is to quit talking and begin doing.", author: "Walt Disney" },
        { text: "Don't be afraid to give up the good to go for the great.", author: "John D. Rockefeller" },
        { text: "I find that the harder I work, the more luck I seem to have.", author: "Thomas Jefferson" },
        { text: "Success is not final, failure is not fatal: it is the courage to continue that counts.", author: "Winston Churchill" },
        { text: "The best time to plant a tree was 20 years ago. The second best time is now.", author: "Chinese Proverb" },
        { text: "Your limitation—it's only your imagination.", author: "Unknown" },
        { text: "Everything you've ever wanted is on the other side of fear.", author: "George Addair" },
        { text: "The only impossible journey is the one you never begin.", author: "Tony Robbins" },
        { text: "You are never too old to set another goal or to dream a new dream.", author: "C.S. Lewis" },
        { text: "The mind is everything. What you think you become.", author: "Buddha" },
        { text: "Strive not to be a success, but rather to be of value.", author: "Albert Einstein" },
        { text: "The best revenge is massive success.", author: "Frank Sinatra" },
        { text: "People often say that motivation doesn't last. Well, neither does bathing — that's why we recommend it daily.", author: "Zig Ziglar" },
        { text: "I have not failed. I've just found 10,000 ways that won't work.", author: "Thomas Edison" },
        { text: "A person who never made a mistake never tried anything new.", author: "Albert Einstein" },
        { text: "The question isn't who is going to let me; it's who is going to stop me.", author: "Ayn Rand" },
        { text: "When everything seems to be going against you, remember that the airplane takes off against the wind.", author: "Henry Ford" },
        { text: "It's not the years in your life that count. It's the life in your years.", author: "Abraham Lincoln" },
        { text: "Change your thoughts and you change your world.", author: "Norman Vincent Peale" },
        { text: "Either write something worth reading or do something worth writing.", author: "Benjamin Franklin" },
        { text: "Nothing is impossible, the word itself says 'I'm possible'!", author: "Audrey Hepburn" },
        { text: "The only limit to our realization of tomorrow will be our doubts of today.", author: "Franklin D. Roosevelt" },
        { text: "It does not matter how slowly you go as long as you do not stop.", author: "Confucius" },
        { text: "In the middle of every difficulty lies opportunity.", author: "Albert Einstein" },
        { text: "You miss 100% of the shots you don't take.", author: "Wayne Gretzky" },
        { text: "Whether you think you can or you think you can't, you're right.", author: "Henry Ford" },
        { text: "The only person you are destined to become is the person you decide to be.", author: "Ralph Waldo Emerson" },
        { text: "Knowing is not enough; we must apply. Willing is not enough; we must do.", author: "Johann Wolfgang von Goethe" },
        { text: "We generate fears while we sit. We overcome them by action.", author: "Dr. Henry Link" },
        { text: "The mind is not a vessel to be filled, but a fire to be kindled.", author: "Plutarch" },
        { text: "You don't have to be great to start, but you have to start to be great.", author: "Zig Ziglar" },
        { text: "Start where you are. Use what you have. Do what you can.", author: "Arthur Ashe" },
        { text: "If you want to lift yourself up, lift up someone else.", author: "Booker T. Washington" },
        { text: "When you reach the end of your rope, tie a knot in it and hang on.", author: "Franklin D. Roosevelt" },
        { text: "Always do your best. What you plant now, you will harvest later.", author: "Og Mandino" },
        { text: "The best way to predict the future is to create it.", author: "Peter Drucker" },
        { text: "Your time is limited, don't waste it living someone else's life.", author: "Steve Jobs" },
        { text: "The only thing standing between you and your goal is the story you keep telling yourself.", author: "Michael Jordan" },
        { text: "Success usually comes to those who are too busy to be looking for it.", author: "Henry David Thoreau" },
        { text: "Don't be afraid to give up the good to go for the great.", author: "John D. Rockefeller" },
        { text: "I find that the harder I work, the more luck I seem to have.", author: "Thomas Jefferson" },
        { text: "Success is walking from failure to failure with no loss of enthusiasm.", author: "Winston Churchill" },
        { text: "The way to get started is to quit talking and begin doing.", author: "Walt Disney" },
        { text: "If you really look closely, most overnight successes took a long time.", author: "Steve Jobs" },
        { text: "The secret of success is to do the common thing uncommonly well.", author: "John D. Rockefeller Jr." },
        { text: "Try not to become a man of success. Rather become a man of value.", author: "Albert Einstein" },
        { text: "You are the average of the five people you spend the most time with.", author: "Jim Rohn" },
        { text: "The successful warrior is the average man, with laser-like focus.", author: "Bruce Lee" },
        { text: "Focus on being productive instead of busy.", author: "Tim Ferriss" },
        { text: "The key to success is to focus on goals, not obstacles.", author: "Unknown" },
        { text: "In today's rush, we all think too much, seek too much, want too much and forget about the joy of just being.", author: "Eckhart Tolle" },
        { text: "The successful man is the one who finds out what is the matter with his business before his competitors do.", author: "Harold Geneen" },
        { text: "There is no substitute for hard work.", author: "Thomas Edison" },
        { text: "The difference between ordinary and extraordinary is that little extra.", author: "Jimmy Johnson" },
        { text: "Success is getting what you want. Happiness is wanting what you get.", author: "Dale Carnegie" },
        { text: "The only way to achieve the impossible is to believe it is possible.", author: "Charles Kingsleigh" },
        { text: "In the middle of difficulty lies opportunity.", author: "Albert Einstein" },
        { text: "Start by doing what's necessary; then do what's possible; and suddenly you are doing the impossible.", author: "Francis of Assisi" },
        { text: "Believe you can and you're halfway there.", author: "Theodore Roosevelt" },
        { text: "The greatest glory in living lies not in never falling, but in rising every time we fall.", author: "Nelson Mandela" },
        { text: "Life is what happens when you're busy making other plans.", author: "John Lennon" },
        { text: "The way to get started is to quit talking and begin doing.", author: "Walt Disney" },
        { text: "Your time is limited, so don't waste it living someone else's life.", author: "Steve Jobs" },
        { text: "If you look at what you have in life, you'll always have more.", author: "Oprah Winfrey" },
        { text: "The best time to plant a tree was 20 years ago. The second best time is now.", author: "Chinese Proverb" },
        { text: "It's not the years in your life that count. It's the life in your years.", author: "Abraham Lincoln" },
        { text: "Change your thoughts and you change your world.", author: "Norman Vincent Peale" },
        { text: "Either write something worth reading or do something worth writing.", author: "Benjamin Franklin" },
        { text: "Nothing is impossible, the word itself says 'I'm possible'!", author: "Audrey Hepburn" },
        { text: "The only limit to our realization of tomorrow will be our doubts of today.", author: "Franklin D. Roosevelt" },
        { text: "It does not matter how slowly you go as long as you do not stop.", author: "Confucius" },
        { text: "You miss 100% of the shots you don't take.", author: "Wayne Gretzky" },
        { text: "Whether you think you can or you think you can't, you're right.", author: "Henry Ford" },
        { text: "The only person you are destined to become is the person you decide to be.", author: "Ralph Waldo Emerson" }
    ];

    const DATE_KEY = 'pomodoro-quote-date';
    const QUOTE_KEY = 'pomodoro-quote-index';

    function getTodayKey() {
        const today = new Date();
        return `${today.getFullYear()}-${today.getMonth()}-${today.getDate()}`;
    }

    function getDailyQuote() {
        const todayKey = getTodayKey();
        const savedDate = localStorage.getItem(DATE_KEY);

        let quoteIndex;
        if (savedDate !== todayKey) {
            quoteIndex = Math.floor(Math.random() * QUOTES.length);
            localStorage.setItem(DATE_KEY, todayKey);
            localStorage.setItem(QUOTE_KEY, quoteIndex.toString());
        } else {
            quoteIndex = parseInt(localStorage.getItem(QUOTE_KEY) || '0', 10);
        }

        return QUOTES[quoteIndex];
    }

    function show() {
        const container = document.getElementById('daily-quote');
        if (!container) return;

        const quote = getDailyQuote();
        container.innerHTML = `
            <div class="quote-text">"${quote.text}"</div>
            <div class="quote-author">— ${quote.author}</div>
        `;
        container.classList.add('visible');

        setTimeout(() => {
            container.classList.remove('visible');
        }, 5000);
    }

    function init() {
        const container = document.getElementById('daily-quote');
        if (!container) return;
        getDailyQuote();
    }

    return {
        init,
        show
    };
})();
