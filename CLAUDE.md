# LLMx: CLAUDE.md

Marketing site for LLMx (llmxai.co). Static HTML/CSS/JS with no build step, plus one Vercel serverless function. **Every push to `main` deploys to production.** The design that was live before this one is kept on the `archive/v2-design` branch.

## Layout

```
index.html, home.css   Home page: two columns that swap sides
scripts.js             Side swapping and time-based dark mode, shared by most pages
style.css              Shared styles: fonts, colors, two-column layout, animations
pulse.js               AI Pulse ticker (home page)
chat.js                Ask LLMx dialog (home page)
analytics.js           Vercel Web Analytics, loaded on every page
about/ onyx/ work/ knowledge/ arcade/ grid/
skills/                skills.js lists the skills; each skill is skills/<id>/SKILL.md
api/sidebar-chat.js    POST /api/sidebar-chat, the chat backend
api/corpus/            Text the chat answers from
```

## Behavior to preserve

- Dark mode runs 19:00 to 07:00 on the visitor's own clock, checked at page load. `/grid/` and `/work/onyx/` stay light.
- Every page uses `viewport-fit=cover` so the background fills the bottom of the screen in Chrome on iPhone. Anything pinned to a screen edge needs `env(safe-area-inset-*)`.
- `body.left` and `body.right` control which side the content is on. The ticker reverses direction to match.
- `/onyx/` and `/onyx/privacy/` have their own copies of `scripts.js` and `style.css`.

## Chat

Hybrid search (lexical plus optional Pinecone and OpenAI embeddings) picks passages from `api/corpus/`, and Claude answers from them. Pinecone supplies scores only; the text always comes from `api/corpus/`.

Environment variables: `ANTHROPIC_API_KEY`, and optionally `ANTHROPIC_MODEL`, `OPENAI_API_KEY`, `PINECONE_API_KEY`.

When page content changes, update the matching file in `api/corpus/`, then run `scripts/ingest-corpus.js` if Pinecone is in use.

## Tests

```bash
node tests/sidebar-chat-api.test.js
node tests/sidebar-chat-retrieval.test.js
```
