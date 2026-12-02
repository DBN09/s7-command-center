/* Locale selection is entirely local. Explicit language pages do not redirect. */
((root) => {
  'use strict';
  function match(tag, available) {
    if (typeof tag !== 'string') return null;
    const normalized = tag.toLowerCase().replace(/_/g, '-');
    const exact = available.find(code => code.toLowerCase() === normalized);
    if (exact) return exact;
    return available.find(code => code.toLowerCase().split('-')[0] === normalized.split('-')[0]) || null;
  }
  function choose({ saved = '', preferred = [], available = [], fallback = 'en' } = {}) {
    const explicit = match(saved, available);
    if (explicit) return explicit;
    for (const language of preferred) { const found = match(language, available); if (found) return found; }
    return match(fallback, available) || available[0] || null;
  }
  root.S7_LOCALES = Object.freeze({ match, choose, publicationFallback: 'en', available: ['pt-BR', 'en', 'zh', 'es', 'ru', 'fr', 'pl', 'ja', 'de'], preview: true });
})(typeof window === 'object' ? window : globalThis);
