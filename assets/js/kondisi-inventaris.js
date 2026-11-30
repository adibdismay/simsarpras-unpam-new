/**
 * SIMSARPRAS EDU - Kondisi Inventaris Management Module
 * Milestone 5 - Fasilitas Akademik
 */

(function(global) {
  'use strict';

  // RBAC Check: only admin can manage data
  function canPerformAction() {
    return typeof Auth !== 'undefined' && Auth.canManageData() === true;
  }

  // Guard function to block mahasiswa access
  function requireAdmin() {
    if (!canPerformAction()) {
      alert('Akses ditolak: Anda tidak memiliki wewenang untuk melakukan tindakan ini.');
      return false;
    }
    return true;
  }

  const tableBody = document.getElementById('kondisi-inventaris-table-body');
  const btnTambah = document.getElementById('btn-tambah');
  const modalBackdrop = document.getElementById('kondisi-inventaris-modal-backdrop');
  const modalTitle = document.getElementById('kondisi-inventaris-modal-title');
  const form = document.getElementById('kondisi-inventaris-form');
  const formCancel = document.getElementById('kondisi-inventaris-form-cancel');
  const formSubmit = document.getElementById('kondisi-inventaris-form-submit');
  const modalClose = document.getElementById('kondisi-inventaris-modal-close');
  const inventaris = document.getElementById('kondisi-inventaris-inventaris');
  const kondisi = document.getElementById('kondisi-inventaris-kondisi');
  const deskripsi = document.getElementById('kondisi-inventaris-catatan');
  const action = document.getElementById('kondisi-inventaris-action');
  const tanggal = document.getElementById('kondisi-inventaris-tanggal');
  const inventorySelect = document.getElementById('kondisi-inventaris-inventaris');
  const inventarisError = document.getElementById('kondisi-inventaris-inventaris-error');
  const kondisiError = document.getElementById('kondisi-inventaris-kondisi-error');
  const deskripsiError = document.getElementById('kondisi-inventaris-catatan-error');
  const deleteBackdrop = document.getElementById('kondisi-inventaris-delete-backdrop');
  const deleteCancel = document.getElementById('kondisi-inventaris-delete-cancel');
  const deleteConfirm = document.getElementById('kondisi-inventaris-delete-confirm');

  let deleteTargetId = null;
  let isEditing = false;
  let currentEditId = null;

  function initForm(record) {
    if (!requireAdmin()) return;
    modalBackdrop.hidden = false;
    isEditing = !!record;
    currentEditId = record ? record.id : null;

    if (record) {
      modalTitle.textContent = 'Ubah Kondisi Inventaris';
      formSubmit.textContent = 'Update';
      formSubmit.classList.remove('bg-primary');
      formSubmit.classList.add('bg-primary-container');
      inventaris.value = record.inventarisId || '';
      kondisi.value = record.kondisi || 'baik';
      deskripsi.value = record.deskripsi || '';
      action.value = record.action || '';
      tanggal.value = record.tanggal || '';
    } else {
      modalTitle.textContent = 'Tambah Kondisi Inventaris';
      formSubmit.textContent = 'Simpan';
      formSubmit.classList.add('bg-primary');
      formSubmit.classList.remove('bg-primary-container');
      inventaris.value = '';
      kondisi.value = 'baik';
      deskripsi.value = '';
      action.value = '';
      tanggal.value = new Date().toISOString().slice(0, 10);
    }

    inventarisError.textContent = '';
    kondisiError.textContent = '';
    deskripsiError.textContent = '';
    inventaris.classList.remove('field-input-error');
    kondisi.classList.remove('field-input-error');
    deskripsi.classList.remove('field-input-error');
  }

  function loadInventarisOptions() {
    const inventory = InventoryStore.getAll();
    if (!Array.isArray(inventory) || inventory.length === 0) {
      inventorySelect.innerHTML = '<option value="">Tidak ada inventaris tersedia</option>';
      return;
    }
    inventorySelect.innerHTML = '<option value="">Pilih inventaris</option>';
    inventory.forEach(item => {
      const opt = document.createElement('option');
      opt.value = item.id;
      opt.textContent = `${item.nama || 'Inventaris'} (${item.kondisi || 'unknown'})`;
      inventorySelect.appendChild(opt);
    });
  }

  function validateForm() {
    let valid = true;
    inventarisError.textContent = '';
    kondisiError.textContent = '';
    deskripsiError.textContent = '';
    inventaris.classList.remove('field-input-error');
    kondisi.classList.remove('field-input-error');
    deskripsi.classList.remove('field-input-error');

    if (!inventaris.value) {
      inventarisError.textContent = 'Inventaris wajib dipilih';
      inventaris.classList.add('field-input-error');
      valid = false;
    }
    if (!kondisi.value) {
      kondisiError.textContent = 'Kondisi wajib dipilih';
      kondisi.classList.add('field-input-error');
      valid = false;
    }
    if (!deskripsi.value.trim()) {
      deskripsiError.textContent = 'Catatan wajib diisi';
      deskripsi.classList.add('field-input-error');
      valid = false;
    }
    return valid;
  }

  function loadData() {
    const kondisiInventaris = MasterStore.getKondisiInventaris();
    loadInventarisOptions();
    renderRows(kondisiInventaris);
  }

  function renderRows(kondisiInventaris) {
    if (!tableBody) return;
    tableBody.innerHTML = '';

    if (!kondisiInventaris || kondisiInventaris.length === 0) {
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td colspan="6" class="py-12 text-center">
          <div class="flex flex-col items-center gap-3">
            <span class="material-symbols-outlined text-[48px] text-outline">fact_check</span>
            <p class="font-label-lg text-label-lg text-on-surface-variant">Belum ada Kondisi Inventaris</p>
            <p class="font-body-sm text-body-sm text-on-surface-variant">Tambahkan kondisi inventaris pertama Anda.</p>
          </div>
        </td>
      `;
      tableBody.appendChild(tr);
      return;
    }

    kondisiInventaris.forEach(kondisi => {
      const tr = document.createElement('tr');
      tr.className = 'hover:bg-surface-container-low/60 transition-colors border-b border-surface-container-low';
      tr.dataset.id = kondisi.id;

      const inventarisName = MasterStore.getInventoryItemById(kondisi.inventarisId)?.nama || '-';
      const conditionLabels = {
        sempurna: 'Sempurna',
        baik: 'Baik',
        cukup: 'Cukup',
        buruk: 'Buruk',
        rusak: 'Rusak',
        hilang: 'Hilang'
      };
      const kondisiLabel = conditionLabels[String(kondisi.kondisi || '').toLowerCase()] || 'Tidak diketahui';

      const codeCell = document.createElement('td');
      codeCell.className = 'py-3 px-3 font-code-sm text-code-sm font-semibold text-primary';
      codeCell.textContent = kondisi.id || '-';
      tr.appendChild(codeCell);

      const descriptionCell = document.createElement('td');
      descriptionCell.className = 'py-3 px-3';
      const descriptionRow = document.createElement('div');
      descriptionRow.className = 'flex items-center gap-3';
      const iconContainer = document.createElement('div');
      iconContainer.className = 'w-9 h-9 rounded-lg bg-surface-container flex items-center justify-center text-primary';
      const icon = document.createElement('span');
      icon.className = 'material-symbols-outlined';
      icon.textContent = 'fact_check';
      iconContainer.appendChild(icon);
      const descriptionText = document.createElement('div');
      descriptionText.className = 'font-label-md text-label-md font-semibold text-on-surface';
      descriptionText.textContent = kondisi.deskripsi || '-';
      descriptionRow.append(iconContainer, descriptionText);
      descriptionCell.appendChild(descriptionRow);
      tr.appendChild(descriptionCell);

      const inventoryCell = document.createElement('td');
      inventoryCell.className = 'py-3 px-3 text-on-surface-variant font-body-sm text-body-sm';
      inventoryCell.textContent = inventarisName;
      tr.appendChild(inventoryCell);

      const conditionCell = document.createElement('td');
      conditionCell.className = 'py-3 px-3';
      const conditionBadge = document.createElement('span');
      conditionBadge.className = 'badge';
      conditionBadge.textContent = kondisiLabel;
      conditionCell.appendChild(conditionBadge);
      tr.appendChild(conditionCell);

      const actionCell = document.createElement('td');
      actionCell.className = 'py-3 px-3 text-on-surface-variant font-body-sm text-body-sm';
      actionCell.textContent = kondisi.action || '-';
      tr.appendChild(actionCell);

      const buttonsCell = document.createElement('td');
      buttonsCell.className = 'py-3 px-4 text-center';
      const buttons = document.createElement('div');
      buttons.className = 'flex items-center justify-center gap-1';
      [
        ['detail', 'Detail', 'visibility', 'text-on-surface-variant hover:text-primary'],
        ['edit', 'Edit', 'edit', 'text-primary hover:text-primary-container'],
        ['delete', 'Hapus', 'delete', 'text-error hover:text-error-container']
      ].forEach(([actionName, label, iconName, colorClass]) => {
        const button = document.createElement('button');
        button.className = `p-1.5 rounded hover:bg-surface-container ${colorClass} transition-colors`;
        button.type = 'button';
        button.setAttribute('aria-label', label);
        button.dataset.action = actionName;
        button.dataset.id = String(kondisi.id);
        const buttonIcon = document.createElement('span');
        buttonIcon.className = 'material-symbols-outlined';
        buttonIcon.textContent = iconName;
        button.appendChild(buttonIcon);
        buttons.appendChild(button);
      });
      buttonsCell.appendChild(buttons);
      tr.appendChild(buttonsCell);
      tableBody.appendChild(tr);
    });
  }

  function confirmDelete(id) {
    if (!requireAdmin()) return;
    deleteTargetId = id;
    deleteBackdrop.hidden = false;
    deleteConfirm.focus();
  }

  function handleDeleteConfirm() {
    if (!deleteTargetId || !requireAdmin()) return;
    deleteConfirm.disabled = true;

    const result = MasterStore.deleteKondisiInventaris(deleteTargetId);

    if (result.success) {
      deleteBackdrop.hidden = true;
      deleteTargetId = null;
      deleteConfirm.disabled = false;
      loadData();
    } else {
      deleteBackdrop.hidden = true;
      deleteTargetId = null;
      deleteConfirm.disabled = false;
      alert('Gagal menghapus: ' + (result.errors ? result.errors.join('. ') : 'Unknown error'));
    }
  }

  function saveForm() {
    if (!requireAdmin() || !validateForm()) return;

    const data = {
      id: isEditing ? currentEditId : generateConditionId(),
      inventarisId: inventaris.value,
      kondisi: kondisi.value,
      deskripsi: deskripsi.value.trim(),
      action: action.value.trim() || null,
      tanggal: tanggal.value || null
    };

    if (isEditing && currentEditId) {
      data.id = currentEditId;
      const result = MasterStore.updateKondisiInventaris(currentEditId, data);
      if (result.success) {
        modalBackdrop.hidden = true;
        loadData();
      } else {
        alert('Gagal menyimpan: ' + (result.errors ? result.errors.join('. ') : 'Unknown error'));
      }
    } else {
      const result = MasterStore.addKondisiInventaris(data);
      if (result.success) {
        modalBackdrop.hidden = true;
        loadData();
      } else {
        alert('Gagal menyimpan: ' + (result.errors ? result.errors.join('. ') : 'Unknown error'));
      }
    }
  }

  function generateConditionId() {
    let id;
    do {
      id = `kondisi-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    } while (MasterStore.getKondisiInventarisById(id));
    return id;
  }

  function edit(id) {
    const kondisi = MasterStore.getKondisiInventarisById(id);
    if (kondisi) {
      initForm(kondisi);
    }
  }

  function viewDetail(id) {
    const kondisi = MasterStore.getKondisiInventarisById(id);
    if (kondisi) {
      const inventarisName = MasterStore.getInventoryItemById(kondisi.inventarisId)?.nama || '-';
      alert(`Kondisi Inventaris: ${kondisi.deskripsi}\nInventaris: ${inventarisName}\nKondisi: ${kondisi.kondisi}\nAksi: ${kondisi.action || '-'}\nTanggal: ${kondisi.tanggal || '-'}`);
    }
  }

  function closeForm() {
    modalBackdrop.hidden = true;
    form.reset();
    isEditing = false;
    currentEditId = null;
  }

  function initEvents() {
    btnTambah.addEventListener('click', () => initForm(null));

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      saveForm();
    });

    tableBody.addEventListener('click', (event) => {
      const button = event.target.closest('button[data-action]');
      if (!button || !tableBody.contains(button)) return;
      const id = button.dataset.id;
      if (button.dataset.action === 'detail') viewDetail(id);
      else if (button.dataset.action === 'edit') edit(id);
      else if (button.dataset.action === 'delete') confirmDelete(id);
    });

    formCancel.addEventListener('click', closeForm);
    modalClose.addEventListener('click', closeForm);

    deleteCancel.addEventListener('click', () => {
      deleteBackdrop.hidden = true;
      deleteTargetId = null;
    });

    deleteConfirm.addEventListener('click', handleDeleteConfirm);
  }

  function initialize() {
    try {
      if (typeof MasterStore === 'undefined') {
        console.error('MasterStore tidak ditemukan.');
        return;
      }
      loadData();
      initEvents();
      console.log('Kondisi Inventaris module ready');
    } catch (error) {
      console.error('Error saat inisialisasi:', error);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initialize);
  } else {
    initialize();
  }

  if (typeof global !== 'undefined') {
    global.kondisiInventaris = { loadData, viewDetail, edit, confirmDelete, handleDeleteConfirm };
  }
})(typeof globalThis !== 'undefined' ? globalThis : this);
