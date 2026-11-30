(function() {
  'use strict';

  const themeToggle = document.getElementById('settings-dark-toggle');
  const notificationsToggle = document.getElementById('settings-notifications-toggle');
  const NOTIFICATIONS_KEY = 'simsarpras.notifications.v1';

  function updateToggle(button, enabled, label) {
    button.textContent = enabled ? 'Aktif' : 'Nonaktif';
    button.setAttribute('aria-pressed', String(enabled));
    button.setAttribute('aria-label', `${label}: ${enabled ? 'aktif' : 'nonaktif'}`);
    button.classList.toggle('bg-primary', enabled);
    button.classList.toggle('text-on-primary', enabled);
  }

  function syncTheme() {
    updateToggle(themeToggle, Theme.isDark(), 'Mode gelap');
  }

  function syncNotifications() {
    let enabled = false;
    try {
      enabled = localStorage.getItem(NOTIFICATIONS_KEY) === 'true'
        && ('Notification' in window)
        && Notification.permission === 'granted';
    } catch (error) {
      console.error('Gagal membaca preferensi notifikasi:', error);
    }
    updateToggle(notificationsToggle, enabled, 'Notifikasi');
  }

  async function toggleNotifications() {
    if (!('Notification' in window)) {
      alert('Notifikasi tidak didukung oleh peramban ini.');
      return;
    }

    let enabled = Notification.permission === 'granted';
    if (!enabled && Notification.permission === 'default') {
      enabled = await Notification.requestPermission() === 'granted';
    }
    if (!enabled && Notification.permission === 'denied') {
      alert('Izin notifikasi diblokir. Ubah izin situs melalui pengaturan peramban.');
    }

    try {
      localStorage.setItem(NOTIFICATIONS_KEY, String(enabled));
    } catch (error) {
      console.error('Gagal menyimpan preferensi notifikasi:', error);
      alert('Preferensi notifikasi tidak dapat disimpan.');
    }
    syncNotifications();
  }

  function initialize() {
    if (typeof Theme === 'undefined') {
      console.error('Theme tidak ditemukan.');
      return;
    }

    syncTheme();
    syncNotifications();
    themeToggle.addEventListener('click', () => {
      Theme.toggle();
      syncTheme();
    });
    notificationsToggle.addEventListener('click', toggleNotifications);
    window.addEventListener('themechange', syncTheme);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initialize);
  } else {
    initialize();
  }
})();
