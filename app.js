'use strict';

(function () {
  const { getTodayName, escapeHtml, delegate } = App;

  const ICONS = { anatomia: 'ic-heart', biofisica: 'ic-atom', histo: 'ic-micro', sociales: 'ic-people' };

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
      { subj: 'sociales', code: 'Ciencias Sociales y Medicina(P)', time: '9:00 – 12:00', room: 'Mayor del Anexo', prof: 'Med. Corchuelo Blasco', extra: null },
      { subj: 'biofisica', code: 'Biofísica (T)', time: '12:00 – 14:00', room: 'Mayor del Anexo', prof: 'Dr. Scholz', extra: null }
    ],
    "Viernes": [
      { subj: 'histo', code: 'Histología y Embriología II (T)', time: '11:00 – 13:00', room: 'Laboratorio', prof: 'Bioq. Andrea Abalos', extra: 'Comisión I' },
      { subj: 'biofisica', code: 'Biofísica(P)', time: '13:00 – 15:00', room: 'Mayor del Anexo', prof: 'Dr. Scholz', extra: null },
      { subj: 'sociales', code: 'Ciencias Sociales y Medicina(T)', time: '15:00 – 17:00', room: 'Mayor del Anexo', prof: 'Med. Corchuelo Blasco', extra: null },
      { subj: 'anatomia', code: 'Anatomía II (P)', time: '17:00 – 20:00', room: 'Mayor del Anexo', prof: 'Esp. Francalancia', extra: 'Comisiones A, B y C' }
    ],
    "Sábado": []
  };

  const MIERCOLES_OPTS = [
    { key: 'histo', subj: 'histo', code: 'Histología II (P)', time: '10:00 – 12:00', room: 'Laboratorio', prof: 'Bioq. Andrea Abalos', extra: 'Comisión G', label: 'Semana Histología' },
    { key: 'embrio', subj: 'histo', code: 'Embriología II(P)', time: '12:00 – 14:00', room: 'Aula 200', prof: 'Bioq. Andrea Abalos', extra: 'Comisión 1', label: 'Semana Embriología' }
  ];

  let miercolesSelected = localStorage.getItem('miercoles_rotacion') || 'histo';

  function parseMinutes(timeStr) {
    const parts = timeStr.split(/[-–]/).map(s => s.trim());
    if (parts.length !== 2) return null;
    const [h1, m1] = parts[0].split(':').map(Number);
    const [h2, m2] = parts[1].split(':').map(Number);
    return { start: h1 * 60 + m1, end: h2 * 60 + m2, startStr: parts[0], endStr: parts[1] };
  }

  function buildSubjCard(it) {
    return `
      <details class="subj c-${it.subj}">
        <summary>
          <span class="icon-wrap"><svg><use href="#${ICONS[it.subj]}"/></svg></span>
          <span class="subj-head">
            <div class="subj-name">${escapeHtml(it.code)}</div>
            <div class="subj-time">${escapeHtml(it.time)}</div>
          </span>
          <span class="subj-chev">▸</span>
        </summary>
        <div class="subj-detail">
          <div>📍 <b>Aula:</b> ${escapeHtml(it.room)}</div>
          <div>👩‍⚕️ <b>Docente:</b> ${escapeHtml(it.prof)}</div>
          ${it.extra ? `<span class="tag">${escapeHtml(it.extra)}</span>` : ''}
        </div>
      </details>
    `;
  }

  function renderDays() {
    const dayContainer = document.getElementById('days');
    const todayName = getTodayName();
    let html = '';

    Object.keys(SCHEDULE).forEach(day => {
      const raw = SCHEDULE[day];
      const isToday = day === todayName;
      const items = raw && raw.alterna ? [MIERCOLES_OPTS.find(o => o.key === miercolesSelected)] : raw;
      const count = raw && raw.alterna ? 1 : items.length;

      let bodyHtml = '';
      if (raw && raw.alterna) {
        const toggleHtml = MIERCOLES_OPTS.map(o =>
          `<button data-action="toggle-wed" data-key="${o.key}" class="${miercolesSelected === o.key ? 'active' : ''}">${o.label}</button>`
        ).join('');
        bodyHtml = `<div class="week-toggle">${toggleHtml}</div>${buildSubjCard(items[0])}`;
      } else if (!items || items.length === 0) {
        bodyHtml = '<div class="empty-day">// sin cursada asignada</div>';
      } else {
        bodyHtml = items.map(buildSubjCard).join('');
      }

      html += `
        <details class="day" ${isToday ? 'open' : ''}>
          <summary>
            <span class="summary-left">
              <span class="chev">▸</span>
              <span>${day}</span>
              ${isToday ? '<span class="today-badge">HOY</span>' : ''}
            </span>
            <span class="count-badge">${count ? count + ' materia' + (count > 1 ? 's' : '') : ''}</span>
          </summary>
          <div class="day-body">${bodyHtml}</div>
        </details>
      `;
    });
    dayContainer.innerHTML = html;
  }

  function updateLiveStatus() {
    const dot = document.getElementById('liveDot');
    const content = document.getElementById('liveContent');
    const currentMin = new Date().getHours() * 60 + new Date().getMinutes();
    const rawToday = SCHEDULE[getTodayName()];
    
    dot.className = 'live-dot';

    if (!rawToday || (Array.isArray(rawToday) && rawToday.length === 0)) {
      content.innerHTML = `<b>Día libre</b> · No tenés cursadas para hoy.`;
      return;
    }

    const todayClasses = rawToday.alterna ? [MIERCOLES_OPTS.find(o => o.key === miercolesSelected)] : rawToday;
    let activeClass = null, nextClass = null;

    for (const c of todayClasses) {
      const parsed = parseMinutes(c.time);
      if (!parsed) continue;
      if (currentMin >= parsed.start && currentMin < parsed.end) activeClass = { ...c, parsed };
      else if (currentMin < parsed.start && (!nextClass || parsed.start < nextClass.parsed.start)) nextClass = { ...c, parsed };
    }

    if (activeClass) {
      dot.className = 'live-dot active';
      content.innerHTML = `<span class="live-tag">🔴 Cursando Ahora (hasta ${activeClass.parsed.endStr})</span><br><b>${escapeHtml(activeClass.code)}</b> · Aula: <i>${escapeHtml(activeClass.room)}</i>`;
    } else if (nextClass) {
      dot.className = 'live-dot next';
      content.innerHTML = `<span class="live-tag" style="color:var(--status-next)">⏳ Próxima clase: ${nextClass.parsed.startStr} hs</span><br><b>${escapeHtml(nextClass.code)}</b> · Aula: <i>${escapeHtml(nextClass.room)}</i>`;
    } else {
      content.innerHTML = `<b>Cursadas finalizadas</b> · No tenés más materias por hoy.`;
    }
  }

  function setupBackup() {
    const btnExport = document.getElementById('btnExportBackup');
    const btnImport = document.getElementById('btnImportBackup');
    const fileInput = document.getElementById('backupFileInput');

    if (btnExport) btnExport.addEventListener('click', () => {
      const data = {
        parciales: JSON.parse(localStorage.getItem('horario_medicina_parciales') || '[]'),
        recursos: JSON.parse(localStorage.getItem('recursos_digitales_medicina') || '[]'),
        rotacion: localStorage.getItem('miercoles_rotacion') || 'histo',
        tema: localStorage.getItem('app_theme') || 'light'
      };
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = `backup_medicina_${new Date().toISOString().slice(0, 10)}.json`;
      link.click();
    });

    if (btnImport) btnImport.addEventListener('click', () => fileInput.click());
    if (fileInput) fileInput.addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (ev) => {
        try {
          const d = JSON.parse(ev.target.result);
          if (d.parciales) localStorage.setItem('horario_medicina_parciales', JSON.stringify(d.parciales));
          if (d.recursos) localStorage.setItem('recursos_digitales_medicina', JSON.stringify(d.recursos));
          if (d.rotacion) localStorage.setItem('miercoles_rotacion', d.rotacion);
          if (d.tema) localStorage.setItem('app_theme', d.tema);
          alert('¡Datos restaurados con éxito!');
          location.reload();
        } catch (err) { alert('Error: archivo inválido.'); }
      };
      reader.readAsText(file);
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    App.initTheme();
    renderDays();
    updateLiveStatus();
    setupBackup();
    setInterval(updateLiveStatus, 30000);

    delegate(document.getElementById('days'), '[data-action="toggle-wed"]', (el) => {
      miercolesSelected = el.dataset.key;
      localStorage.setItem('miercoles_rotacion', miercolesSelected);
      renderDays();
      updateLiveStatus();
    });
  });
})();