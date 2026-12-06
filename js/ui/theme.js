/* Theme (P1.2, README D13 and D14).
 *
 * Load this file in <head>, before the stylesheet is used for the first paint,
 * so a saved choice is applied without a flash:
 *   <script src="js/ui/theme.js"></script>
 *
 * - No saved choice: no data-theme attribute, and the CSS follows the device
 *   setting through prefers-color-scheme (D13).
 * - Saved choice: data-theme="light" or "dark" on <html> (D14).
 * - localStorage can be missing or throw (private windows, blocked storage),
 *   so every access is wrapped and the page still works without it.
 */
(function () {
  'use strict';

  var KEY = 'sim-theme';
  var root = document.documentElement;
  var media = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;

  function readSaved() {
    try {
      var v = window.localStorage.getItem(KEY);
      return v === 'light' || v === 'dark' ? v : null;
    } catch (e) {
      return null;
    }
  }

  function save(theme) {
    try {
      window.localStorage.setItem(KEY, theme);
    } catch (e) {
      /* Not saved: the choice still applies until the page is left. */
    }
  }

  function deviceTheme() {
    return media && media.matches ? 'dark' : 'light';
  }

  /* The theme on screen right now. */
  function current() {
    var attr = root.getAttribute('data-theme');
    return attr === 'light' || attr === 'dark' ? attr : deviceTheme();
  }

  var listeners = [];
  function notify() {
    var t = current();
    for (var i = 0; i < listeners.length; i++) listeners[i](t);
  }

  function set(theme) {
    root.setAttribute('data-theme', theme);
    save(theme);
    notify();
  }

  function toggle() {
    set(current() === 'dark' ? 'light' : 'dark');
  }

  /* Calls fn(theme) now and whenever the theme changes, including a device
     change while no choice is saved. */
  function onChange(fn) {
    listeners.push(fn);
    fn(current());
  }

  // Apply a saved choice before first paint.
  var saved = readSaved();
  if (saved) root.setAttribute('data-theme', saved);

  if (media) {
    var handler = function () { if (!root.hasAttribute('data-theme')) notify(); };
    if (media.addEventListener) media.addEventListener('change', handler);
    else if (media.addListener) media.addListener(handler);
  }

  var SUN =
    '<svg class="theme-toggle__icon" viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false">' +
    '<circle cx="12" cy="12" r="4.5" fill="none" stroke="currentColor" stroke-width="2"/>' +
    '<path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8" ' +
    'stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
  var MOON =
    '<svg class="theme-toggle__icon" viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false">' +
    '<path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z" fill="none" stroke="currentColor" ' +
    'stroke-width="2" stroke-linejoin="round"/></svg>';

  /* The sun/moon toggle for the header (D14). It shows the theme you would
     switch to: a moon in light mode, a sun in dark mode. */
  function button() {
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'theme-toggle';
    btn.addEventListener('click', toggle);
    onChange(function (t) {
      var next = t === 'dark' ? 'light' : 'dark';
      btn.innerHTML = t === 'dark' ? SUN : MOON;
      btn.setAttribute('aria-label', 'Switch to ' + next + ' theme');
      btn.title = 'Switch to ' + next + ' theme';
    });
    return btn;
  }

  var Sim = (window.Sim = window.Sim || {});
  Sim.theme = { current: current, set: set, toggle: toggle, onChange: onChange, button: button };
})();
