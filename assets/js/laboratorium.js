/**
 * SIMSARPRAS EDU - Laboratorium Management Module
 * Milestone 5 - Fasilitas Akademik
 */

(function(global) {
'use strict';

// RBAC Check: only admin can manage data
function canPerformAction() {
  return Auth && Auth.canManageData() === true;
}

// Guard function to block mahasiswa access
function requireAdmin() {
  if (!canPerformAction()) {
    alert('Akses ditolak: Anda tidak memiliki wewenang untuk melakukan tindakan ini.');
    return false;
  }
  return true;
}

var tableBody = document.getElementById('laboratorium-table-body');
  const btnTambah = document.getElementById('btn-tambah');
  const modalBackdrop = document.getElementById('laboratorium-modal-backdrop');
  const modalTitle = document.getElementById('laboratorium-modal-title');
  const modalClose = document.getElementById('laboratorium-modal-close');
  const form = document.getElementById('laboratorium-form');
  const formCancel = document.getElementById('laboratorium-form-cancel');
  const formSubmit = document.getElementById('laboratorium-form-submit');
  const kode = document.getElementById('laboratorium-kode');
  const gedung = document.getElementById('laboratorium-gedung');
  const nama = document.getElementById('laboratorium-nama');
  const jenis = document.getElementById('laboratorium-jenis');
  const capacity = document.getElementById('laboratorium-capacity');
  const kodeError = document.getElementById('laboratorium-kode-error');
  const gedungError = document.getElementById('laboratorium-gedung-error');
  const namaError = document.getElementById('laboratorium-nama-error');
  const jenisError = document.getElementById('laboratorium-jenis-error');
  const capacityError = document.getElementById('laboratorium-capacity-error');
  const deleteBackdrop = document.getElementById('laboratorium-delete-backdrop');
  const deletePanel = document.getElementById('laboratorium-delete-panel');
  const deleteCancel = document.getElementById('laboratorium-delete-cancel');
  const deleteConfirm = document.getElementById('laboratorium-delete-confirm');

  let deleteTargetId = null;
  let isEditing = false;
  let currentEditId = null;

  function loadGedungOptions() {
    const buildings = MasterStore.getBuildings();
    const defaultOption = gedung.querySelector('option[value=""]');
    if (defaultOption) {
      gedung.innerHTML = '<option value="">Pilih gedung</option>';
    }
    buildings.forEach(building => {
      const option = document.createElement('option');
      option.value = building.id;
      option.textContent = building.name || `Gedung ${building.id}`;
      gedung.appendChild(option);
    });
  }

  function initForm(record) {
    modalBackdrop.hidden = false;
    isEditing = !!record;
    currentEditId = record ? record.id : null;

    if (record) {
      modalTitle.textContent = 'Ubah Laboratorium';
      kode.value = record.code || record.id || '';
      gedung.value = record.buildingId || '';
      nama.value = record.name || '';
      jenis.value = record.type || (record.jenis || '').replace(/^lab-/, '') || 'komputer';
      capacity.value = record.capacity || '';
      formSubmit.textContent = 'Update';
      formSubmit.classList.remove('bg-primary');
      formSubmit.classList.add('bg-primary-container');
    } else {
      modalTitle.textContent = 'Tambah Laboratorium';
      kode.value = '';
      gedung.value = '';
      nama.value = '';
      jenis.value = 'komputer';
      capacity.value = '';
      formSubmit.textContent = 'Simpan';
      formSubmit.classList.add('bg-primary');
      formSubmit.classList.remove('bg-primary-container');
    }

    kodeError.textContent = '';
    gedungError.textContent = '';
    namaError.textContent = '';
    jenisError.textContent = '';
    capacityError.textContent = '';
    kode.classList.remove('field-input-error');
    nama.classList.remove('field-input-error');
    gedung.classList.remove('field-input-error');
  }

  function validateForm() {
    let valid = true;
    kodeError.textContent = '';
    gedungError.textContent = '';
    namaError.textContent = '';
    jenisError.textContent = '';
    capacityError.textContent = '';
    kode.classList.remove('field-input-error');
    nama.classList.remove('field-input-error');
    gedung.classList.remove('field-input-error');
    jenis.classList.remove('field-input-error');
    capacity.classList.remove('field-input-error');

    if (!kode.value.trim()) {
      kodeError.textContent = 'Kode wajib diisi';
      kode.classList.add('field-input-error');
      valid = false;
    } else if (!/^[A-Za-z0-9_-]+$/.test(kode.value.trim())) {
      kodeError.textContent = 'Kode hanya boleh berisi huruf, angka, dash, dan underscore';
      kode.classList.add('field-input-error');
      valid = false;
    }
    if (!gedung.value) {
      gedungError.textContent = 'Gedung wajib dipilih';
      gedung.classList.add('field-input-error');
      valid = false;
    }
    if (!nama.value.trim()) {
      namaError.textContent = 'Nama wajib diisi';
      nama.classList.add('field-input-error');
      valid = false;
    }
    if (!jenis.value) {
      jenisError.textContent = 'Jenis wajib dipilih';
      jenis.classList.add('field-input-error');
      valid = false;
    }
    if (capacity.value && (!Number.isInteger(Number(capacity.value)) || Number(capacity.value) < 1)) {
      capacityError.textContent = 'Kapasitas harus bilangan bulat lebih besar dari 0';
      capacity.classList.add('field-input-error');
      valid = false;
    }
    return valid;
  }

  function loadData() {
    const laboratoriums = MasterStore.getLaboratories();
    loadGedungOptions();
    renderRows(laboratoriums);
  }

  function renderRows(laboratoriums) {
    if (!tableBody) return;
    tableBody.innerHTML = '';

    if (!laboratoriums || laboratoriums.length === 0) {
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td colspan="7" class="py-12 text-center">
          <div class="flex flex-col items-center gap-3">
            <span class="material-symbols-outlined text-[48px] text-outline">science</span>
            <p class="font-label-lg text-label-lg text-on-surface-variant">Belum ada Laboratorium</p>
            <p class="font-body-sm text-body-sm text-on-surface-variant">Tambahkan Laboratorium pertama Anda.</p>
          </div>
        </td>
      `;
      tableBody.appendChild(tr);
      return;
    }

    laboratoriums.forEach(laboratorium => {
      const tr = document.createElement('tr');
      tr.className = 'hover:bg-surface-container-low/60 transition-colors border-b border-surface-container-low';
      tr.dataset.id = laboratorium.id;

      const building = MasterStore.getBuildingById(laboratorium.buildingId);
      const buildingName = building ? building.name : '-';
      const escapedId = String(laboratorium.id).replace(/[^A-Za-z0-9_-]/g, '');
      const escapeHtml = value => String(value ?? '').replace(/[&<>"']/g, char => ({
        '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
      })[char]);

      // RBAC: only admin can see edit/delete buttons
      let actionsHtml = '';
      if (Auth && Auth.canManageData() === true) {
        actionsHtml = `
          <div class="flex items-center justify-center gap-1">
              <button class="p-1.5 rounded hover:bg-surface-container text-on-surface-variant hover:text-primary transition-colors" type="button" aria-label="Detail" onclick="laboratorium.viewDetail('${escapedId}')">
                <span class="material-symbols-outlined">visibility</span>
              </button>
              <button class="p-1.5 rounded hover:bg-surface-container text-primary hover:text-primary-container transition-colors" type="button" aria-label="Edit" onclick="laboratorium.edit('${escapedId}')">
                <span class="material-symbols-outlined">edit</span>
              </button>
              <button class="p-1.5 rounded hover:bg-surface-container text-error hover:text-error-container transition-colors" type="button" aria-label="Hapus" onclick="laboratorium.confirmDelete('${escapedId}')">
                <span class="material-symbols-outlined">delete</span>
              </button>
          </div>
        `;
      } else {
        // Mahasiswa: show disabled read-only view
        actionsHtml = `
          <div class="flex items-center justify-center gap-1">
              <button class="p-1.5 rounded cursor-not-allowed bg-surface-container text-on-surface-variant opacity-40" type="button" aria-label="Detail (Admin only)" onclick="laboratorium.viewDetail('${escapedId}')" disabled>
                <span class="material-symbols-outlined">visibility</span>
              </button>
              <button class="p-1.5 rounded cursor-not-allowed bg-surface-container text-on-surface-variant opacity-40" type="button" aria-label="Edit (Admin only)" disabled>
                <span class="material-symbols-outlined">edit</span>
              </button>
              <button class="p-1.5 rounded cursor-not-allowed bg-surface-container text-on-surface-variant opacity-40" type="button" aria-label="Hapus (Admin only)" disabled>
                <span class="material-symbols-outlined">delete</span>
              </button>
          </div>
        `;
      }
      const trContent = `
        <td class="py-3 px-4 text-center"><input class="row-checkbox w-4 h-4 rounded text-primary focus:ring-0 cursor-pointer" type="checkbox"></td>
        <td class="py-3 px-3 font-code-sm text-code-sm font-semibold text-primary">${escapeHtml(laboratorium.code || laboratorium.id)}</td>
        <td class="py-3 px-3">
          <div class="flex items-center gap-3">
            <div class="w-9 h-9 rounded-lg bg-surface-container flex items-center justify-center text-primary"><span class="material-symbols-outlined">science</span></div>
            <div><div class="font-label-md text-label-md font-semibold text-on-surface">${escapeHtml(laboratorium.name || '-')}</div></div>
          </div>
        </td>
        <td class="py-3 px-3 text-on-surface-variant font-body-sm text-body-sm">${escapeHtml(buildingName)}</td>
        <td class="py-3 px-3">
          <span class="badge bg-surface-container text-primary">
            <span class="w-1.5 h-1.5 rounded-full bg-primary" aria-hidden="true"></span>
            ${laboratorium.type === 'komputer' || laboratorium.jenis === 'lab-komputer' ? 'Komputer' : laboratorium.type === 'jaringan' || laboratorium.jenis === 'lab-jaringan' ? 'Jaringan' : laboratorium.type === 'multimedia' || laboratorium.jenis === 'lab-multimedia' ? 'Multimedia' : laboratorium.type === 'fisika' ? 'Fisika' : laboratorium.type === 'biologi' ? 'Biologi' : laboratorium.type === 'kimia' ? 'Kimia' : 'Lainnya'}
          </span>
        </td>
        <td class="py-3 px-3 text-on-surface-variant font-body-sm text-body-sm">${laboratorium.capacity || '-'}</td>
        <td class="py-3 px-4 text-center">${actionsHtml}</td>
      `;
      tr.innerHTML = trContent;
      tableBody.appendChild(tr);
    });
  }

  function confirmDelete(id) {
    if (!requireAdmin()) {
      alert('Akses ditolak: Anda tidak memiliki wewenang untuk mengakses fitur ini.');
      return;
    }
    deleteTargetId = id;
    deleteBackdrop.hidden = false;
    deleteConfirm.focus();
  }

  function handleDeleteConfirm() {
    if (!deleteTargetId) return;
    deleteConfirm.disabled = true;

    if (typeof InventoryStore === 'undefined' || typeof InventoryStore.getAll !== 'function') {
      alert('Pemeriksaan referensi gagal. Harap coba lagi.');
      deleteConfirm.disabled = false;
      return;
    }

    let inventory;
    try {
      inventory = InventoryStore.getAll();
      if (!Array.isArray(inventory)) throw new Error('Struktur data tidak valid');
    } catch (e) {
      alert('Gagal membaca data inventaris. Penghapusan dibatalkan.');
      deleteConfirm.disabled = false;
      return;
    }

    const targetName = MasterStore.getLaboratoryById(deleteTargetId)?.name || '';
    const targetNameLower = targetName.trim().toLowerCase();

    let inventoryReferences = inventory.filter(item => {
      if (!item.ruangan) return false;
      const itemValue = item.ruangan.toString().trim();
      return itemValue === deleteTargetId || itemValue.toLowerCase() === targetNameLower;
    });

    if (inventoryReferences.length > 0) {
      alert('Gagal menghapus laboratorium: ada ' + inventoryReferences.length + ' data inventaris yang masih merujuk data ini.');
      deleteBackdrop.hidden = true;
      deleteTargetId = null;
      deleteConfirm.disabled = false;
      return;
    }

    const result = MasterStore.deleteLaboratory(deleteTargetId);

    if (result.success) {
      deleteBackdrop.hidden = true;
      deleteTargetId = null;
      loadData();
    } else {
      deleteBackdrop.hidden = true;
      deleteTargetId = null;
      deleteConfirm.disabled = false;
      alert('Gagal menghapus: ' + (result.errors ? result.errors.join('. ') : 'Unknown error'));
    }
  }

  function saveForm() {
    if (!requireAdmin()) return;

    if (!validateForm()) return;

    const data = {
      code: kode.value.trim(),
      buildingId: gedung.value,
      name: nama.value.trim(),
      type: jenis.value,
      capacity: capacity.value ? parseInt(capacity.value, 10) : null
    };

    let result;
    if (isEditing) {
      result = MasterStore.updateLaboratory(currentEditId, data);
    } else {
      data.id = kode.value.trim();
      result = MasterStore.addLaboratory(data);
    }

    if (result.success) {
      modalBackdrop.hidden = true;
      loadData();
    } else {
      alert('Gagal menyimpan: ' + (result.errors ? result.errors.join('. ') : 'Unknown error'));
    }
  }

  function edit(id) {
    const laboratorium = MasterStore.getLaboratoryById(id);
    if (laboratorium) {
      initForm(laboratorium);
    }
  }

  function viewDetail(id) {
    const laboratorium = MasterStore.getLaboratoryById(id);
    if (laboratorium) {
      const building = MasterStore.getBuildingById(laboratorium.buildingId);
      alert(`Laboratorium: ${laboratorium.name}\nKode: ${laboratorium.id}\nGedung: ${building ? building.name : '-'}\nTipe: ${laboratorium.type || '-'}\nKapasitas: ${laboratorium.capacity || '-'}`);
    }
  }

  function initEvents() {
    btnTambah.addEventListener('click', () => initForm(null));

    formSubmit.addEventListener('click', () => {});
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      saveForm();
    });

    const closeForm = () => {
      modalBackdrop.hidden = true;
      form.reset();
      isEditing = false;
      currentEditId = null;
    };
    formCancel.addEventListener('click', closeForm);
    modalClose.addEventListener('click', closeForm);
    modalBackdrop.addEventListener('click', event => {
      if (event.target === modalBackdrop) closeForm();
    });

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
      console.log('Laboratorium management module ready');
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
    global.laboratorium = { loadData, confirmDelete, handleDeleteConfirm, edit, viewDetail };
  }
})(typeof globalThis !== 'undefined' ? globalThis : this);
