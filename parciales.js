'use strict';

(function () {
  const { escapeHtml, delegate } = App;
  const store = App.createLocalStore('horario_medicina_parciales', []);
  const MONTHS = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];

  let currentTab = 'pendientes';

  function switchTab(tab) {
    currentTab = tab;
    document.getElementById('tabPendientes').classList.toggle('active', tab === 'pendientes');
    document.getElementById('tabAprobados').classList.toggle('active', tab === 'aprobados');
    document.getElementById('tabRecu').classList.toggle('active', tab === 'recus');

    const titles = { pendientes: 'Parciales Pendientes', aprobados: 'Historial Aprobados', recus: 'Historial Recus / Desaprobados' };
    document.getElementById('currentViewTitle').textContent = titles[tab];
    document.getElementById('btnToggleExamForm').style.display = (tab === 'pendientes') ? 'inline-block' : 'none';

    closeAllForms();
    render();
  }

  function onGradeStatusChange() {
    const status = document.getElementById('gradeStatusInput').value;
    const group = document.getElementById('recuAutoGroup');
    const dateInput = document.getElementById('autoRecuDateInput');
    const show = status === 'recu';
    group.style.display = show ? 'flex' : 'none';
    dateInput.required = show;
  }

  function updateCounters(exams) {
    let pend = 0, apr = 0, rec = 0;
    exams.forEach(x => {
      if (x.status === 'aprobado') apr++;
      else if (x.status === 'recu' || x.status === 'desaprobado') rec++;
      else pend++;
    });
    document.getElementById('countPendientes').textContent = pend;
    document.getElementById('countAprobados').textContent = apr;
    document.getElementById('countRecus').textContent = rec;
  }

  function render() {
    const container = document.getElementById('examList');
    const exams = store.getAll();
    updateCounters(exams);

    const filters = {
      pendientes: x => x.status === 'pendiente' || !x.status,
      aprobados: x => x.status === 'aprobado',
      recus: x => x.status === 'recu' || x.status === 'desaprobado'
    };
    
    const filtered = exams.filter(filters[currentTab]).sort((a, b) => new Date(a.date) - new Date(b.date));

    if (filtered.length === 0) {
      container.innerHTML = `<div class="empty-exams">// sin registros en esta sección</div>`;
      return;
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    container.innerHTML = filtered.map(ex => {
      const [y, m, d] = ex.date.split('-').map(Number);
      const target = new Date(y, m - 1, d);
      target.setHours(0, 0, 0, 0);
      const diffDays = Math.round((target.getTime() - today.getTime()) / 86400000);

      let badge = '', actionBtn = '';
      if (ex.status === 'aprobado') {
        badge = `<span class="exam-badge badge-aprobado">🟢 APROBADO (${escapeHtml(ex.grade)})</span>`;
        actionBtn = `<button class="btn-action-card" data-action="grade" data-id="${ex.id}">✏️ Cambiar Nota</button>`;
      } else if (ex.status === 'recu') {
        badge = `<span class="exam-badge badge-recu">🟡 A RECU (${escapeHtml(ex.grade)})</span>`;
        actionBtn = `<button class="btn-action-card" data-action="grade" data-id="${ex.id}">✏️ Modificar</button>`;
      } else if (ex.status === 'desaprobado') {
        badge = `<span class="exam-badge badge-desaprobado">🔴 DESAPROBADO (${escapeHtml(ex.grade)})</span>`;
        actionBtn = `<button class="btn-action-card" data-action="grade" data-id="${ex.id}">✏️ Modificar</button>`;
      } else {
        if (diffDays === 0) badge = `<span class="exam-badge badge-today">¡ES HOY!</span>`;
        else if (diffDays === 1) badge = `<span class="exam-badge badge-soon">¡MAÑANA!</span>`;
        else if (diffDays > 1) badge = `<span class="exam-badge badge-soon">Faltan ${diffDays}d</span>`;
        else badge = `<span class="exam-badge badge-past">Rendido</span>`;
        actionBtn = `<button class="btn-action-card btn-accent-action" data-action="grade" data-id="${ex.id}">📝 Cargar Resultado</button>`;
      }

      const recuTag = ex.isRecu ? `<span class="recu-tag">⚡ RECU</span>` : '';
      const dateStr = `${d} de ${MONTHS[m - 1]} (${ex.date})`;

      return `
        <div class="exam-card ${ex.isRecu ? 'is-recu-card' : ''}">
          <div class="exam-card-main">
            <div class="exam-info">
              <div class="exam-name-wrap">${recuTag} <span class="exam-name">${escapeHtml(ex.name)}</span></div>
              <div class="exam-date">📅 ${dateStr}</div>
            </div>
            <div>${badge}</div>
            <div class="exam-btns">
              <button class="btn-icon" data-action="edit" data-id="${ex.id}">✏️</button>
              <button class="btn-icon" data-action="delete" data-id="${ex.id}">🗑️</button>
            </div>
          </div>
          <div class="exam-card-actions">${actionBtn}</div>
        </div>
      `;
    }).join('');
  }

  function closeAllForms() {
    document.getElementById('examForm').classList.remove('open');
    document.getElementById('gradeForm').classList.remove('open');
  }

  function setupInteractions() {
    delegate(document.getElementById('examList'), '[data-action]', (el) => {
      const id = el.dataset.id, act = el.dataset.action;
      if (act === 'delete' && confirm('¿Eliminar parcial?')) { store.remove(id); render(); }
      else if (act === 'edit') {
        const ex = store.find(id);
        if (!ex) return;
        closeAllForms();
        document.getElementById('editExamId').value = ex.id;
        document.getElementById('examNameInput').value = ex.name;
        document.getElementById('examDateInput').value = ex.date;
        document.getElementById('formTitle').textContent = 'Editar Parcial';
        document.getElementById('examForm').classList.add('open');
      }
      else if (act === 'grade') {
        const ex = store.find(id);
        if (!ex) return;
        closeAllForms();
        document.getElementById('gradeExamId').value = ex.id;
        document.getElementById('gradeInput').value = ex.grade || '';
        document.getElementById('gradeStatusInput').value = ex.status && ex.status !== 'pendiente' ? ex.status : 'aprobado';
        document.getElementById('autoRecuDateInput').value = '';
        document.getElementById('gradeFormTitle').textContent = `📝 Calificar: ${ex.name}`;
        onGradeStatusChange();
        document.getElementById('gradeForm').classList.add('open');
      }
    });

    document.getElementById('btnToggleExamForm').addEventListener('click', () => {
      closeAllForms();
      document.getElementById('editExamId').value = '';
      document.getElementById('examNameInput').value = '';
      document.getElementById('examDateInput').value = '';
      document.getElementById('formTitle').textContent = 'Nuevo Parcial';
      document.getElementById('examForm').classList.add('open');
    });

    document.getElementById('btnCancelExam').addEventListener('click', closeAllForms);
    document.getElementById('btnCancelGrade').addEventListener('click', closeAllForms);
    document.getElementById('gradeStatusInput').addEventListener('change', onGradeStatusChange);

    document.getElementById('tabPendientes').addEventListener('click', () => switchTab('pendientes'));
    document.getElementById('tabAprobados').addEventListener('click', () => switchTab('aprobados'));
    document.getElementById('tabRecu').addEventListener('click', () => switchTab('recus'));

    document.getElementById('examForm').addEventListener('submit', e => {
      e.preventDefault();
      const id = document.getElementById('editExamId').value;
      const name = document.getElementById('examNameInput').value.trim();
      const date = document.getElementById('examDateInput').value;
      if (!name || !date) return;
      if (id) store.update(id, { name, date });
      else store.add({ name, date, status: 'pendiente', grade: '', isRecu: false });
      closeAllForms();
      render();
    });

    document.getElementById('gradeForm').addEventListener('submit', e => {
      e.preventDefault();
      const id = document.getElementById('gradeExamId').value;
      const grade = document.getElementById('gradeInput').value.trim();
      const status = document.getElementById('gradeStatusInput').value;
      const recuDate = document.getElementById('autoRecuDateInput').value;
      
      const parent = store.find(id);
      store.update(id, { grade, status });

      if (status === 'recu' && recuDate && parent) {
        const recuName = parent.name.startsWith('Recu:') ? parent.name : `Recu: ${parent.name}`;
        store.add({ name: recuName, date: recuDate, status: 'pendiente', grade: '', isRecu: true });
      }
      closeAllForms();
      render();
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    App.initTheme();
    setupInteractions();
    render();
  });
})();