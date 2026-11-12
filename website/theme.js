/* Hell/Dunkel: folgt standardmäßig dem System, ein Klick auf den Schalter merkt die Wahl (nur lokal im Browser). */
(() => {
 const root = document.documentElement;
 const query = window.matchMedia ? window.matchMedia('(prefers-color-scheme: light)') : null;
 const read = () => { try { const v = localStorage.getItem('nivo-theme'); return v === 'light' || v === 'dark' ? v : null; } catch { return null; } };
 const system = () => (query && query.matches ? 'light' : 'dark');
 const meta = () => document.querySelector('meta[name="theme-color"]');
 function apply(theme) {
  root.dataset.theme = theme;
  root.style.colorScheme = theme;
  const tag = meta();
  if (tag) tag.setAttribute('content', theme === 'light' ? '#f5f6fa' : '#05060a');
  label();
 }
 // Beschriftung des Schalters (Deutsch; language.js übersetzt sie)
 function label() {
  const button = document.querySelector('.theme-toggle');
  if (!button) return;
  const light = root.dataset.theme === 'light';
  button.setAttribute('aria-label', light ? 'Dunkles Design aktivieren' : 'Helles Design aktivieren');
  button.setAttribute('aria-pressed', String(light));
  window.NivoSiteLanguage?.apply(button);
 }
 apply(read() || system());
 query?.addEventListener?.('change', () => { if (!read()) apply(system()); });
 document.addEventListener('DOMContentLoaded', () => {
  label();
  const button = document.querySelector('.theme-toggle');
  button?.addEventListener('click', () => {
   const next = root.dataset.theme === 'light' ? 'dark' : 'light';
   try { localStorage.setItem('nivo-theme', next); } catch {}
   const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
   if (document.startViewTransition && !reduce) document.startViewTransition(() => apply(next));
   else apply(next);
  });
 });
 document.addEventListener('nivo-language-change', label);
})();
