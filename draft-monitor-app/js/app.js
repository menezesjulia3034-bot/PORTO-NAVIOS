/*
Reescrita do app.js para Draft Monitor
Objetivos:
- Navegação robusta entre páginas
- Organização modular (IIFE)
- Exposição das funções necessárias ao HTML (onclick inline)
- Tratamento de erros e checagens de elementos
- Uso das APIs de Storage já presentes (PortsStorage, MeasurementsStorage, GalleryStorage)
- Notificações e manipulação de modais
*/

(function () {
  'use strict';

  /* -----------------------------
     Helpers & Utilities
  -----------------------------*/
  function $(selector, ctx = document) {
    return ctx.querySelector(selector);
  }
  function $all(selector, ctx = document) {
    return Array.from(ctx.querySelectorAll(selector));
  }

  function safeGet(id) {
    return document.getElementById(id);
  }

  function toNumber(value, fallback = 0) {
    const n = parseFloat(value);
    return Number.isFinite(n) ? n : fallback;
  }

  // Simple debounce
  function debounce(fn, wait = 200) {
    let t;
    return function (...args) {
      clearTimeout(t);
      t = setTimeout(() => fn.apply(this, args), wait);
    };
  }

  /* -----------------------------
     Notification
  -----------------------------*/
  function showNotification(message, type = 'info') {
    try {
      const notification = document.createElement('div');
      notification.className = `dm-notification dm-notification--${type}`;
      notification.textContent = message;
      Object.assign(notification.style, {
        position: 'fixed',
        top: '20px',
        right: '20px',
        padding: '0.75rem 1rem',
        backgroundColor: type === 'success' ? '#10B981' : '#2563EB',
        color: '#fff',
        borderRadius: '8px',
        zIndex: 9999,
        boxShadow: '0 8px 24px rgba(0,0,0,0.15)'
      });
      document.body.appendChild(notification);
      setTimeout(() => {
        notification.style.transition = 'opacity 0.25s ease, transform 0.25s ease';
        notification.style.opacity = '0';
        notification.style.transform = 'translateX(20px)';
        setTimeout(() => notification.remove(), 260);
      }, 2500);
    } catch (err) {
      console.error('Notification error:', err);
    }
  }

  /* -----------------------------
     DOM Refs (cached)
  -----------------------------*/
  const refs = {
    navMenu: null,
    menuToggle: null,
    navLinks: [],
    pages: [],
    draftForm: null,
    portForm: null,
    uploadForm: null
  };

  /* -----------------------------
     Navigation
  -----------------------------*/
  function navigateTo(pageId) {
    if (!pageId) return;
    try {
      const target = safeGet(pageId);
      if (!target) {
        console.error('navigateTo: página não encontrada ->', pageId);
        return;
      }

      refs.pages.forEach(p => p.classList.remove('active'));
      target.classList.add('active');

      refs.navLinks.forEach(l => l.classList.remove('active'));
      const activeLink = refs.navLinks.find(l => l.dataset.page === pageId);
      if (activeLink) activeLink.classList.add('active');

      // Page-specific loaders
      switch (pageId) {
        case 'home':
          loadDashboard();
          break;
        case 'ports':
          loadPorts();
          break;
        case 'reports':
          loadReports();
          break;
        case 'gallery':
          loadGallery();
          break;
        case 'register':
          // update selects
          loadPortsInSelects();
          break;
      }

      // Close mobile menu if open
      if (refs.navMenu) refs.navMenu.classList.remove('open');
      if (refs.menuToggle) refs.menuToggle.classList.remove('open');

      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      console.error('Erro ao navegar:', err);
    }
  }

  /* -----------------------------
     Dashboard
  -----------------------------*/
  function updateDashboardStats() {
    try {
      const measurements = typeof MeasurementsStorage !== 'undefined' ? MeasurementsStorage.getAll() : [];
      const ports = typeof PortsStorage !== 'undefined' ? PortsStorage.getAll() : [];
      const ships = new Set((measurements || []).map(m => m.shipName));

      const totalMeasurements = safeGet('totalMeasurements');
      const alertCount = safeGet('alertCount');
      const shipCount = safeGet('shipCount');
      const portCount = safeGet('portCount');

      if (totalMeasurements) totalMeasurements.textContent = (measurements || []).length || 0;
      if (alertCount) alertCount.textContent = (measurements || []).filter(m => m.status === 'warning').length;
      if (shipCount) shipCount.textContent = ships.size || 0;
      if (portCount) portCount.textContent = (ports || []).length || 0;
    } catch (err) {
      console.error('updateDashboardStats error:', err);
    }
  }

  function loadRecentMeasurements(limit = 5) {
    try {
      const container = safeGet('recentMeasurements');
      if (!container) return;
      const measurements = typeof MeasurementsStorage !== 'undefined' ? MeasurementsStorage.getRecent(limit) : [];

      if (!measurements || measurements.length === 0) {
        container.innerHTML = '<p class="empty-message">Nenhuma medição registrada ainda</p>';
        return;
      }

      container.innerHTML = measurements.map(m => `
        <div class="measurement-item">
          <div class="measurement-info">
            <h4>${m.shipName}</h4>
            <p>${m.port} • ${m.date} ${m.time}</p>
          </div>
          <div class="measurement-status status-${m.status}">${m.status === 'ok' ? '✓ OK' : '⚠ Aviso'}</div>
        </div>
      `).join('');
    } catch (err) {
      console.error('loadRecentMeasurements error:', err);
    }
  }

  function loadDashboard() {
    updateDashboardStats();
    loadRecentMeasurements();
  }

  /* -----------------------------
     Ports (selects & list)
  -----------------------------*/
  function loadPortsInSelects() {
    try {
      const ports = typeof PortsStorage !== 'undefined' ? PortsStorage.getAll() : [];
      const portSelect = safeGet('portSelect');
      const filterPort = safeGet('filterPort');

      if (portSelect) {
        portSelect.innerHTML = '<option value="">Selecione um porto</option>' +
          (ports.map(p => `<option value="${escapeHtml(p.name)}">${escapeHtml(p.name)}</option>`).join('') || '');
      }

      if (filterPort) {
        filterPort.innerHTML = '<option value="">Todos os portos</option>' +
          (ports.map(p => `<option value="${escapeHtml(p.name)}">${escapeHtml(p.name)}</option>`).join('') || '');
      }
    } catch (err) {
      console.error('loadPortsInSelects error:', err);
    }
  }

  function loadPorts() {
    try {
      const ports = typeof PortsStorage !== 'undefined' ? PortsStorage.getAll() : [];
      const portsGrid = safeGet('portsGrid');
      if (!portsGrid) return;

      if (!ports || ports.length === 0) {
        portsGrid.innerHTML = '<p class="empty-message">Nenhum porto cadastrado</p>';
        return;
      }

      portsGrid.innerHTML = ports.map(port => `
        <div class="port-card">
          <h3>${escapeHtml(port.name)}</h3>
          <p>${escapeHtml(port.location)}</p>
          <div class="port-info">
            <div class="port-info-item"><span class="port-info-label">Profundidade:</span><span class="port-info-value">${port.depth} m</span></div>
            <div class="port-info-item"><span class="port-info-label">Calado Máximo:</span><span class="port-info-value">${port.maxDraft} m</span></div>
            <div class="port-info-item"><span class="port-info-label">Maré Média:</span><span class="port-info-value">${port.averageTide} m</span></div>
            <div class="port-info-item"><span class="port-info-label">Coordenadas:</span><span class="port-info-value">${escapeHtml(port.coordinates)}</span></div>
          </div>
          <div class="port-actions">
            <button class="btn btn-secondary btn-small" data-action="edit-port" data-id="${port.id}">Editar</button>
            <button class="btn btn-danger btn-small" data-action="delete-port" data-id="${port.id}">Deletar</button>
          </div>
        </div>
      `).join('');
    } catch (err) {
      console.error('loadPorts error:', err);
    }
  }

  function openPortModal(portId = null) {
    const modal = safeGet('portModal');
    const form = safeGet('portForm');
    const title = safeGet('modalTitle');
    if (!modal || !form || !title) return;

    form.reset();
    delete form.dataset.portId;

    if (portId) {
      const port = PortsStorage.getById(portId);
      if (port) {
        title.textContent = 'Editar Porto';
        safeGet('portName').value = port.name;
        safeGet('portLocation').value = port.location;
        safeGet('portDepth').value = port.depth;
        safeGet('portMaxDraft').value = port.maxDraft;
        safeGet('portTide').value = port.averageTide;
        safeGet('portCoordinates').value = port.coordinates;
        form.dataset.portId = String(portId);
      }
    } else {
      title.textContent = 'Adicionar Porto';
    }

    modal.classList.add('active');
  }

  function closePortModal() {
    const modal = safeGet('portModal');
    if (modal) modal.classList.remove('active');
  }

  function handlePortFormSubmit(e) {
    e.preventDefault();
    try {
      const form = e.target;
      const data = new FormData(form);
      const portObj = {
        name: data.get('name'),
        location: data.get('location'),
        depth: toNumber(data.get('depth')),
        maxDraft: toNumber(data.get('maxDraft')),
        averageTide: toNumber(data.get('averageTide')),
        coordinates: data.get('coordinates')
      };

      const portId = form.dataset.portId;
      if (portId) {
        PortsStorage.update(parseInt(portId, 10), portObj);
        showNotification('Porto atualizado com sucesso!', 'success');
      } else {
        PortsStorage.add(portObj);
        showNotification('Porto adicionado com sucesso!', 'success');
      }

      closePortModal();
      loadPorts();
      loadPortsInSelects();
    } catch (err) {
      console.error('handlePortFormSubmit error:', err);
      showNotification('Erro ao salvar porto', 'error');
    }
  }

  /* -----------------------------
     Draft form (medições)
  -----------------------------*/
  function performComparison() {
    try {
      const portName = safeGet('portSelect') ? safeGet('portSelect').value : '';
      const draftFore = toNumber(safeGet('draftFore') ? safeGet('draftFore').value : 0);
      const draftMid = toNumber(safeGet('draftMid') ? safeGet('draftMid').value : 0);
      const draftAft = toNumber(safeGet('draftAft') ? safeGet('draftAft').value : 0);

      const comparisonResult = safeGet('comparisonResult');
      const comparisonContent = safeGet('comparisonContent');
      if (!comparisonResult || !comparisonContent) return;

      if (!portName || (draftFore === 0 && draftMid === 0 && draftAft === 0)) {
        comparisonResult.style.display = 'none';
        return;
      }

      const port = PortsStorage.getByName(portName);
      if (!port) {
        comparisonResult.style.display = 'none';
        return;
      }

      const maxDraft = Math.max(draftFore, draftMid, draftAft);
      const status = maxDraft <= port.maxDraft ? 'ok' : 'warning';

      comparisonContent.innerHTML = `\n        <div class="comparison-grid">\n          <div class="comparison-item"><h4>Calado Máximo</h4><p>${maxDraft.toFixed(2)} m</p></div>\n          <div class="comparison-item"><h4>Limite do Porto</h4><p>${port.maxDraft.toFixed(2)} m</p></div>\n          <div class="comparison-item"><h4>Diferença</h4><p>${(port.maxDraft - maxDraft).toFixed(2)} m</p></div>\n          <div class="comparison-item"><h4>Status</h4><p style=\"color: ${status === 'ok' ? '#10B981' : '#F59E0B'}\">${status === 'ok' ? '✓ PERMITIDO' : '⚠ EXCEDE LIMITE'}</p></div>\n        </div>\n      `;

      comparisonResult.style.display = 'block';
    } catch (err) {
      console.error('performComparison error:', err);
    }
  }

  function handleDraftFormSubmit(e) {
    e.preventDefault();
    try {
      const form = e.target;
      const data = new FormData(form);
      const port = PortsStorage.getByName(data.get('port'));
      const measurement = {
        shipName: data.get('shipName'),
        port: data.get('port'),
        draftFore: toNumber(data.get('draftFore')),
        draftMid: toNumber(data.get('draftMid')),
        draftAft: toNumber(data.get('draftAft')),
        date: data.get('date'),
        time: data.get('time'),
        observations: data.get('observations'),
        maxAllowed: port ? port.maxDraft : 0
      };

      const maxDraft = Math.max(measurement.draftFore, measurement.draftMid, measurement.draftAft);
      measurement.status = maxDraft <= measurement.maxAllowed ? 'ok' : 'warning';

      MeasurementsStorage.add(measurement);
      showNotification('Medição registrada com sucesso!', 'success');
      form.reset();
      safeGet('comparisonResult') && (safeGet('comparisonResult').style.display = 'none');
      loadDashboard();

      // Retorna ao home
      setTimeout(() => navigateTo('home'), 500);
    } catch (err) {
      console.error('handleDraftFormSubmit error:', err);
      showNotification('Erro ao registrar medição', 'error');
    }
  }

  /* -----------------------------
     Reports
  -----------------------------*/
  function loadReports() {
    try {
      const filters = {
        ship: safeGet('filterShip') ? safeGet('filterShip').value : '',
        port: safeGet('filterPort') ? safeGet('filterPort').value : '',
        status: safeGet('filterStatus') ? safeGet('filterStatus').value : ''
      };

      const measurements = typeof MeasurementsStorage !== 'undefined' ? MeasurementsStorage.getFiltered(filters) : [];
      const tbody = safeGet('reportsTableBody');
      if (!tbody) return;

      if (!measurements || measurements.length === 0) {
        tbody.innerHTML = '<tr><td colspan="9" class="empty-message">Nenhuma medição encontrada</td></tr>';
      } else {
        tbody.innerHTML = measurements.map(m => `
          <tr>
            <td>${m.date} ${m.time}</td>
            <td>${escapeHtml(m.shipName)}</td>
            <td>${escapeHtml(m.port)}</td>
            <td>${m.draftFore.toFixed(2)}</td>
            <td>${m.draftMid.toFixed(2)}</td>
            <td>${m.draftAft.toFixed(2)}</td>
            <td>${m.maxAllowed.toFixed(2)}</td>
            <td><span class="measurement-status status-${m.status}">${m.status === 'ok' ? '✓ OK' : '⚠ Aviso'}</span></td>
            <td><button class="btn btn-danger btn-small" data-action="delete-measurement" data-id="${m.id}">Deletar</button></td>
          </tr>
        `).join('');
      }

      updateReportsStats();
    } catch (err) {
      console.error('loadReports error:', err);
    }
  }

  function updateReportsStats() {
    try {
      const stats = typeof MeasurementsStorage !== 'undefined' ? MeasurementsStorage.getStatistics() : { total: 0, ok: 0, warning: 0, complianceRate: 0 };
      safeGet('reportsTotalMeasurements') && (safeGet('reportsTotalMeasurements').textContent = stats.total || 0);
      safeGet('reportsOkCount') && (safeGet('reportsOkCount').textContent = stats.ok || 0);
      safeGet('reportsWarningCount') && (safeGet('reportsWarningCount').textContent = stats.warning || 0);
      safeGet('reportsComplianceRate') && (safeGet('reportsComplianceRate').textContent = (stats.complianceRate || 0) + '%');
    } catch (err) {
      console.error('updateReportsStats error:', err);
    }
  }

  function deleteMeasurement(id) {
    if (!confirm('Tem certeza que deseja deletar esta medição?')) return;
    try {
      MeasurementsStorage.delete(id);
      showNotification('Medição deletada com sucesso!', 'success');
      loadReports();
      loadDashboard();
    } catch (err) {
      console.error('deleteMeasurement error:', err);
    }
  }

  /* -----------------------------
     Gallery
  -----------------------------*/
  function loadGallery() {
    try {
      const gallery = typeof GalleryStorage !== 'undefined' ? GalleryStorage.getAll() : [];
      const grid = safeGet('galleryGrid');
      if (!grid) return;

      if (!gallery || gallery.length === 0) {
        grid.innerHTML = '<p class="empty-message">Nenhuma mídia enviada ainda</p>';
        return;
      }

      grid.innerHTML = gallery.map(item => `
        <div class="gallery-item" data-id="${item.id}">
          <img src="${item.thumbnail || ''}" alt="${escapeHtml(item.title)}" class="gallery-item-image">
          <div class="gallery-item-info"><div class="gallery-item-title">${escapeHtml(item.title)}</div><div class="gallery-item-meta">${escapeHtml(item.ship)}</div></div>
        </div>
      `).join('');
    } catch (err) {
      console.error('loadGallery error:', err);
    }
  }

  function openUploadModal() {
    const modal = safeGet('uploadModal');
    if (modal) modal.classList.add('active');
  }
  function closeUploadModal() {
    const modal = safeGet('uploadModal');
    if (modal) modal.classList.remove('active');
  }

  function handleUploadFormSubmit(e) {
    e.preventDefault();
    try {
      const form = e.target;
      const data = new FormData(form);
      const file = data.get('file');
      if (!file) {
        showNotification('Selecione um arquivo', 'error');
        return;
      }

      const reader = new FileReader();
      reader.onload = () => {
        const mediaItem = {
          title: data.get('title'),
          ship: data.get('ship'),
          description: data.get('description'),
          type: file.type && file.type.startsWith('image/') ? 'image' : 'video',
          thumbnail: reader.result,
          fileSize: file.size
        };
        GalleryStorage.add(mediaItem);
        showNotification('Mídia enviada com sucesso!', 'success');
        form.reset();
        closeUploadModal();
        loadGallery();
      };
      reader.readAsDataURL(file);
    } catch (err) {
      console.error('handleUploadFormSubmit error:', err);
      showNotification('Erro ao enviar mídia', 'error');
    }
  }

  function viewMedia(id) {
    try {
      const item = GalleryStorage.getById(id);
      if (!item) return;
      const viewContent = safeGet('viewContent');
      if (!viewContent) return;
      if (item.type === 'image') {
        viewContent.innerHTML = `\n          <img src="${item.thumbnail}" style="width:100%;border-radius:0.5rem;">\n          <div style="margin-top:1rem;"><h3>${escapeHtml(item.title)}</h3><p><strong>Navio:</strong> ${escapeHtml(item.ship)}</p><p>${escapeHtml(item.description || 'Sem descrição')}</p></div>\n        `;
      } else {
        viewContent.innerHTML = `\n          <video controls style="width:100%;border-radius:0.5rem;"><source src="${item.thumbnail}" type="video/mp4">Seu navegador não suporta vídeo.</video>\n          <div style="margin-top:1rem;"><h3>${escapeHtml(item.title)}</h3><p><strong>Navio:</strong> ${escapeHtml(item.ship)}</p><p>${escapeHtml(item.description || 'Sem descrição')}</p></div>\n        `;
      }
      safeGet('viewModal') && safeGet('viewModal').classList.add('active');
    } catch (err) {
      console.error('viewMedia error:', err);
    }
  }

  function closeViewModal() {
    const m = safeGet('viewModal');
    if (m) m.classList.remove('active');
  }

  /* -----------------------------
     Storage event handlers, initializers & bindings
  -----------------------------*/
  function bindUI() {
    refs.navMenu = safeGet('navMenu');
    refs.menuToggle = safeGet('menuToggle');
    refs.navLinks = $all('[data-page]').map(n => n);
    refs.pages = $all('.page');

    // Menu toggle
    if (refs.menuToggle && refs.navMenu) {
      refs.menuToggle.addEventListener('click', () => {
        refs.navMenu.classList.toggle('open');
        refs.menuToggle.classList.toggle('open');
      });
    }

    // Nav links
    refs.navLinks.forEach(link => {
      link.addEventListener('click', ev => {
        ev.preventDefault();
        const page = link.dataset.page;
        navigateTo(page);
      });
    });

    // Forms
    refs.draftForm = safeGet('draftForm');
    if (refs.draftForm) {
      refs.draftForm.addEventListener('submit', handleDraftFormSubmit);
      ['draftFore', 'draftMid', 'draftAft', 'portSelect'].forEach(id => {
        const el = safeGet(id);
        if (el) {
          el.addEventListener('input', debounce(performComparison, 120));
          el.addEventListener('change', debounce(performComparison, 120));
        }
      });
    }

    refs.portForm = safeGet('portForm');
    if (refs.portForm) refs.portForm.addEventListener('submit', handlePortFormSubmit);

    refs.uploadForm = safeGet('uploadForm');
    if (refs.uploadForm) refs.uploadForm.addEventListener('submit', handleUploadFormSubmit);

    // Filters -> reports
    ['filterShip', 'filterPort', 'filterStatus'].forEach(id => {
      const el = safeGet(id);
      if (el) el.addEventListener('input', debounce(loadReports, 200));
    });

    // Delegation for dynamic buttons (edit/delete port, delete measurement)
    document.body.addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-action]');
      if (!btn) return;
      const action = btn.dataset.action;
      const id = btn.dataset.id ? parseInt(btn.dataset.id, 10) : null;

      switch (action) {
        case 'edit-port':
          openPortModal(id);
          break;
        case 'delete-port':
          if (confirm('Tem certeza que deseja deletar este porto?')) {
            PortsStorage.delete(id);
            showNotification('Porto deletado com sucesso!', 'success');
            loadPorts();
            loadPortsInSelects();
          }
          break;
        case 'delete-measurement':
          deleteMeasurement(id);
          break;
      }
    });

    // Click outside modals -> close
    window.addEventListener('click', (e) => {
      ['portModal', 'uploadModal', 'viewModal'].forEach(mid => {
        const modal = safeGet(mid);
        if (modal && e.target === modal) modal.classList.remove('active');
      });
    });
  }

  function initializeApp() {
    // register service worker if available
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker && navigator.serviceWorker.register('sw.js').catch(() => {
        // ignore errors silently
      });
    }

    // set date/time defaults
    const d = new Date();
    const today = d.toISOString().split('T')[0];
    const timeNow = d.toTimeString().slice(0,5);
    safeGet('measureDate') && (safeGet('measureDate').value = today);
    safeGet('measureTime') && (safeGet('measureTime').value = timeNow);

    // Load selects
    loadPortsInSelects();
  }

  /* -----------------------------
     Utilities: safe escaping
  -----------------------------*/
  function escapeHtml(str) {
    if (str === null || str === undefined) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  /* -----------------------------
     Public exposure (needed by inline handlers in HTML)
  -----------------------------*/
  function exposeGlobals() {
    window.navigateTo = navigateTo;
    window.openPortModal = openPortModal;
    window.closePortModal = closePortModal;
    window.openUploadModal = openUploadModal;
    window.closeUploadModal = closeUploadModal;
    window.viewMedia = viewMedia;
    window.closeViewModal = closeViewModal;
    window.deleteMeasurement = deleteMeasurement;
  }

  /* -----------------------------
     Boot
  -----------------------------*/
  document.addEventListener('DOMContentLoaded', () => {
    try {
      bindUI();
      initializeApp();
      // default page
      navigateTo('home');
      exposeGlobals();
      // initial loads
      loadDashboard();
    } catch (err) {
      console.error('App init error:', err);
    }
  });

})();
