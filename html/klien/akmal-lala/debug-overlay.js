(function () {
  'use strict';
  // Cek kalau di mode debug (?debug=1)
  var isDebug = window.location.search.indexOf('debug=1') !== -1;
  if (!isDebug) return;

  setTimeout(function () {
    var D = window.WEDDING_DATA || {};
    
    var panel = document.createElement('div');
    panel.id = 'zana-debug-panel';
    panel.style.cssText = 'position:fixed;top:0;left:0;right:0;bottom:0;background:rgba(0,0,0,0.95);color:#fff;z-index:99999;padding:16px;overflow:auto;font-family:monospace;font-size:12px;line-height:1.5;';
    
    var html = '<div style="max-width:800px;margin:0 auto;">';
    html += '<button onclick="document.getElementById(\'zana-debug-panel\').remove();" style="background:#f87171;color:#fff;border:none;padding:8px 16px;border-radius:4px;margin-bottom:16px;font-weight:bold;">✕ Tutup Debug</button>';
    html += '<h1 style="color:#d4af37;font-size:16px;">🔍 Debug Overlay — Royal Maroon</h1>';
    
    // 1. DATA
    html += '<h2 style="color:#4ade80;font-size:13px;margin:16px 0 8px;">1️⃣ DATA</h2>';
    html += '<div style="background:#1a1a1a;padding:10px;border-radius:6px;">';
    html += 'Groom: <b style="color:#4ade80;">' + (D.groom && D.groom.name) + '</b><br>';
    html += 'Bride: <b style="color:#4ade80;">' + (D.bride && D.bride.name) + '</b><br>';
    html += 'Tanggal: <b>' + (D.wedding && D.wedding.dateDisplay) + '</b>';
    html += '</div>';
    
    // 2. DATA-BIND
    html += '<h2 style="color:#4ade80;font-size:13px;margin:16px 0 8px;">2️⃣ DATA-BIND</h2>';
    var binds = ['groom.name', 'bride.name', 'groom.fullName', 'bride.fullName', 'groom.instagram', 'bride.instagram', 'wedding.dateDisplay', 'wedding.dateShort', 'wedding.hashtag', 'coupleSignature', 'gift.address.receiver'];
    binds.forEach(function(path) {
      var els = document.querySelectorAll('[data-bind="' + path + '"]');
      var status = els.length ? '✅' : '❌';
      var color = els.length ? '#4ade80' : '#f87171';
      var txt = els.length ? els[0].textContent.trim().substring(0, 30) : 'GA KETEMU';
      html += '<div style="background:#1a1a1a;padding:6px 10px;border-radius:4px;margin:4px 0;border-left:3px solid ' + color + ';">' + status + ' <b>' + path + '</b> (' + els.length + 'x) — "' + txt + '"</div>';
    });
    
    // 3. DATA-LIST
    html += '<h2 style="color:#4ade80;font-size:13px;margin:16px 0 8px;">3️⃣ DATA-LIST</h2>';
    var lists = ['rundown', 'loveStory', 'gallery', 'adab', 'dresscode', 'banks'];
    lists.forEach(function(name) {
      var el = document.querySelector('[data-list="' + name + '"]');
      var status, color, info;
      if (!el) { status = '❌'; color = '#f87171'; info = 'CONTAINER GA KETEMU'; }
      else if (el.children.length === 0) { status = '⚠️'; color = '#fbbf24'; info = 'CONTAINER ADA, KOSONG'; }
      else { status = '✅'; color = '#4ade80'; info = el.children.length + ' item'; }
      html += '<div style="background:#1a1a1a;padding:6px 10px;border-radius:4px;margin:4px 0;border-left:3px solid ' + color + ';">' + status + ' <b>data-list="' + name + '"</b> — ' + info + '</div>';
    });
    
    // 4. STALE TEXT
    html += '<h2 style="color:#4ade80;font-size:13px;margin:16px 0 8px;">4️⃣ STALE TEXT</h2>';
    var stale = [];
    var walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null, false);
    var node;
    while (node = walker.nextNode()) {
      var t = node.nodeValue;
      if (t && (t.indexOf('Andi') !== -1 || t.indexOf('Sinta') !== -1)) {
        stale.push(t.trim().substring(0, 50));
      }
    }
    if (stale.length === 0) {
      html += '<div style="background:#1a1a1a;padding:6px 10px;border-radius:4px;border-left:3px solid #4ade80;">✅ GAK ADA stale text</div>';
    } else {
      stale.slice(0, 10).forEach(function(t) {
        html += '<div style="background:#1a1a1a;padding:6px 10px;border-radius:4px;margin:4px 0;border-left:3px solid #fbbf24;">⚠️ "' + t + '"</div>';
      });
    }
    
    html += '</div>';
    panel.innerHTML = html;
    document.body.appendChild(panel);
  }, 1500);
})();
