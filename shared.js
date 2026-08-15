'use strict';

const App = (function () {
  const THEME_KEY = 'app_theme';
  const DAYS_OF_WEEK = ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"];

  function getTodayName() {
    return DAYS_OF_WEEK[new Date().getDay()];
  }

  function escapeHtml(value) {
    if (value == null) return '';
    return String(value).replace(/[&<>"']/g, ch => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[ch]));
  }

  function createLocalStore(key, defaults = []) {
    function getAll() {
      try {
        const raw = localStorage.getItem(key);
        return raw ? JSON.parse(raw) : defaults;
      } catch (e) { return defaults; }
    }
    function saveAll(items) {
      try { localStorage.setItem(key, JSON.stringify(items)); } catch (e) {}
      return items;
    }
    function add(item) {
      const items = getAll();
      items.push({ id: Date.now(), ...item });
      return saveAll(items);
    }
    function update(id, patch) {
      const items = getAll().map(x => (x.id == id ? { ...x, ...patch } : x));
      return saveAll(items);
    }
    function remove(id) {
      return saveAll(getAll().filter(x => x.id != id));
    }
    function find(id) {
      return getAll().find(x => x.id == id);
    }
    return { getAll, saveAll, add, update, remove, find };
  }

  function initTheme() {
    const saved = localStorage.getItem(THEME_KEY) || 'light';
    const btnDark = document.getElementById('btnDark');
    const btnLight = document.getElementById('btnLight');

    function apply(mode) {
      document.documentElement.setAttribute('data-theme', mode);
      localStorage.setItem(THEME_KEY, mode);
      if (btnDark) btnDark.classList.toggle('active', mode === 'dark');
      if (btnLight) btnLight.classList.toggle('active', mode === 'light');
    }

    apply(saved);
    if (btnDark) btnDark.addEventListener('click', () => apply('dark'));
    if (btnLight) btnLight.addEventListener('click', () => apply('light'));
  }

  function delegate(container, selector, handler) {
    if (!container) return;
    container.addEventListener('click', (e) => {
      const el = e.target.closest(selector);
      if (el && container.contains(el)) handler(el, e);
    });
  }

  return { DAYS_OF_WEEK, getTodayName, escapeHtml, createLocalStore, initTheme, delegate };
})();