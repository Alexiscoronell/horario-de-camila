// ==========================================
// 1. CONFIGURACIÓN Y MODELO DE DATOS
// ==========================================
const ICONS = {
  anatomia: 'ic-heart',
  biofisica: 'ic-atom',
  histo: 'ic-micro',
  sociales: 'ic-people'
};

const SCHEDULE = {
  "Lunes": [
    { subj: 'anatomia', code: 'Anatomía II (T)', time: '14:00 – 16:00', room: '—', prof: 'Esp. Francalancia', extra: null },
    { subj: 'anatomia', code: 'Anatomía II (P)', time: '17:00 – 20:00', room: 'Mayor del Anexo', prof: 'Esp. Francalancia', extra: 'Comisiones A' }
  ],
  "Martes": [
    { subj: 'biofisica', code: 'Biofísica (T)', time: '12:00 – 14:00', room: 'Mayor del Anexo', prof: 'Dr. Scholz', extra: null },
    { subj: 'biofisica', code: 'Biofísica (P)', time: '14:00 – 16:00', room: 'Mayor del Anexo', prof: 'Dr. Scholz', extra: null }
  ],
  "Miércoles": { alterna: true },
  "Jueves": [
    { subj: 'sociales', code: 'Ciencias Sociales y Medicina', time: '9:00 – 12:00', room: 'Mayor del Anexo', prof: 'Med. Corchuelo Blasco', extra: null },
    { subj: 'biofisica', code: 'Biofísica (T)', time: '12:00 – 14:00', room: 'Mayor del Anexo', prof: 'Dr. Scholz', extra: null }
  ],
  "Viernes": [
    { subj: 'histo', code: 'Histología y Embriología II (P)', time: '11:00 – 13:00', room: 'Laboratorio', prof: 'Bioq. Andrea Abalos', extra: 'Comisión I' },
    { subj: 'biofisica', code: 'Biofísica', time: '13:00 – 15:00', room: 'Mayor del Anexo', prof: 'Dr. Scholz', extra: null },
    { subj: 'sociales', code: 'Ciencias Sociales y Medicina', time: '15:00 – 17:00', room: 'Mayor del Anexo', prof: 'Med. Corchuelo Blasco', extra: null },
    { subj: 'anatomia', code: 'Anatomía II (P)', time: '17:00 – 20:00', room: 'Mayor del Anexo', prof: 'Esp. Francalancia', extra: 'Comisiones A, B y C' }
  ],
  "Sábado": []
};

const MIERCOLES_OPTS = [
  { key: 'histo', subj: 'histo', code: 'Histología II (P)', time: '10:00 – 12:00', room: 'Laboratorio', prof: 'Bioq. Andrea Abalos', extra: 'Comisión G', label: 'Semana de Histología' },
  { key: 'embrio', subj: 'histo', code: 'Embriología II', time: '12:00 – 14:00', room: 'Aula 200', prof: 'Bioq. Andrea Abalos', extra: 'Comisión 1', label: 'Semana de Embriología' }
];

const LOCAL_STORAGE_KEY = 'horario_medicina_parciales';
const MONTHS = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const DAYS_OF_WEEK = ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"];

let miercolesSelected = 'histo';

// ==========================================
// 2. HELPERS DE INTERFAZ Y TIEMPO
// ==========================================
function getTodayName() {
  return DAYS_OF_WEEK[new Date().getDay()];
}

function parseMinutes(timeStr) {
  const parts = timeStr.split(/[-–]/).map(s => s.trim());
  if (parts.length !== 2) return null;
  const [h1, m1] = parts[0].split(':').map(Number);
  const [h2, m2] = parts[1].split(':').map(Number);
  return {
    start: h1 * 60 + m1,
    end: h2 * 60 + m2,
    startStr: parts[0],
    endStr: parts[1]
  };
}

function buildSubjCard(it) {
  const div = document.createElement('details');
  div.className = `subj c-${it.subj}`;
  div.innerHTML = `
    <summary>
      <span class="icon-wrap">
        <svg><use href="#${ICONS[it.subj]}"/></svg>
      </span>
      <span class="subj-head">
        <div class="subj-name">${it.code}</div>
        <div class="subj-time">${it.time}</div>
      </span>
      <span class="subj-chev">▸</span>
    </summary>
    <div class="subj-detail">
      <div>📍 <b>Aula:</b> ${it.room}</div>
      <div>👩‍⚕️ <b>Docente:</b> ${it.prof}</div>
      ${it.extra ? `<span class="tag">${it.extra}</span>` : ''}
    </div>
  `;
  return div;
}

