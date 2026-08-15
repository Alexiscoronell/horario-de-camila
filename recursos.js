const LOCAL_STORAGE_KEY = 'recursos_digitales_medicina';

// Datos por defecto (incluye el Plan de Estudio que pediste)
const DEFAULT_RECURSOS = [
  {
    id: 1,
    name: "Plan de Estudios UNPSJB",
    url: "https://plan-estudios-unpsjb.vercel.app/",
    desc: "Malla curricular oficial · Medicina"
  }
];

function getRecursos() {
  try {
    const data = localStorage.getItem(LOCAL_STORAGE_KEY);
    return data ? JSON.parse(data) : DEFAULT_RECURSOS;
  } catch (e) {
    return DEFAULT_RECURSOS;
  }
}

function saveRecursos(items) {
  localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(items));
  renderRecursos();
}

function cleanUrl(url) {
  let trimmed = url.trim();
  if (!/^https?:\/\//i.test(trimmed)) {
    trimmed = 'https://' + trimmed;
  }
  return trimmed;
}

function renderRecursos() {
  const container = document.getElementById('recursosList');
  const items = getRecursos();

  if (items.length === 0) {
    container.innerHTML = '<div class="empty-exams">// no tenés enlaces guardados</div>';
    return;
  }

  container.innerHTML = items.map(item => `
    <div class="recurso-card">
      <a href="${item.url}" target="_blank" rel="noopener noreferrer" class="recurso-btn-link">
        <div class="recurso-icon">🔗</div>
        <div class="recurso-info">
          <span class="recurso-name">${item.name}</span>
          <span class="recurso-desc">${item.desc || item.url}</span>
        </div>
        <span class="recurso-arrow">↗</span>
      </a>
      <div class="recurso-actions">
        <button class="btn-icon" title="Editar" onclick="onEditRecurso(${item.id})">✏️</button>
        <button class="btn-icon" title="Borrar" onclick="onDeleteRecurso(${item.id})">🗑️</button>
      </div>
    </div>
  `).join('');
}

window.onDeleteRecurso = function(id) {
  if (confirm('¿Eliminar este enlace?')) {
    saveRecursos(getRecursos().filter(x => x.id != id));
  }
};

window.onEditRecurso = function(id) {
  const item = getRecursos().find(x => x.id == id);
  if (!item) return;

  document.getElementById('editRecursoId').value = item.id;
  document.getElementById('recursoNameInput').value = item.name;
  document.getElementById('recursoUrlInput').value = item.url;
  document.getElementById('recursoDescInput').value = item.desc || '';
  document.getElementById('recursoFormTitle').textContent = 'Editar Enlace';
  document.getElementById('recursoForm').classList.add('open');
};

function setupEventListeners() {
  const form = document.getElementById('recursoForm');
  const btnToggle = document.getElementById('btnToggleRecursoForm');
  const btnCancel = document.getElementById('btnCancelRecurso');

  btnToggle.addEventListener('click', () => {
    document.getElementById('editRecursoId').value = '';
    document.getElementById('recursoNameInput').value = '';
    document.getElementById('recursoUrlInput').value = '';
    document.getElementById('recursoDescInput').value = '';
    document.getElementById('recursoFormTitle').textContent = 'Nuevo Enlace';
    form.classList.toggle('open');
  });

  btnCancel.addEventListener('click', () => form.classList.remove('open'));

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const id = document.getElementById('editRecursoId').value;
    const name = document.getElementById('recursoNameInput').value.trim();
    const rawUrl = document.getElementById('recursoUrlInput').value.trim();
    const desc = document.getElementById('recursoDescInput').value.trim();

    if (!name || !rawUrl) return;

    const url = cleanUrl(rawUrl);
    let items = getRecursos();

    if (id) {
      items = items.map(x => x.id == id ? { ...x, name, url, desc } : x);
    } else {
      items.push({ id: Date.now(), name, url, desc });
    }

    saveRecursos(items);
    form.classList.remove('open');
  });
}

function initTheme() {
  const saved = localStorage.getItem('app_theme') || 'light';
  document.documentElement.setAttribute('data-theme', saved);
  const btnLight = document.getElementById('btnLight');
  const btnDark = document.getElementById('btnDark');

  function setTheme(mode) {
    document.documentElement.setAttribute('data-theme', mode);
    localStorage.setItem('app_theme', mode);
    btnLight.classList.toggle('active', mode === 'light');
    btnDark.classList.toggle('active', mode === 'dark');
  }

  setTheme(saved);
  btnLight.addEventListener('click', () => setTheme('light'));
  btnDark.addEventListener('click', () => setTheme('dark'));
}

document.addEventListener('DOMContentLoaded', () => {
  initTheme();
  renderRecursos();
  setupEventListeners();
});