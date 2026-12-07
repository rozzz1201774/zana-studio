/* ============================================================
   🛡️ CYBER ADMIN v2.0 — Logic
   ============================================================ */

(function () {
  'use strict';

  const TOKEN_KEY = 'cyber-admin-token';
  const USER_KEY = 'cyber-admin-user';
  const API = window.location.origin + '/api';

  const $ = id => document.getElementById(id);

  /* ============ HELPERS ============ */
  function getToken() { return localStorage.getItem(TOKEN_KEY) || ''; }
  function getUser() { return localStorage.getItem(USER_KEY) || 'Admin'; }

  async function api(path, options) {
    options = options || {};
    const token = getToken();
    const headers = Object.assign(
      { 'Content-Type': 'application/json' },
      options.headers || {}
    );
    if (token && !options.noAuth) headers['Authorization'] = 'Bearer ' + token;

    const res = await fetch(API + path, Object.assign({}, options, { headers }));
    if (res.status === 401 && !options.noAuth) {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(USER_KEY);
      location.href = 'login.html';
      throw new Error('Unauthorized');
    }
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || 'Request gagal');
    return data;
  }

  function esc(s) {
    if (s == null) return '';
    return String(s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function rp(n) {
    if (!n) return '-';
    return 'Rp ' + Number(n).toLocaleString('id-ID');
  }

  function fdate(d) {
    if (!d) return '-';
    const dt = new Date(d);
    if (isNaN(dt)) return d;
    return dt.toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' });
  }

  function timeAgo(d) {
    if (!d) return '-';
    const diff = Math.floor((Date.now() - new Date(d).getTime()) / 1000);
    if (diff < 60) return 'baru aja';
    if (diff < 3600) return Math.floor(diff / 60) + 'm lalu';
    if (diff < 86400) return Math.floor(diff / 3600) + 'j lalu';
    if (diff < 604800) return Math.floor(diff / 86400) + 'h lalu';
    return fdate(d);
  }

  function statusBadge(s) {
    const cls = {
      pending: 'badge-pending',
      progress: 'badge-progress',
      done: 'badge-done',
      cancel: 'badge-cancel'
    }[s] || 'badge-pending';
    return '<span class="badge ' + cls + '">' + esc(s || 'pending') + '</span>';
  }

  /* ============ TOAST ============ */
  function toast(title, sub, type) {
    const stack = $('toastStack');
    if (!stack) return;
    const el = document.createElement('div');
    el.className = 'toast ' + (type || '');
    const icon = type === 'error' ? 'fa-circle-exclamation'
              : type === 'success' ? 'fa-circle-check'
              : 'fa-circle-info';
    el.innerHTML = '<i class="fa-solid ' + icon + '"></i><div><b>' +
      esc(title) + '</b>' + (sub ? '<small>' + esc(sub) + '</small>' : '') + '</div>';
    stack.appendChild(el);
    setTimeout(() => el.remove(), 3500);
  }

  window.toast = toast;

  /* ============ NAVIGATION ============ */
  const PAGE_TITLES = {
    home: 'Dashboard',
    projects: 'Projects',
    orders: 'Orders',
    messages: 'Messages',
    settings: 'Settings'
  };

  window.goPage = function (page) {
    document.querySelectorAll('.page').forEach(p => p.classList.toggle('active', p.dataset.page === page));
    document.querySelectorAll('.nav-item').forEach(n => n.classList.toggle('active', n.dataset.page === page));
    $('pageTitle').textContent = PAGE_TITLES[page] || 'Dashboard';
    location.hash = page;

    if (page === 'home') loadStats();
    if (page === 'projects') loadProjects();
    if (page === 'orders') loadOrders();
    if (page === 'messages') loadMessages();
    if (page === 'settings') loadSettings();

    if (window.innerWidth <= 768) closeSidebar();
  };

  function openSidebar() {
    $('sidebar').classList.add('open');
    $('overlay').classList.add('show');
  }
  function closeSidebar() {
    $('sidebar').classList.remove('open');
    $('overlay').classList.remove('show');
  }

  /* ============ STATS ============ */
  async function loadStats() {
    try {
      const s = await api('/stats');
      $('statProjects').textContent = s.projects || 0;
      $('statOrders').textContent = s.orders || 0;
      $('statPending').textContent = s.ordersPending || 0;
      $('statUnread').textContent = s.messagesUnread || 0;
    } catch (e) {
      toast('Gagal load stats', e.message, 'error');
    }
    loadRecentOrders();
  }

  async function loadRecentOrders() {
    const box = $('recentOrders');
    if (!box) return;
    try {
      const list = await api('/orders');
      const recent = list.slice(0, 5);
      if (!recent.length) {
        box.innerHTML = '<p style="color:var(--text-mute);text-align:center;padding:20px;">Belum ada order</p>';
        return;
      }
      box.innerHTML = recent.map(o =>
        '<div style="display:flex;justify-content:space-between;align-items:center;padding:10px 0;border-bottom:1px solid rgba(0,255,224,0.05);">' +
          '<div><b style="color:var(--text);">' + esc(o.client_name || '-') + '</b>' +
          '<div style="font-size:.75rem;color:var(--text-mute);font-family:Share Tech Mono,monospace;">' +
            esc(o.package || '-') + ' · ' + rp(o.price) + '</div></div>' +
          statusBadge(o.status) +
        '</div>'
      ).join('');
    } catch (e) {
      box.innerHTML = '<p style="color:var(--danger);text-align:center;padding:20px;">Error: ' + esc(e.message) + '</p>';
    }
  }

  /* ============ PROJECTS ============ */
  let projectCache = [];

  async function loadProjects() {
    const tb = $('projectsTable');
    if (!tb) return;
    tb.innerHTML = '<tr><td colspan="5" class="empty">Loading...</td></tr>';
    try {
      const list = await api('/projects');
      projectCache = list;
      if (!list.length) {
        tb.innerHTML = '<tr><td colspan="5" class="empty">Belum ada project</td></tr>';
        return;
      }
      tb.innerHTML = list.map((p, i) =>
        '<tr>' +
          '<td>' + (i + 1) + '</td>' +
          '<td><div class="table-title">' + esc(p.title) + '</div>' +
            '<div class="table-sub">' + esc((p.description || '').substring(0, 40)) + '</div></td>' +
          '<td><span class="badge badge-progress">' + esc(p.tag || '-') + '</span></td>' +
          '<td>' + esc((p.link || '').substring(0, 30)) + '</td>' +
          '<td><div class="row-actions">' +
            '<button class="row-btn" onclick="editProject(' + p.id + ')"><i class="fa-solid fa-pen"></i></button>' +
            '<button class="row-btn danger" onclick="deleteProject(' + p.id + ')"><i class="fa-solid fa-trash"></i></button>' +
          '</div></td>' +
        '</tr>'
      ).join('');
    } catch (e) {
      tb.innerHTML = '<tr><td colspan="5" class="empty" style="color:var(--danger);">Error: ' + esc(e.message) + '</td></tr>';
    }
  }

  window.editProject = function (id) {
    const p = projectCache.find(x => x.id === id);
    if (!p) return;
    $('projectId').value = p.id;
    $('projectTitle').value = p.title || '';
    $('projectTag').value = p.tag || 'WEB';
    $('projectDesc').value = p.description || '';
    $('projectTech').value = p.tech || '';
    $('projectLink').value = p.link || '';
    $('projectThumb').value = p.thumb_type || 'g1';
    $('modalProjectTitle').textContent = 'Edit Project';
    openModal('modalProject');
  };

  window.deleteProject = async function (id) {
    if (!confirm('Hapus project ini?')) return;
    try {
      await api('/projects/' + id, { method: 'DELETE' });
      toast('Project dihapus', '', 'success');
      loadProjects();
      loadStats();
    } catch (e) {
      toast('Gagal hapus', e.message, 'error');
    }
  };

  /* ============ ORDERS ============ */
  let orderCache = [];

  async function loadOrders() {
    const tb = $('ordersTable');
    if (!tb) return;
    tb.innerHTML = '<tr><td colspan="5" class="empty">Loading...</td></tr>';
    try {
      const list = await api('/orders');
      orderCache = list;
      if (!list.length) {
        tb.innerHTML = '<tr><td colspan="5" class="empty">Belum ada order</td></tr>';
        return;
      }
      tb.innerHTML = list.map(o =>
        '<tr>' +
          '<td><div class="table-title">' + esc(o.client_name || '-') + '</div>' +
            '<div class="table-sub">' + esc(o.client_wa || '') + '</div></td>' +
          '<td>' + esc(o.package || '-') + '</td>' +
          '<td>' + rp(o.price) + '</td>' +
          '<td>' + statusBadge(o.status) + '</td>' +
          '<td><div class="row-actions">' +
            '<button class="row-btn" onclick="editOrder(' + o.id + ')"><i class="fa-solid fa-pen"></i></button>' +
            '<button class="row-btn danger" onclick="deleteOrder(' + o.id + ')"><i class="fa-solid fa-trash"></i></button>' +
          '</div></td>' +
        '</tr>'
      ).join('');
    } catch (e) {
      tb.innerHTML = '<tr><td colspan="5" class="empty" style="color:var(--danger);">Error: ' + esc(e.message) + '</td></tr>';
    }
  }

  window.editOrder = function (id) {
    const o = orderCache.find(x => x.id === id);
    if (!o) return;
    $('orderId').value = o.id;
    $('orderName').value = o.client_name || '';
    $('orderWa').value = o.client_wa || '';
    $('orderPackage').value = o.package || 'Basic';
    $('orderPrice').value = o.price || '';
    $('orderDeadline').value = o.deadline || '';
    $('orderStatus').value = o.status || 'pending';
    $('orderNotes').value = o.notes || '';
    $('modalOrderTitle').textContent = 'Edit Order';
    openModal('modalOrder');
  };

  window.deleteOrder = async function (id) {
    if (!confirm('Hapus order ini?')) return;
    try {
      await api('/orders/' + id, { method: 'DELETE' });
      toast('Order dihapus', '', 'success');
      loadOrders();
      loadStats();
    } catch (e) {
      toast('Gagal hapus', e.message, 'error');
    }
  };

  /* ============ MESSAGES ============ */
  async function loadMessages() {
    const box = $('messagesList');
    if (!box) return;
    box.innerHTML = '<p style="color:var(--text-mute);text-align:center;padding:30px;">Loading...</p>';
    try {
      const list = await api('/messages');
      if (!list.length) {
        box.innerHTML = '<p style="color:var(--text-mute);text-align:center;padding:30px;">Belum ada pesan</p>';
        return;
      }
      box.innerHTML = list.map(m =>
        '<div class="msg ' + (m.is_read ? '' : 'unread') + '">' +
          '<div class="msg-head">' +
            '<b>' + esc(m.name || '-') + '</b>' +
            '<span>' + esc(m.email || '') + '</span>' +
            '<time>' + timeAgo(m.created_at) + '</time>' +
          '</div>' +
          (m.subject ? '<div class="msg-subject">' + esc(m.subject) + '</div>' : '') +
          '<div class="msg-body">' + esc(m.message || '') + '</div>' +
          '<div class="msg-actions">' +
            (!m.is_read ? '<button class="row-btn" onclick="markRead(' + m.id + ')" title="Tandai dibaca"><i class="fa-solid fa-envelope-open"></i></button>' : '') +
            (m.email ? '<a class="row-btn" href="mailto:' + encodeURIComponent(m.email) + '" title="Balas"><i class="fa-solid fa-reply"></i></a>' : '') +
            '<button class="row-btn danger" onclick="deleteMessage(' + m.id + ')" title="Hapus"><i class="fa-solid fa-trash"></i></button>' +
          '</div>' +
        '</div>'
      ).join('');
    } catch (e) {
      box.innerHTML = '<p style="color:var(--danger);text-align:center;padding:30px;">Error: ' + esc(e.message) + '</p>';
    }
  }

  window.markRead = async function (id) {
    try {
      await api('/messages/' + id + '/read', { method: 'PUT' });
      toast('Ditandai dibaca', '', 'success');
      loadMessages();
      loadStats();
    } catch (e) { toast('Gagal', e.message, 'error'); }
  };

  window.deleteMessage = async function (id) {
    if (!confirm('Hapus pesan ini?')) return;
    try {
      await api('/messages/' + id, { method: 'DELETE' });
      toast('Pesan dihapus', '', 'success');
      loadMessages();
      loadStats();
    } catch (e) { toast('Gagal', e.message, 'error'); }
  };

  /* ============ SETTINGS ============ */
  function loadSettings() {
    $('infoUser').textContent = getUser();
    api('/health', { noAuth: true }).then(() => {
      $('apiStatus').textContent = 'Online';
      $('apiStatus').style.color = 'var(--lime)';
    }).catch(() => {
      $('apiStatus').textContent = 'Offline';
      $('apiStatus').style.color = 'var(--danger)';
    });
  }

  /* ============ MODAL ============ */
  window.openModal = function (id) {
    const el = $(id);
    if (el) el.classList.add('show');
  };
  window.closeModal = function (id) {
    const el = $(id);
    if (el) el.classList.remove('show');
  };

  /* ============ FORMS ============ */
  function bindForms() {
    // Project form
    $('formProject').addEventListener('submit', async function (e) {
      e.preventDefault();
      const id = $('projectId').value;
      const payload = {
        title: $('projectTitle').value.trim(),
        tag: $('projectTag').value,
        description: $('projectDesc').value.trim(),
        tech: $('projectTech').value.trim(),
        link: $('projectLink').value.trim(),
        thumb_type: $('projectThumb').value
      };
      const btn = e.target.querySelector('button[type="submit"]');
      const orig = btn.innerHTML;
      btn.disabled = true;
      btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Menyimpan...';
      try {
        if (id) {
          await api('/projects/' + id, { method: 'PUT', body: JSON.stringify(payload) });
          toast('Project diupdate', '', 'success');
        } else {
          await api('/projects', { method: 'POST', body: JSON.stringify(payload) });
          toast('Project ditambahkan', '', 'success');
        }
        closeModal('modalProject');
        e.target.reset();
        $('projectId').value = '';
        loadProjects();
        loadStats();
      } catch (err) {
        toast('Gagal simpan', err.message, 'error');
      } finally {
        btn.disabled = false;
        btn.innerHTML = orig;
      }
    });

    // Order form
    $('formOrder').addEventListener('submit', async function (e) {
      e.preventDefault();
      const id = $('orderId').value;
      const payload = {
        client_name: $('orderName').value.trim(),
        client_wa: $('orderWa').value.trim(),
        package: $('orderPackage').value,
        price: parseInt($('orderPrice').value) || 0,
        deadline: $('orderDeadline').value,
        status: $('orderStatus').value,
        notes: $('orderNotes').value.trim()
      };
      const btn = e.target.querySelector('button[type="submit"]');
      const orig = btn.innerHTML;
      btn.disabled = true;
      btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Menyimpan...';
      try {
        if (id) {
          await api('/orders/' + id, { method: 'PUT', body: JSON.stringify(payload) });
          toast('Order diupdate', '', 'success');
        } else {
          await api('/orders', { method: 'POST', body: JSON.stringify(payload) });
          toast('Order ditambahkan', '', 'success');
        }
        closeModal('modalOrder');
        e.target.reset();
        $('orderId').value = '';
        loadOrders();
        loadStats();
      } catch (err) {
        toast('Gagal simpan', err.message, 'error');
      } finally {
        btn.disabled = false;
        btn.innerHTML = orig;
      }
    });

    // Password form
    $('formPassword').addEventListener('submit', async function (e) {
      e.preventDefault();
      const oldP = $('oldPass').value;
      const newP = $('newPass').value;
      const conf = $('confirmPass').value;
      if (newP !== conf) {
        toast('Konfirmasi tidak cocok', '', 'error');
        return;
      }
      if (newP.length < 6) {
        toast('Password minimal 6 karakter', '', 'error');
        return;
      }
      const btn = e.target.querySelector('button[type="submit"]');
      const orig = btn.innerHTML;
      btn.disabled = true;
      btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Menyimpan...';
      try {
        await api('/change-password', {
          method: 'POST',
          body: JSON.stringify({ oldPassword: oldP, newPassword: newP })
        });
        toast('Password diubah', 'Gunakan saat login berikutnya', 'success');
        e.target.reset();
      } catch (err) {
        toast('Gagal ganti password', err.message, 'error');
      } finally {
        btn.disabled = false;
        btn.innerHTML = orig;
      }
    });

    // Modal close via X
    document.querySelectorAll('.modal-x').forEach(btn => {
      btn.addEventListener('click', function () {
        const modal = btn.closest('.modal');
        if (modal) modal.classList.remove('show');
      });
    });

    // Modal close via backdrop
    document.querySelectorAll('.modal').forEach(m => {
      m.addEventListener('click', function (e) {
        if (e.target === m) m.classList.remove('show');
      });
    });

    // New buttons
    $('btnNewProject').addEventListener('click', function () {
      $('formProject').reset();
      $('projectId').value = '';
      $('modalProjectTitle').textContent = 'Tambah Project';
      openModal('modalProject');
    });
    $('btnNewOrder').addEventListener('click', function () {
      $('formOrder').reset();
      $('orderId').value = '';
      $('modalOrderTitle').textContent = 'Tambah Order';
      openModal('modalOrder');
    });
  }

  /* ============ CLOCK ============ */
  function startClock() {
    const el = $('clock');
    if (!el) return;
    setInterval(function () {
      const d = new Date();
      el.textContent =
        String(d.getHours()).padStart(2, '0') + ':' +
        String(d.getMinutes()).padStart(2, '0') + ':' +
        String(d.getSeconds()).padStart(2, '0');
    }, 1000);
  }

  /* ============ LOGOUT ============ */
  function doLogout() {
    if (!confirm('Logout sekarang?')) return;
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    location.href = 'login.html';
  }

  /* ============ BOOT ============ */
  async function boot() {
    const loading = $('loadingScreen');
    const gate = $('gate');
    const app = $('app');

    const token = getToken();

    // Kalau gak ada token → denied
    if (!token) {
      loading.style.display = 'none';
      gate.style.display = 'flex';
      return;
    }

    // Verifikasi token
    try {
      const me = await api('/me');
      loading.style.display = 'none';
      app.style.display = 'flex';

      $('userName').textContent = me.username || getUser();
      $('userAvatar').textContent = (me.username || getUser()).charAt(0).toUpperCase();

      // Bind UI
      startClock();
      bindForms();

      // Sidebar toggle
      $('menuBtn').addEventListener('click', openSidebar);
      $('overlay').addEventListener('click', closeSidebar);

      // Nav clicks
      document.querySelectorAll('.nav-item').forEach(function (item) {
        item.addEventListener('click', function (e) {
          e.preventDefault();
          const page = item.dataset.page;
          if (page) goPage(page);
        });
      });

      // Logout — sidebar button
      const btnLogout = $('btnLogout');
      if (btnLogout) btnLogout.addEventListener('click', doLogout);

      // Logout — topbar button
      const topbarLogout = $('topbarLogout');
      if (topbarLogout) topbarLogout.addEventListener('click', doLogout);

      // Initial page
      const hash = (location.hash || '#home').substring(1);
      const valid = ['home', 'projects', 'orders', 'messages', 'settings'];
      goPage(valid.includes(hash) ? hash : 'home');

    } catch (e) {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(USER_KEY);
      loading.style.display = 'none';
      gate.style.display = 'flex';
    }
  }

  // Start
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }

})();
