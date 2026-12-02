/* Only neutral entry points select a browser locale; explicit language links stay put. */
(() => {
  let saved = '';
  try { saved = localStorage.getItem('s7-docs-language') || ''; } catch (_) {}
  const language = window.S7_LOCALES.choose({saved, preferred:navigator.languages || [navigator.language], available:window.S7_LOCALES.available});
  const page = document.body.dataset.entry;
  if (language && /^[a-z-]+\.html$/i.test(page)) window.location.replace(language + '/' + page + window.location.search + window.location.hash);
})();