// ==========================================
// 3. RENDERIZADO DEL HORARIO
// ==========================================
function renderDays() {
  const dayContainer = document.getElementById('days');
  const todayName = getTodayName();
  dayContainer.innerHTML = '';

  Object.keys(SCHEDULE).forEach(day => {
    const raw = SCHEDULE[day];
    const det = document.createElement('details');
    det.className = 'day';

    const isToday = day === todayName;
    det.open = isToday; // Auto-despliega solo el día actual

    const items = raw && raw.alterna ? [MIERCOLES_OPTS.find(o => o.key === miercolesSelected)] : raw;
    const count = raw && raw.alterna ? 1 : items.length;

    det.innerHTML = `
      <summary>
        <span class="summary-left">
          <span class="chev">▸</span>
          <span>${day}</span>
          ${isToday ? '<span class="today-badge">HOY</span>' : ''}
        </span>
        <span class="count-badge">${count ? count + (count === 1 ? ' materia' : ' materias') : ''}</span>
      </summary>
      <div class="day-body"></div>
    `;

    const body = det.querySelector('.day-body');

    if (raw && raw.alterna) {
      const wt = document.createElement('div');
      wt.className = 'week-toggle';
      wt.innerHTML = MIERCOLES_OPTS.map(o =>
        `<button data-key="${o.key}" class="${miercolesSelected === o.key ? 'active' : ''}">${o.label}</button>`
      ).join('');

      wt.querySelectorAll('button').forEach(b => {
        b.addEventListener('click', (e) => {
          e.stopPropagation();
          miercolesSelected = b.dataset.key;
          renderDays();
          updateLiveStatus();
        });
      });
      body.appendChild(wt);
      body.appendChild(buildSubjCard(items[0]));
    } else if (!items || items.length === 0) {
      body.innerHTML = '<div class="empty-day">// sin cursada asignada</div>';
    } else {
      items.forEach(it => body.appendChild(buildSubjCard(it)));
    }

    dayContainer.appendChild(det);
  });
}

// ==========================================
// 4. WIDGET EN VIVO
// ==========================================
function updateLiveStatus() {
  const dot = document.getElementById('liveDot');
  const content = document.getElementById('liveContent');
  const now = new Date();
  const currentMin = now.getHours() * 60 + now.getMinutes();
  const todayName = getTodayName();

  dot.className = 'live-dot';

  const rawToday = SCHEDULE[todayName];
  if (!rawToday || (Array.isArray(rawToday) && rawToday.length === 0)) {
    content.innerHTML = `<b>Día libre</b> · No tenés cursadas programadas para hoy.`;
    return;
  }

  const todayClasses = rawToday.alterna
    ? [MIERCOLES_OPTS.find(o => o.key === miercolesSelected)]
    : rawToday;

  let activeClass = null;
  let nextClass = null;

  for (const c of todayClasses) {
    const parsed = parseMinutes(c.time);
    if (!parsed) continue;

    if (currentMin >= parsed.start && currentMin < parsed.end) {
      activeClass = { ...c, parsed };
      break;
    } else if (currentMin < parsed.start) {
      if (!nextClass || parsed.start < nextClass.parsed.start) {
        nextClass = { ...c, parsed };
      }
    }
  }

  if (activeClass) {
    dot.className = 'live-dot active';
    content.innerHTML = `
      <span class="live-tag" style="color:var(--status-live)">🔴 Cursando Ahora (hasta ${activeClass.parsed.endStr})</span><br>
      <b>${activeClass.code}</b> · Aula: <i>${activeClass.room}</i>
    `;
  } else if (nextClass) {
    dot.className = 'live-dot next';
    content.innerHTML = `
      <span class="live-tag" style="color:var(--status-next)">⏳ Próxima clase a las ${nextClass.parsed.startStr}</span><br>
      <b>${nextClass.code}</b> · Aula: <i>${nextClass.room}</i>
    `;
  } else {
    content.innerHTML = `<b>Cursadas finalizadas</b> · No tenés más materias por hoy.`;
  }
}

