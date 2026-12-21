// Ask LLMx: the chat dialog on the home page. Replies come from /api/sidebar-chat.
(() => {
    const MAX_HISTORY = 10;

    const dialog = document.getElementById('chat');
    const log = document.getElementById('chat-log');
    const seeds = document.getElementById('chat-seeds');
    const form = document.getElementById('chat-form');
    const input = document.getElementById('chat-input');
    const send = form.querySelector('button');

    const messages = [];
    let pending = false;

    function addLine(text, className) {
        const line = document.createElement('div');
        const body = document.createElement('p');
        body.className = className;
        body.textContent = text;
        line.append(body);
        log.append(line);
        log.scrollTop = log.scrollHeight;
        return line;
    }

    function addLinks(line, sources) {
        if (!sources.length) return;
        const links = document.createElement('div');
        links.className = 'chat-links';
        sources.forEach(({ label, url }) => {
            const link = document.createElement('a');
            link.className = 'chat-label';
            link.href = url;
            link.textContent = label;
            if (url.startsWith('http')) {
                link.target = '_blank';
                link.rel = 'noopener';
            }
            links.append(link);
        });
        line.append(links);
    }

    // The API expects the conversation to start with the visitor
    function recentMessages() {
        const recent = messages.slice(-MAX_HISTORY);
        return recent.slice(recent.findIndex((message) => message.role === 'user'));
    }

    async function ask(text) {
        const question = text.trim();
        if (!question || pending) return;

        pending = true;
        send.disabled = true;
        seeds.hidden = true;
        input.value = '';
        messages.push({ role: 'user', content: question });
        addLine(question, 'from-visitor');
        const reply = addLine('Thinking', 'from-llmx');

        try {
            const response = await fetch('/api/sidebar-chat', {
                method: 'POST',
                headers: { 'content-type': 'application/json' },
                body: JSON.stringify({ messages: recentMessages() })
            });
            const data = await response.json().catch(() => ({}));
            if (!response.ok) throw new Error(`${response.status} ${data.detail || data.error || ''}`);
            messages.push({ role: 'assistant', content: data.reply });
            reply.firstElementChild.textContent = data.reply;
            addLinks(reply, data.sources);
        } catch (error) {
            console.error(error);
            messages.pop();
            reply.firstElementChild.textContent = 'Something went wrong. Try again in a moment, or email us.';
            // On Vercel previews, show the reason too
            if (location.hostname.endsWith('.vercel.app')) {
                reply.firstElementChild.textContent += ` (Preview only: ${error.message})`;
            }
            addLinks(reply, [{ label: 'Email', url: 'mailto:team@llmxai.co' }]);
        } finally {
            pending = false;
            send.disabled = false;
            log.scrollTop = log.scrollHeight;
        }
    }

    document.getElementById('chat-open').addEventListener('click', () => {
        dialog.showModal();
        input.focus();
    });
    document.getElementById('chat-close').addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', (event) => {
        if (event.target === dialog) dialog.close();
    });
    seeds.addEventListener('click', (event) => {
        if (event.target.matches('button')) ask(event.target.textContent);
    });
    form.addEventListener('submit', (event) => {
        event.preventDefault();
        ask(input.value);
    });
})();
