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

const DAYS_OF_WEEK = ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"];
let miercolesSelected = localStorage.getItem('miercoles_rotacion') || 'histo';

function getTodayName() {
  return DAYS_OF_WEEK[new Date().getDay()];
}

function parseMinutes(timeStr) {
  const parts = timeStr.split(/[-–]/).map(s => s.trim());
  if (parts.length !== 2) return null;
  const [h1, m1] = parts[0].split(':').map(Number);
  const [h2, m2] = parts[1].split(':').map(Number);
  return { start: h1 * 60 + m1, end: h2 * 60 + m2, startStr: parts[0], endStr: parts[1] };
}

function buildSubjCard(it) {
  const div = document.createElement('details');
  div.className = `subj c-${it.subj}`;
  div.innerHTML = `
    <summary>
      <span class="icon-wrap"><svg><use href="#${ICONS[it.subj]}"/></svg></span>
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

function renderDays() {
  const dayContainer = document.getElementById('days');
  const todayName = getTodayName();
  dayContainer.innerHTML = '';

  Object.keys(SCHEDULE).forEach(day => {
    const raw = SCHEDULE[day];
    const det = document.createElement('details');
    det.className = 'day';

    const isToday = day === todayName;
    det.open = isToday;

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
          localStorage.setItem('miercoles_rotacion', miercolesSelected);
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
// FUNCIONES DE BACKUP (EXPORTAR / IMPORTAR)
// ==========================================
function setupBackupHandlers() {
  const btnExport = document.getElementById('btnExportBackup');
  const btnImport = document.getElementById('btnImportBackup');
  const fileInput = document.getElementById('backupFileInput');

  if (btnExport) {
    btnExport.addEventListener('click', () => {
      const backupData = {
        parciales: JSON.parse(localStorage.getItem('horario_medicina_parciales') || '[]'),
        recursos: JSON.parse(localStorage.getItem('recursos_digitales_medicina') || '[]'),
        rotacion: localStorage.getItem('miercoles_rotacion') || 'histo',
        tema: localStorage.getItem('app_theme') || 'light',
        exportDate: new Date().toISOString()
      };

      const blob = new Blob([JSON.stringify(backupData, null, 2)], { type: 'application/json' });
      const link = document.createElement('a');
      const dateStr = new Date().toISOString().slice(0, 10);
      link.href = URL.createObjectURL(blob);
      link.download = `backup_medicina_${dateStr}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(link.href);
    });
  }

  if (btnImport && fileInput) {
    btnImport.addEventListener('click', () => fileInput.click());

    fileInput.addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (!file) return;

      const reader = new FileReader();
      reader.onload = (event) => {
        try {
          const data = JSON.parse(event.target.result);
          if (data.parciales) localStorage.setItem('horario_medicina_parciales', JSON.stringify(data.parciales));
          if (data.recursos) localStorage.setItem('recursos_digitales_medicina', JSON.stringify(data.recursos));
          if (data.rotacion) localStorage.setItem('miercoles_rotacion', data.rotacion);
          if (data.tema) localStorage.setItem('app_theme', data.tema);

          alert('✅ ¡Datos restaurados con éxito!');
          location.reload();
        } catch (err) {
          alert('❌ Error: el archivo seleccionado no es válido.');
        }
      };
      reader.readAsText(file);
    });
  }
}

// Persistencia de tema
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
  renderDays();
  updateLiveStatus();
  setupBackupHandlers();
  setInterval(updateLiveStatus, 30000);
});