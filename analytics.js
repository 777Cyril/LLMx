// Vercel Web Analytics. Skipped inside iframes so the /grid/ previews don't count as visits.
if (window.top === window.self) {
    window.va = window.va || function () { (window.vaq = window.vaq || []).push(arguments); };
    const script = document.createElement('script');
    script.defer = true;
    script.src = '/_vercel/insights/script.js';
    document.head.appendChild(script);
}
