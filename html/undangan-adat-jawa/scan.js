/* ═══════════════════════════════════════════════════════════
   QR CHECK-IN SCANNER — Adat Jawa Kraton
   ═══════════════════════════════════════════════════════════ */
(function(){
  'use strict';

  const SLUG = 'undangan-adat-jawa';
  const DEVICE_ID = 'Panitia-' + Math.floor(Math.random()*1000);
  const REST_URL = 'https://undangan-web-acbb8-default-rtdb.asia-southeast1.firebasedatabase.app';
  let scannedCount = 0;
  let hadirCount = 0;
  let scanner = null;
  let isProcessing = false;

  // Update device ID di footer
  document.getElementById('statDevice').textContent = DEVICE_ID.split('-')[1];

  // ═══ FIREBASE ═══
  const db = window.db;

  // ═══ LOAD STATISTIK AWAL ═══
  async function loadStats(){
    try {
      const res = await fetch(REST_URL + '/checkin_logs_' + SLUG + '.json');
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const data = await res.json() || {};
      hadirCount = Object.keys(data).length;
      document.getElementById('statHadir').textContent = hadirCount;
    } catch(e){
      console.warn('[loadStats]', e.message);
    }
  }

  // Poll stats every 15s (ganti realtime listener yang gak works di HP tertentu)
  setInterval(loadStats, 15000);

  // ═══ EKSTRAK DATA DARI QR ═══
  function parseQR(text){
    try {
      const data = JSON.parse(text);
      if (data.n && data.t) return data;
    } catch(e) {}
    return null;
  }

  // ═══ PROCESS SCAN ═══
  async function processScan(qrText){
    if (isProcessing) return;
    isProcessing = true;

    scannedCount++;
    document.getElementById('statScanned').textContent = scannedCount;

    const data = parseQR(qrText);

    if (!data){
      showPopup('danger', 'QR TIDAK VALID', 'Format salah', 'Pastikan QR dari undangan ZANA');
      beep('error');
      setTimeout(() => { isProcessing = false; }, 1500);
      return;
    }

    // Cek di Firebase (udah pernah scan?) — pakai REST
    const tokenUrl = REST_URL + '/checkin_logs_' + SLUG + '/' + data.t + '.json';

    try {
      const checkRes = await fetch(tokenUrl);
      if (!checkRes.ok) throw new Error('HTTP ' + checkRes.status);
      const existing = await checkRes.json();

      if (existing){
        showPopup('warning', 'SUDAH CHECK-IN', data.n, 'Waktu: ' + formatTime(existing.timestamp));
        beep('warning');
        setTimeout(() => { isProcessing = false; }, 1500);
        return;
      }

      // Simpan check-in via REST
      const now = Date.now();
      const writeRes = await fetch(tokenUrl, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nama: data.n,
          token: data.t,
          timestamp: now,
          device: DEVICE_ID,
          slug: SLUG
        })
      });

      if (!writeRes.ok) throw new Error('HTTP ' + writeRes.status);

      showPopup('success', 'CHECK-IN BERHASIL', data.n, 'Selamat datang!');
      beep('success');

      // Update statistik lokal
      hadirCount++;
      document.getElementById('statHadir').textContent = hadirCount;

    } catch(e){
      console.error('[processScan]', e);
      showPopup('danger', 'GAGAL SIMPAN', data.n, 'Cek koneksi internet & coba lagi');
      beep('error');
    }

    setTimeout(() => { isProcessing = false; }, 1500);
  }

  // ═══ POPUP ═══
  window.showPopup = function(type, title, name, info){
    const popup = document.getElementById('scanPopup');
    const box = document.getElementById('scanPopupBox');
    const icon = document.getElementById('scanPopupIcon');
    const titleEl = document.getElementById('scanPopupTitle');
    const nameEl = document.getElementById('scanPopupName');
    const infoEl = document.getElementById('scanPopupInfo');

    box.className = 'scan-popup-box ' + type;

    // Icon
    if (type === 'success') icon.innerHTML = '<i class="fas fa-check"></i>';
    else if (type === 'danger') icon.innerHTML = '<i class="fas fa-times"></i>';
    else icon.innerHTML = '<i class="fas fa-exclamation-triangle"></i>';

    titleEl.textContent = title;
    nameEl.textContent = name;
    infoEl.textContent = info;

    popup.classList.add('show');

    // Vibrate
    if (navigator.vibrate){
      if (type === 'success') navigator.vibrate(100);
      else if (type === 'danger') navigator.vibrate([50,50,50]);
      else navigator.vibrate([30,50,30]);
    }
  };

  window.closePopup = function(){
    document.getElementById('scanPopup').classList.remove('show');
    isProcessing = false;
  };

  // ═══ BEEP (Web Audio) ═══
  let audioCtx = null;
  function beep(type){
    try {
      if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      if (audioCtx.state === 'suspended') audioCtx.resume();

      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();

      let freq = 880, duration = 0.15;
      if (type === 'success') freq = 1000;
      else if (type === 'danger') freq = 300;
      else if (type === 'warning') freq = 600;

      osc.frequency.value = freq;
      osc.type = 'sine';
      gain.gain.setValueAtTime(0.3, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + duration);

      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + duration);
    } catch(e){}
  }

  // ═══ UTIL ═══
  function formatTime(ts){
    const d = new Date(ts);
    return d.toLocaleTimeString('id-ID', { hour:'2-digit', minute:'2-digit' });
  }

  // ═══ GIMBA-STYLE: OPEN CAMERA (native Android, NO getUserMedia) ═══
  function openCamera(){
    if (!window.Html5Qrcode){
      alert('❌ Library QR belum ke-load. Refresh halaman.');
      return;
    }
    document.getElementById('qrCameraInput').click();
  }

  // ═══ OPEN GALLERY ═══
  function openGallery(){
    if (!window.Html5Qrcode){
      alert('❌ Library QR belum ke-load. Refresh halaman.');
      return;
    }
    document.getElementById('qrGalleryInput').click();
  }

  // ═══ OPEN MANUAL INPUT ═══
  function openManual(){
    const token = prompt('Masukkan token QR tamu:\nContoh: ZNA-A1B2C3D4');
    if (!token) return;
    const clean = token.trim().toUpperCase();
    if (clean.indexOf('ZNA-') !== 0){
      alert('❌ Format token salah.\n\nHarus mulai dengan ZNA-\nContoh: ZNA-A1B2C3D4');
      return;
    }
    const qrText = JSON.stringify({ n: 'Tamu ' + clean.slice(-4), t: clean });
    processScan(qrText);
  }

  // ═══ HANDLE FILE (foto dari kamera / galeri) ═══
  async function handleQrFile(file){
    if (!file) return;

    // Cek ukuran file (max 20MB)
    if (file.size > 20 * 1024 * 1024){
      alert('❌ Foto terlalu besar (> 20MB). Coba foto ulang dengan resolusi lebih kecil.');
      return;
    }

    showProcessing('Memproses QR...');

    try {
      // Buat temporary reader div
      let tempDiv = document.getElementById('qr-temp-reader');
      if (!tempDiv){
        tempDiv = document.createElement('div');
        tempDiv.id = 'qr-temp-reader';
        tempDiv.style.display = 'none';
        document.body.appendChild(tempDiv);
      }

      const qr = new Html5Qrcode('qr-temp-reader', { verbose: false });
      const text = await qr.scanFile(file, true);

      hideProcessing();

      // Cleanup
      try { await qr.clear(); } catch(e) {}

      processScan(text);

    } catch(err){
      hideProcessing();
      console.error('[scanFile] Error:', err);
      let msg = '❌ QR tidak terbaca dari foto.\n\nTips:\n';
      if (err && err.toString().indexOf('No MultiFormat Readers') > -1){
        msg += '• QR tidak terdeteksi di gambar\n• Pastikan QR jelas & fokus\n• Coba zoom lebih dekat\n• Atau pakai input Manual';
      } else if (err && err.toString().indexOf('timeout') > -1){
        msg += '• Proses timeout\n• Coba foto ulang dengan pencahayaan lebih baik';
      } else {
        msg += '• Pastikan QR jelas & fokus\n• QR tidak terpotong\n• Coba zoom / lebih dekat\n• Atau pakai input Manual';
      }
      alert(msg);
    }
  }

  // ═══ PROCESSING OVERLAY ═══
  function showProcessing(text){
    let el = document.getElementById('scanProcessing');
    if (!el){
      el = document.createElement('div');
      el.id = 'scanProcessing';
      el.className = 'scan-processing';
      el.innerHTML = '<div class="scan-processing-icon"><i class="fas fa-circle-notch"></i></div>' +
                     '<div class="scan-processing-text">' + (text || 'Memproses...') + '</div>';
      const cam = document.querySelector('.scan-camera');
      if (cam) cam.appendChild(el);
    } else {
      const txt = el.querySelector('.scan-processing-text');
      if (txt && text) txt.textContent = text;
    }
    el.classList.add('show');
  }
  function hideProcessing(){
    const el = document.getElementById('scanProcessing');
    if (el) el.classList.remove('show');
  }

  // ═══ INIT ═══
  function init(){
    // Hide loading
    setTimeout(function(){
      document.getElementById('scanLoading').classList.add('hide');
    }, 800);

    // Load stats
    loadStats();

    // Event listeners — 3 tombol
    const camBtn = document.getElementById('scanCameraBtn');
    const galBtn = document.getElementById('scanGalleryBtn');
    const manBtn = document.getElementById('scanManualBtn');

    if (camBtn) camBtn.addEventListener('click', openCamera);
    if (galBtn) galBtn.addEventListener('click', openGallery);
    if (manBtn) manBtn.addEventListener('click', openManual);

    // Input change listeners
    const camInput = document.getElementById('qrCameraInput');
    const galInput = document.getElementById('qrGalleryInput');

    if (camInput){
      camInput.addEventListener('change', function(e){
        if (e.target.files && e.target.files[0]){
          handleQrFile(e.target.files[0]);
        }
        e.target.value = '';
      });
    }
    if (galInput){
      galInput.addEventListener('change', function(e){
        if (e.target.files && e.target.files[0]){
          handleQrFile(e.target.files[0]);
        }
        e.target.value = '';
      });
    }

    console.log('%c📱 QR Scanner Ready (GIMBA-style) — ' + DEVICE_ID, 'background:#c9a961;color:#2a1810;padding:6px 12px;border-radius:4px;font-weight:bold;');
    console.log('%c📷 Metode: Kamera | 🖼️ Galeri | ⌨️ Manual', 'color:#c9a961;font-size:11px;');
  }

  if (document.readyState === 'loading'){
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();
