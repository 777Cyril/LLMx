// AI Pulse: a headline ticker along the bottom of the home page.
// It runs right to left while the content sits on the left, and reverses when the sides swap.
(() => {
    const FEEDS = [
        'https://openai.com/blog/rss.xml',
        'https://techcrunch.com/category/artificial-intelligence/feed/',
        'https://export.arxiv.org/rss/cs.AI'
    ];
    const RSS_TO_JSON = 'https://api.rss2json.com/v1/api.json?rss_url=';
    const HEADLINES_PER_FEED = 5;
    const PIXELS_PER_SECOND = 40;

    // The /grid/ page shows this page in an iframe
    if (window.top !== window.self) return;

    const pulse = document.getElementById('pulse');
    const track = document.getElementById('pulse-track');

    function plainText(html) {
        return new DOMParser().parseFromString(html, 'text/html').body.textContent.replace(/\s+/g, ' ').trim();
    }

    async function loadFeed(feed) {
        const response = await fetch(RSS_TO_JSON + encodeURIComponent(feed));
        const data = await response.json();
        if (data.status !== 'ok') throw new Error(data.message || 'Feed unavailable');
        return data.items
            .map((item) => ({ title: plainText(item.title), url: item.link }))
            .filter((item) => item.title && /^https?:/.test(item.url))
            .slice(0, HEADLINES_PER_FEED);
    }

    function fillGroup(group, headlines) {
        const isCopy = group.hasAttribute('aria-hidden');
        group.replaceChildren(...headlines.map(({ title, url }) => {
            const link = document.createElement('a');
            link.href = url;
            link.target = '_blank';
            link.rel = 'noopener';
            link.textContent = title;
            if (isCopy) link.tabIndex = -1;
            return link;
        }));
    }

    function startScrolling() {
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

        const width = track.firstElementChild.offsetWidth;
        const duration = (width / PIXELS_PER_SECOND) * 1000;
        const scroll = track.animate(
            [{ transform: 'translateX(0)' }, { transform: `translateX(${-width}px)` }],
            { duration, iterations: Infinity }
        );
        // Start many loops in, so there is always room to run backwards
        scroll.currentTime = duration * 1000;

        const matchSide = () => {
            scroll.playbackRate = document.body.classList.contains('right') ? -1 : 1;
        };
        matchSide();
        new MutationObserver(matchSide).observe(document.body, { attributeFilter: ['class'] });

        track.addEventListener('mouseenter', () => scroll.pause());
        track.addEventListener('mouseleave', () => scroll.play());
        track.addEventListener('focusin', () => scroll.pause());
        track.addEventListener('focusout', () => scroll.play());
    }

    async function start() {
        const results = await Promise.allSettled(FEEDS.map(loadFeed));
        const feeds = results.filter((result) => result.status === 'fulfilled').map((result) => result.value);

        // Alternate between sources
        const headlines = [];
        for (let i = 0; i < HEADLINES_PER_FEED; i++) {
            feeds.forEach((feed) => { if (feed[i]) headlines.push(feed[i]); });
        }
        if (!headlines.length) return;

        track.querySelectorAll('.pulse-group').forEach((group) => fillGroup(group, headlines));
        pulse.hidden = false;
        document.body.classList.add('has-pulse');
        await document.fonts.ready;
        startScrolling();
    }

    start();
})();