// ==========================================
// 5. GESTOR CRUD DE PARCIALES
// ==========================================
function getExams() {
  try {
    return JSON.parse(localStorage.getItem(LOCAL_STORAGE_KEY)) || [
      { id: 1, name: "1° Parcial Anatomía II", date: "2026-09-28" }
    ];
  } catch (e) { return []; }
}

function saveExams(exams) {
  localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(exams));
  renderExams();
}

function renderExams() {
  const examListEl = document.getElementById('examList');
  const exams = getExams();
  exams.sort((a, b) => new Date(a.date) - new Date(b.date));

  if (exams.length === 0) {
    examListEl.innerHTML = '<div class="empty-exams">// no hay parciales cargados</div>';
    return;
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  examListEl.innerHTML = exams.map(ex => {
    const [y, m, d] = ex.date.split('-').map(Number);
    const target = new Date(y, m - 1, d);
    target.setHours(0, 0, 0, 0);

    const diffDays = Math.round((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));

    let badgeHtml = '';
    if (diffDays === 0) badgeHtml = `<span class="exam-badge badge-today">¡Es hoy!</span>`;
    else if (diffDays === 1) badgeHtml = `<span class="exam-badge badge-soon">¡Mañana!</span>`;
    else if (diffDays > 1) badgeHtml = `<span class="exam-badge badge-soon">Faltan ${diffDays} días</span>`;
    else badgeHtml = `<span class="exam-badge badge-past">Rendido</span>`;

    const formattedDate = `${d} de ${MONTHS[m - 1]}`;

    return `
      <div class="exam-card">
        <div class="exam-info">
          <div class="exam-name">${ex.name}</div>
          <div class="exam-date">📅 ${formattedDate}</div>
        </div>
        ${badgeHtml}
        <div class="exam-btns">
          <button class="btn-icon" title="Editar" onclick="onEditExam(${ex.id})">✏️</button>
          <button class="btn-icon" title="Borrar" onclick="onDeleteExam(${ex.id})">🗑️</button>
        </div>
      </div>
    `;
  }).join('');
}

window.onDeleteExam = function(id) {
  if (confirm('¿Eliminar este parcial?')) {
    saveExams(getExams().filter(x => x.id != id));
  }
};

window.onEditExam = function(id) {
  const ex = getExams().find(x => x.id == id);
  if (!ex) return;
  document.getElementById('editExamId').value = ex.id;
  document.getElementById('examNameInput').value = ex.name;
  document.getElementById('examDateInput').value = ex.date;
  document.getElementById('formTitle').textContent = 'Editar Parcial';
  document.getElementById('examForm').classList.add('open');
};

// ==========================================
// 6. EVENTOS E INICIALIZACIÓN
// ==========================================
function setupEventListeners() {
  const examForm = document.getElementById('examForm');
  const btnToggleForm = document.getElementById('btnToggleExamForm');
  const btnCancel = document.getElementById('btnCancelExam');
  const btnLight = document.getElementById('btnLight');
  const btnDark = document.getElementById('btnDark');

  btnToggleForm.addEventListener('click', () => {
    document.getElementById('editExamId').value = '';
    document.getElementById('examNameInput').value = '';
    document.getElementById('examDateInput').value = '';
    document.getElementById('formTitle').textContent = 'Nuevo Parcial / Entrega';
    examForm.classList.toggle('open');
  });

  btnCancel.addEventListener('click', () => examForm.classList.remove('open'));

  examForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const id = document.getElementById('editExamId').value;
    const name = document.getElementById('examNameInput').value.trim();
    const date = document.getElementById('examDateInput').value;
    if (!name || !date) return;

    let exams = getExams();
    if (id) {
      exams = exams.map(x => x.id == id ? { ...x, name, date } : x);
    } else {
      exams.push({ id: Date.now(), name, date });
    }
    saveExams(exams);
    examForm.classList.remove('open');
  });

  function setTheme(mode) {
    document.documentElement.setAttribute('data-theme', mode);
    btnLight.classList.toggle('active', mode === 'light');
    btnDark.classList.toggle('active', mode === 'dark');
  }

  btnLight.addEventListener('click', () => setTheme('light'));
  btnDark.addEventListener('click', () => setTheme('dark'));
}

document.addEventListener('DOMContentLoaded', () => {
  renderDays();
  updateLiveStatus();
  renderExams();
  setupEventListeners();
  setInterval(updateLiveStatus, 30000);
});