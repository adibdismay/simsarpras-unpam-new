/**
 * SIMSARPRAS UNPAM - Laporan Module
 * Milestone 3 / Week 7 - Pemrograman Web 2
 *
 * Membaca InventoryStore dan merender laporan inventaris.
 */

(function() {
  'use strict';

  function byId(id) {
    return document.getElementById(id);
  }

  function formatNumber(n) {
    return Number(n).toLocaleString('id-ID');
  }

  let reportData = [];

  function renderError() {
    byId('report-table-wrap').classList.add('hidden');
    byId('report-empty').classList.add('hidden');
    byId('report-error').classList.remove('hidden');
  }

  function renderEmpty() {
    byId('report-table-wrap').classList.add('hidden');
    byId('report-error').classList.add('hidden');
    byId('report-empty').classList.remove('hidden');
  }

  function renderSummary(records, totalQty) {
    byId('report-records').textContent = formatNumber(records);
    byId('report-qty').textContent = formatNumber(totalQty);
    byId('report-date').textContent = new Date().toLocaleDateString('id-ID', {
      day: 'numeric', month: 'long', year: 'numeric'
    });
  }

  function renderRows(data) {
    const tbody = byId('report-tbody');
    tbody.textContent = '';

    data.forEach(function(item) {
      const tr = document.createElement('tr');
      tr.className = 'border-b border-surface-container-low';

      const cells = [
        { cls: 'py-3 px-4 font-code-sm text-code-sm font-semibold text-primary', value: item.kode || '' },
        { cls: 'py-3 px-3 font-medium', value: item.nama || '' },
        { cls: 'py-3 px-3 text-on-surface-variant font-body-sm text-body-sm', value: item.kategori || '' },
        { cls: 'py-3 px-3 text-on-surface-variant font-body-sm text-body-sm', value: item.lokasi || '' },
        { cls: 'py-3 px-3 text-on-surface-variant font-body-sm text-body-sm', value: item.kondisi || '' },
        { cls: 'py-3 px-3 text-center font-code-sm text-code-sm', value: formatNumber(Number(item.jumlah) || 0) }
      ];

      cells.forEach(function(cell) {
        const td = document.createElement('td');
        td.className = cell.cls;
        td.textContent = cell.value;
        tr.appendChild(td);
      });

      tbody.appendChild(tr);
    });
  }

  function populateFilter(selectId, values) {
    const select = byId(selectId);
    if (!select) return;
    const placeholder = select.options[0];
    select.replaceChildren(placeholder);
    values.forEach(function(value) {
      const option = document.createElement('option');
      option.value = value;
      option.textContent = value;
      select.appendChild(option);
    });
  }

  function populateFilters(data) {
    populateFilter('report-filter-category', Array.from(new Set(data.map(item => item.kategori).filter(Boolean))).sort((a, b) => a.localeCompare(b, 'id')));
    populateFilter('report-filter-building', Array.from(new Set(data.map(item => item.gedung).filter(Boolean))).sort((a, b) => a.localeCompare(b, 'id')));
    populateFilter('report-filter-condition', Array.from(new Set(data.map(item => item.kondisi).filter(Boolean))).sort((a, b) => a.localeCompare(b, 'id')));
    populateFilter('report-filter-status', Array.from(new Set(data.map(item => item.status).filter(Boolean))).sort((a, b) => a.localeCompare(b, 'id')));
  }

  function applyFilters(data) {
    const term = byId('report-search').value.trim().toLocaleLowerCase('id');
    const category = byId('report-filter-category').value;
    const building = byId('report-filter-building').value;
    const condition = byId('report-filter-condition').value;
    const status = byId('report-filter-status').value;

    const filtered = data.filter(function(item) {
      const searchable = [item.kode, item.nama, item.kategori, item.lokasi]
        .some(value => String(value || '').toLocaleLowerCase('id').includes(term));
      return searchable &&
        (!category || item.kategori === category) &&
        (!building || item.gedung === building) &&
        (!condition || item.kondisi === condition) &&
        (!status || item.status === status);
    });

    renderRows(filtered);
    const totalQty = filtered.reduce(function(sum, item) {
      return sum + (Number(item.jumlah) || 0);
    }, 0);
    renderSummary(filtered.length, totalQty);
    byId('report-filter-count').textContent = `Menampilkan ${formatNumber(filtered.length)} dari ${formatNumber(data.length)} record`;
    byId('report-no-results').classList.toggle('hidden', filtered.length > 0);
  }

  function loadReport() {
    if (typeof InventoryStore === 'undefined') {
      renderError();
      return;
    }

    let storageAccessible = true;
    try {
      // Deteksi kegagalan akses localStorage (mis. dinonaktifkan).
      window.localStorage.getItem(InventoryStore._storageKey);
    } catch (error) {
      storageAccessible = false;
    }

    let data;
    try {
      data = InventoryStore.getAll();
    } catch (error) {
      data = null;
    }

    if (!storageAccessible || !Array.isArray(data)) {
      renderError();
      return;
    }

    if (data.length === 0) {
      reportData = [];
      renderEmpty();
      renderSummary(0, 0);
      return;
    }

    reportData = data;
    byId('report-error').classList.add('hidden');
    byId('report-empty').classList.add('hidden');
    byId('report-table-wrap').classList.remove('hidden');
    populateFilters(data);
    applyFilters(data);
  }

  function init() {
    const filters = [
      byId('report-search'),
      byId('report-filter-category'),
      byId('report-filter-building'),
      byId('report-filter-condition'),
      byId('report-filter-status')
    ];
    const printBtn = byId('btn-print');
    if (printBtn) {
      printBtn.addEventListener('click', function() {
        window.print();
      });
    }

    filters.forEach(function(filter) {
      if (!filter) return;
      filter.addEventListener(filter.tagName === 'INPUT' ? 'input' : 'change', function() {
        applyFilters(reportData);
      });
    });
    const resetButton = byId('report-filter-reset');
    if (resetButton) {
      resetButton.addEventListener('click', function() {
        byId('report-search').value = '';
        byId('report-filter-category').value = '';
        byId('report-filter-building').value = '';
        byId('report-filter-condition').value = '';
        byId('report-filter-status').value = '';
        applyFilters(reportData);
      });
    }

    loadReport();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
