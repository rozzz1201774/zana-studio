/* ============================================================
   🔐 LOGIN — Simple & Reliable
   ============================================================ */

(function () {
  'use strict';

  const TOKEN_KEY = 'cyber-admin-token';
  const USER_KEY = 'cyber-admin-user';

  // Cek kalau udah login sebelumnya
  const existingToken = localStorage.getItem(TOKEN_KEY);
  if (existingToken) {
    // Redirect cek dulu
    fetch('/api/me', {
      headers: { 'Authorization': 'Bearer ' + existingToken }
    })
    .then(r => {
      if (r.ok) {
        window.location.href = 'admin.html';
      } else {
        localStorage.removeItem(TOKEN_KEY);
        localStorage.removeItem(USER_KEY);
      }
    })
    .catch(() => {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(USER_KEY);
    });
  }

  const form = document.getElementById('loginForm');
  const inputUser = document.getElementById('username');
  const inputPass = document.getElementById('password');
  const togglePass = document.getElementById('togglePass');
  const btn = document.getElementById('btnLogin');
  const status = document.getElementById('authStatus');

  // Toggle password
  if (togglePass && inputPass) {
    togglePass.addEventListener('click', function () {
      if (inputPass.type === 'password') {
        inputPass.type = 'text';
        togglePass.innerHTML = '<i class="fa-solid fa-eye-slash"></i>';
      } else {
        inputPass.type = 'password';
        togglePass.innerHTML = '<i class="fa-solid fa-eye"></i>';
      }
    });
  }

  // Form submit
  if (form) {
    form.addEventListener('submit', async function (e) {
      e.preventDefault();

      const username = inputUser.value.trim();
      const password = inputPass.value;

      if (!username || !password) {
        status.className = 'auth-status error';
        status.textContent = '> Isi username & password';
        return;
      }

      const origHtml = btn.innerHTML;
      btn.disabled = true;
      btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> <span>CHECKING...</span>';
      status.className = 'auth-status';
      status.textContent = '> AUTHENTICATING...';
      status.style.color = '#00ffe0';

      try {
        const res = await fetch('/api/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ username, password })
        });

        const data = await res.json();

        if (res.ok && data.token) {
          status.className = 'auth-status success';
          status.textContent = '> ACCESS GRANTED ✓ Redirecting...';
          btn.innerHTML = '<i class="fa-solid fa-check"></i> <span>SUCCESS</span>';

          localStorage.setItem(TOKEN_KEY, data.token);
          localStorage.setItem(USER_KEY, data.username || username);

          setTimeout(function () {
            window.location.href = 'admin.html';
          }, 800);
        } else {
          throw new Error(data.error || 'Login gagal');
        }
      } catch (err) {
        status.className = 'auth-status error';
        status.textContent = '> ACCESS DENIED ✗ ' + (err.message || 'Coba lagi');
        btn.disabled = false;
        btn.innerHTML = origHtml;
      }
    });
  }

})();
