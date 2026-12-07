/* =====================================================
   COUNTDOWN FIX v5 — Handle multiple ID conventions
   #days, #cdDays, .cd-num, & SVG ring progress
   ===================================================== */
(function () {
  'use strict';

  function pad(n) { return String(n).padStart(2, '0'); }
  var APPLIED = false;

  function findEls() {
    // Coba berbagai konvensi ID
    var variants = [
      { d: 'days', h: 'hours', m: 'minutes', s: 'seconds' },
      { d: 'cdDays', h: 'cdHours', m: 'cdMins', s: 'cdSecs' },
      { d: 'cd-days', h: 'cd-hours', m: 'cd-mins', s: 'cd-secs' }
    ];
    for (var i = 0; i < variants.length; i++) {
      var v = variants[i];
      var dEl = document.getElementById(v.d);
      if (dEl) {
        return {
          d: dEl,
          h: document.getElementById(v.h),
          m: document.getElementById(v.m),
          s: document.getElementById(v.s),
          type: 'id'
        };
      }
    }
    // Fallback: class .cd-num
    var nums = document.querySelectorAll('.cd-num');
    if (nums.length >= 4) {
      return { d: nums[0], h: nums[1], m: nums[2], s: nums[3], type: 'class' };
    }
    return null;
  }

  function findRings() {
    // Botanical pakai SVG ring-progress
    var boxes = document.querySelectorAll('.ring-box');
    if (!boxes.length) return null;
    var rings = [];
    for (var i = 0; i < boxes.length; i++) {
      var r = boxes[i].querySelector('.ring-progress');
      if (r) rings.push(r);
    }
    return rings.length >= 4 ? rings : null;
  }

  function updateRings(rings, dd, hh, mm, ss) {
    if (!rings) return;
    var RING_CIRC = 327; // default
    try {
      // Ambil dari stroke-dasharray
      var da = rings[0].getAttribute('stroke-dasharray');
      if (da) RING_CIRC = parseFloat(da);
    } catch(e) {}
    var pct = [
      Math.min(dd / 365, 1),
      Math.min(hh / 24, 1),
      Math.min(mm / 60, 1),
      Math.min(ss / 60, 1)
    ];
    for (var i = 0; i < rings.length; i++) {
      rings[i].style.strokeDashoffset = (RING_CIRC * (1 - pct[i])).toFixed(1);
    }
  }

  function tryApply() {
    if (APPLIED) return true;
    var D = window.WEDDING_DATA;
    if (!D || !D.wedding || !D.wedding.dateISO) return false;
    var target = new Date(D.wedding.dateISO).getTime();
    if (isNaN(target)) return false;

    var els = findEls();
    if (!els) return false;

    var rings = findRings();

    function tick() {
      var diff = target - Date.now();
      if (diff <= 0) {
        if (els.d) els.d.textContent = '00';
        if (els.h) els.h.textContent = '00';
        if (els.m) els.m.textContent = '00';
        if (els.s) els.s.textContent = '00';
        if (rings) updateRings(rings, 0, 0, 0, 0);
        return;
      }
      var dd = Math.floor(diff / 86400000);
      var hh = Math.floor((diff % 86400000) / 3600000);
      var mm = Math.floor((diff % 3600000) / 60000);
      var ss = Math.floor((diff % 60000) / 1000);

      if (els.d) els.d.textContent = pad(dd);
      if (els.h) els.h.textContent = pad(hh);
      if (els.m) els.m.textContent = pad(mm);
      if (els.s) els.s.textContent = pad(ss);

      if (rings) updateRings(rings, dd, hh, mm, ss);
    }

    APPLIED = true;
    tick();
    setInterval(tick, 1000);
    console.log('%c⏱️ Countdown FIXED → ' + D.wedding.dateISO + ' (' + Math.floor((target - Date.now()) / 86400000) + ' hari)', 'color:#4ade80;font-weight:bold;');
    return true;
  }

  var tries = 0;
  function retry() {
    if (APPLIED) return;
    tries++;
    if (tryApply()) return;
    if (tries < 30) setTimeout(retry, 300);
  }

  if (document.readyState === 'complete') {
    retry();
  } else {
    window.addEventListener('load', retry);
  }
})();
