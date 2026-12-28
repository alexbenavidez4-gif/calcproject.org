/* CalcProject.org shared math helpers and number formatting (no page code in this part). */
var CPCore = (function () {
  'use strict';
  // unit: [imperial label, metric label, multiply imperial by this to get metric]
  var U = {
    sqft: ['sq ft', 'm²', 0.09290304],
    sqyd: ['sq yd', 'm²', 0.83612736],
    ft: ['ft', 'm', 0.3048],
    inch: ['in', 'cm', 2.54],
    cuft: ['cu ft', 'L', 28.316846592],
    cuyd: ['cu yd', 'm³', 0.764554857984],
    gal: ['gal', 'L', 3.785411784],
    ton: ['tons', 'tonnes', 0.90718474],
    lb: ['lb', 'kg', 0.45359237],
    bf: ['board ft', 'm³', 0.002359737]
  };
  var ONE = { bags: 'bag', boxes: 'box', tiles: 'tile', sheets: 'sheet', rolls: 'roll', boards: 'board', panels: 'panel', pallets: 'pallet',
    bundles: 'bundle', blocks: 'block', bricks: 'brick', pavers: 'paver', bars: 'bar', studs: 'stud', packages: 'package', squares: 'square',
    pieces: 'piece', gallons: 'gallon', quarts: 'quart', steps: 'step', pickets: 'picket', screws: 'screw', sections: 'section', years: 'year',
    months: 'month', days: 'day', weeks: 'week', hours: 'hour', minutes: 'minute', payments: 'payment', people: 'person', cans: 'can', fixtures: 'fixture' };

  function fmt(n, d) {
    if (typeof n !== 'number' || !isFinite(n)) return '—';
    if (d === 'auto') {
      var a = Math.abs(n);
      if (a !== 0 && (a >= 1e12 || a < 1e-6)) return n.toExponential(4).replace('e+', ' × 10^').replace('e-', ' × 10^-');
      d = a >= 1000 ? 2 : a >= 1 ? 4 : 6;
      return n.toLocaleString('en-US', { maximumFractionDigits: d });
    }
    return n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
  }
  // Turn one result row [label, value, unit, decimals] into display text.
  function show(row, sys) {
    var val = row[1], unit = row[2], d = row[3] === undefined ? 0 : row[3];
    if (typeof val === 'string') return val;
    if (unit === '%' && row[3] === undefined && isFinite(val)) return val.toLocaleString('en-US', { maximumFractionDigits: 2 }) + '%';
    if (unit === '$') return (val < 0 ? '-$' : '$') + fmt(Math.abs(val), typeof row[3] === 'number' ? row[3] : 2);
    if (U[unit]) {
      var metric = sys === 'metric';
      var dd = Array.isArray(d) ? d[metric ? 1 : 0] : d;
      return fmt(metric ? val * U[unit][2] : val, dd) + ' ' + U[unit][metric ? 1 : 0];
    }
    if (val === 1 && ONE[unit]) unit = ONE[unit];
    return fmt(val, Array.isArray(d) ? d[0] : d) + (unit ? (unit === '%' || unit === 'x' || unit === '°' ? '' : ' ') + unit : '');
  }

  var H = {};
  H.nums = function (s) {
    return String(s == null ? '' : s).split(/[\s,;]+/).filter(function (p) { return p !== ''; }).map(Number).filter(function (n) { return isFinite(n); });
  };
  H.sum = function (a) { return a.reduce(function (x, y) { return x + y; }, 0); };
  H.mean = function (a) { return a.length ? H.sum(a) / a.length : 0; };
  H.variance = function (a, pop) {
    var n = a.length; if (n < (pop ? 1 : 2)) return 0;
    var m = H.mean(a);
    return H.sum(a.map(function (x) { return (x - m) * (x - m); })) / (pop ? n : n - 1);
  };
  H.sd = function (a, pop) { return Math.sqrt(H.variance(a, pop)); };
  H.sorted = function (a) { return a.slice().sort(function (x, y) { return x - y; }); };
  H.median = function (a) { var s = H.sorted(a), n = s.length; if (!n) return 0; return n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2; };
  H.fact = function (n) { n = Math.floor(n); if (n < 0) return NaN; var r = 1; for (var i = 2; i <= n; i++) r *= i; return r; };
  H.comb = function (n, r) { n = Math.floor(n); r = Math.floor(r); if (r < 0 || r > n) return 0; r = Math.min(r, n - r); var c = 1; for (var i = 1; i <= r; i++) c = c * (n - r + i) / i; return Math.round(c); };
  H.perm = function (n, r) { n = Math.floor(n); r = Math.floor(r); if (r < 0 || r > n) return 0; var p = 1; for (var i = 0; i < r; i++) p *= (n - i); return p; };
  H.gcd = function (a, b) { a = Math.abs(Math.round(a)); b = Math.abs(Math.round(b)); while (b) { var t = a % b; a = b; b = t; } return a; };
  H.lcm = function (a, b) { var g = H.gcd(a, b); return g ? Math.abs(Math.round(a) * Math.round(b)) / g : 0; };
  H.isPrime = function (n) { n = Math.round(n); if (n < 2) return false; for (var i = 2; i * i <= n; i++) if (n % i === 0) return false; return true; };
  H.factors = function (n) { n = Math.abs(Math.round(n)); var lo = [], hi = []; for (var i = 1; i * i <= n; i++) if (n % i === 0) { lo.push(i); if (i * i !== n) hi.unshift(n / i); } return lo.concat(hi); };
  H.primeFactors = function (n) { n = Math.abs(Math.round(n)); var out = []; for (var p = 2; p * p <= n; p++) while (n % p === 0) { out.push(p); n /= p; } if (n > 1) out.push(n); return out; };
  // decimal -> "n/d" in lowest terms
  H.frac = function (x, maxDen) {
    maxDen = maxDen || 10000;
    if (!isFinite(x)) return '—';
    var neg = x < 0; x = Math.abs(x);
    var whole = Math.floor(x), f = x - whole, bn = 0, bd = 1, be = 1;
    for (var d = 1; d <= maxDen; d++) { var n = Math.round(f * d), e = Math.abs(f - n / d); if (e < be - 1e-12) { be = e; bn = n; bd = d; if (e < 1e-10) break; } }
    var num = whole * bd + bn;
    return (neg ? '-' : '') + (bd === 1 ? String(num) : num + '/' + bd);
  };
  H.pmt = function (P, r, n) { if (n <= 0) return 0; return r === 0 ? P / n : P * r / (1 - Math.pow(1 + r, -n)); };
  H.erf = function (x) {
    var s = x < 0 ? -1 : 1; x = Math.abs(x);
    var t = 1 / (1 + 0.3275911 * x);
    var y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x);
    return s * y;
  };
  H.ncdf = function (z) { return 0.5 * (1 + H.erf(z / Math.SQRT2)); };
  // date helpers ("YYYY-MM-DD"); an empty value means today
  H.date = function (s) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s || ''));
    if (m) return new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
    var n = new Date(); return new Date(Date.UTC(n.getFullYear(), n.getMonth(), n.getDate()));
  };
  H.days = function (a, b) { return Math.round((H.date(b) - H.date(a)) / 86400000); };
  H.fmtDate = function (d) { return d.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' }); };
  H.addDays = function (s, n) { var d = H.date(s); d.setUTCDate(d.getUTCDate() + Math.round(n)); return d; };
  // full years, months, days between two dates
  H.ymd = function (a, b) {
    var d1 = H.date(a), d2 = H.date(b); if (d2 < d1) { var t = d1; d1 = d2; d2 = t; }
    var y = d2.getUTCFullYear() - d1.getUTCFullYear(), m = d2.getUTCMonth() - d1.getUTCMonth(), d = d2.getUTCDate() - d1.getUTCDate();
    if (d < 0) { m--; d += new Date(Date.UTC(d2.getUTCFullYear(), d2.getUTCMonth(), 0)).getUTCDate(); }
    if (m < 0) { y--; m += 12; }
    return [y, m, d];
  };
  // "HH:MM" -> minutes after midnight
  H.mins = function (s) { var m = /^(\d{1,2}):(\d{2})/.exec(String(s || '')); return m ? (+m[1]) * 60 + (+m[2]) : 0; };
  H.hm = function (mins) { mins = Math.round(mins); var neg = mins < 0; mins = Math.abs(mins); return (neg ? '-' : '') + Math.floor(mins / 60) + ' h ' + (mins % 60) + ' min'; };
  H.hms = function (sec) { sec = Math.round(sec); var h = Math.floor(sec / 3600), m = Math.floor(sec % 3600 / 60), s = sec % 60; return h + ':' + (m < 10 ? '0' : '') + m + ':' + (s < 10 ? '0' : '') + s; };
  H.ms = function (sec) { sec = Math.round(sec); return Math.floor(sec / 60) + ':' + (sec % 60 < 10 ? '0' : '') + (sec % 60); };
  H.clock = function (mins) { mins = ((Math.round(mins) % 1440) + 1440) % 1440; var h = Math.floor(mins / 60), m = mins % 60, ap = h < 12 ? 'AM' : 'PM'; return ((h + 11) % 12 + 1) + ':' + (m < 10 ? '0' : '') + m + ' ' + ap; };
  H.roman = function (n) {
    n = Math.round(n); if (n < 1 || n > 3999) return '—';
    var t = [[1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'], [100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']], o = '';
    t.forEach(function (p) { while (n >= p[0]) { o += p[1]; n -= p[0]; } });
    return o;
  };
  H.fromRoman = function (s) {
    var m = { I: 1, V: 5, X: 10, L: 50, C: 100, D: 500, M: 1000 }, t = 0; s = String(s || '').toUpperCase().replace(/[^IVXLCDM]/g, '');
    for (var i = 0; i < s.length; i++) { var a = m[s[i]], b = m[s[i + 1]] || 0; t += a < b ? -a : a; }
    return t;
  };
  H.sci = function (x) { if (!isFinite(x) || x === 0) return '0'; var e = Math.floor(Math.log10(Math.abs(x))), m = x / Math.pow(10, e); return (Math.round(m * 1e6) / 1e6) + ' × 10^' + e; };
  H.fmtN = function (n) { return fmt(n, 'auto'); };
  H.list = function (a) { return a.length ? a.join(', ') : 'none'; };
  H.rad = function (deg) { return deg * Math.PI / 180; };
  H.deg = function (rad) { return rad * 180 / Math.PI; };
  return { U: U, ONE: ONE, fmt: fmt, show: show, H: H };
})();

/* CalcProject.org calculator engine.
   Each calculator page sets window.CP_CALC = { id, title, calc(v) } before this file loads.
   calc(v) gets every input in imperial units and returns
   { rows: [[label, value, unit, decimals, 'imp'?]], total: [label, value, unit, decimals], note: 'optional text' }.
   This file handles reading inputs, the Imperial/Metric switch, the result receipt,
   and the Save or print sheet (which collects every calculator used in one visit). */
(function () {
  'use strict';
  var cfg = window.CP_CALC;
  if (!cfg) return;

  var U = CPCore.U;
  window.CPH = CPCore.H;
  var STORE_UNITS = 'cp-units', STORE_SHEET = 'cp-sheet';
  var sys = 'imperial';
  var used = false;
  var box = document.getElementById('calc');
  var receipt = document.getElementById('receipt');
  if (!box || !receipt) return;

  function $(id) { return document.getElementById(id); }
  function store(kind) { try { return kind === 'local' ? window.localStorage : window.sessionStorage; } catch (e) { return null; } }
  function getItem(kind, key) { try { var s = store(kind); return s ? s.getItem(key) : null; } catch (e) { return null; } }
  function setItem(kind, key, val) { try { var s = store(kind); if (s) s.setItem(key, val); } catch (e) {} }

  function show(row) { return CPCore.show(row, sys); }

  function fields() { return box.querySelectorAll('.calc-inputs input[id], .calc-inputs select[id]'); }
  function key(id) { return id.slice(id.indexOf('-') + 1); }

  // The value of one input in imperial units. After a unit switch the box shows a rounded number,
  // so the exact value is remembered and used until the visitor types something different.
  function imperial(el, n) {
    if (!el.dataset.factor) return n;
    if (el._shown !== undefined && el.value === el._shown) return el._exact;
    return sys === 'metric' ? n / parseFloat(el.dataset.factor) : n;
  }

  function readValues() {
    var v = {};
    fields().forEach(function (el) {
      var raw = el.value, n = parseFloat(raw);
      if (el.tagName !== 'SELECT' && el.type !== 'number') { v[key(el.id)] = raw; return; }
      if (el.tagName === 'SELECT' && (isNaN(n) || String(n) !== raw)) { v[key(el.id)] = raw; return; }
      if (isNaN(n)) n = 0;
      v[key(el.id)] = imperial(el, n);
    });
    var rooms = box.querySelectorAll('#rooms .room-row');
    if (rooms.length) {
      v.rooms = [];
      rooms.forEach(function (r) {
        var a = r.querySelector('.room-length'), b = r.querySelector('.room-width');
        v.rooms.push([imperial(a, parseFloat(a.value) || 0), imperial(b, parseFloat(b.value) || 0)]);
      });
    }
    return v;
  }

  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  var last = null;
  function calculate() {
    var r;
    try { r = cfg.calc(readValues()); } catch (e) { r = null; }
    if (!r || !r.total) { receipt.innerHTML = '<div class="label">Check your numbers</div><p class="receipt-note">Enter a value in every box to see the result.</p>'; return; }
    var rows = (r.rows || []).filter(function (row) { return !(row[4] === 'imp' && sys === 'metric'); });
    var h = '<div class="label">' + esc(cfg.label || 'Estimate') + '</div>';
    rows.forEach(function (row) { h += '<div class="result-line"><span>' + esc(row[0]) + '</span><span>' + esc(show(row)) + '</span></div>'; });
    h += '<div class="total"><span>' + esc(r.total[0]) + '</span><span class="amount">' + esc(show(r.total)) + '</span></div>';
    if (r.note) h += '<p class="receipt-note">' + esc(r.note) + '</p>';
    receipt.innerHTML = h;
    last = { rows: rows.map(function (row) { return [row[0], show(row)]; }), total: [r.total[0], show(r.total)], note: r.note || '' };
    if (used) saveToSheet();
  }

  // ---- Pick metric or imperial for a first-time visitor ----
  function guessMetric() {
    try {
      var tz = '';
      try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) {}
      var IMP_TZ = /^(America\/(New_York|Chicago|Denver|Los_Angeles|Phoenix|Anchorage|Detroit|Boise|Juneau|Adak|Menominee|Nome|Sitka|Yakutat|Metlakatla|Indiana|Kentucky|North_Dakota|Toronto|Vancouver|Edmonton|Winnipeg|Halifax|St_Johns|Regina|Moncton|Glace_Bay|Goose_Bay|Whitehorse|Yellowknife|Iqaluit|Thunder_Bay|Nipigon|Rainy_River|Swift_Current|Dawson|Dawson_Creek|Fort_Nelson|Cambridge_Bay|Rankin_Inlet|Resolute|Inuvik|Puerto_Rico)|US\/|Canada\/|Pacific\/(Honolulu|Guam|Pago_Pago|Saipan)|Africa\/Monrovia|Asia\/(Yangon|Rangoon))/;
      if (tz) return !IMP_TZ.test(tz);
      var lang = (navigator.languages && navigator.languages[0]) || navigator.language || '';
      var m = /[-_]([A-Za-z]{2})\b/.exec(lang);
      if (m) return ['US', 'CA', 'LR', 'MM', 'PR', 'GU', 'VI', 'AS', 'MP'].indexOf(m[1].toUpperCase()) === -1;
    } catch (e) {}
    return false;
  }

  // ---- Imperial / Metric ----
  function setUnits(next, quiet) {
    if (next === sys) return;
    var toMetric = next === 'metric';
    box.querySelectorAll('input[data-factor]').forEach(function (inp) {
      var f = parseFloat(inp.dataset.factor), val = parseFloat(inp.value);
      if (isNaN(val)) return;
      var exact = imperial(inp, val);                    // exact imperial value before the switch
      var shown = toMetric ? exact * f : exact;
      inp.value = String(Math.round(shown * 100) / 100);
      inp._exact = exact; inp._shown = inp.value;
    });
    sys = next;
    document.querySelectorAll('.u').forEach(function (el) { el.innerHTML = toMetric ? el.dataset.met : el.dataset.imp; });
    document.querySelectorAll('[data-unit-btn]').forEach(function (b) {
      var on = b.dataset.unitBtn === next;
      b.classList.toggle('active', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    if (!quiet) setItem('local', STORE_UNITS, next);
    calculate();
  }

  // ---- Room rows (square footage calculator) ----
  function renumber() {
    box.querySelectorAll('#rooms .room-row').forEach(function (row, i) { row.querySelector('.room-name').textContent = 'Room ' + (i + 1); });
  }
  window.addRoomRow = function () {
    var wrap = $('rooms'); if (!wrap) return;
    var metric = sys === 'metric', def = metric ? (10 * 0.3048).toFixed(2) : 10, lab = metric ? 'm' : 'ft';
    var row = document.createElement('div');
    row.className = 'room-row';
    row.innerHTML = '<div class="room-row-head"><span class="room-name"></span><button type="button" class="remove-room" onclick="removeRoom(this)">Remove</button></div>' +
      '<div class="field-row">' +
      '<div class="field"><label>Length (<span class="u" data-imp="ft" data-met="m">' + lab + '</span>)</label><input type="number" class="room-length" min="0" step="0.1" value="' + def + '" data-factor="0.3048"></div>' +
      '<div class="field"><label>Width (<span class="u" data-imp="ft" data-met="m">' + lab + '</span>)</label><input type="number" class="room-width" min="0" step="0.1" value="' + def + '" data-factor="0.3048"></div>' +
      '</div>';
    wrap.appendChild(row);
    renumber(); markUsed(); calculate();
  };
  window.removeRoom = function (btn) {
    var wrap = $('rooms');
    if (!wrap || wrap.querySelectorAll('.room-row').length <= 1) return;
    btn.closest('.room-row').remove();
    renumber(); markUsed(); calculate();
  };

  // ---- Save or print sheet ----
  function readSheet() {
    try { var s = JSON.parse(getItem('session', STORE_SHEET) || '[]'); return Array.isArray(s) ? s : []; } catch (e) { return []; }
  }
  function writeSheet(list) { setItem('session', STORE_SHEET, JSON.stringify(list)); }
  function labelText(el) {
    var c = el.cloneNode(true);
    c.querySelectorAll('.hint:not(.u)').forEach(function (hint) { hint.remove(); });
    return c.textContent.replace(/\s+/g, ' ').trim();
  }
  function currentInputs() {
    var out = [];
    box.querySelectorAll('.calc-inputs .field').forEach(function (f) {
      var el = f.querySelector('input, select'), label = f.querySelector('label');
      if (!el || !label) return;
      var room = f.closest('.room-row');
      var prefix = room ? room.querySelector('.room-name').textContent.trim() + ' ' : '';
      var val = el.tagName === 'SELECT' ? (el.options[el.selectedIndex] ? el.options[el.selectedIndex].text : '') : (el.value === '' ? '—' : el.value);
      out.push([prefix + labelText(label), val]);
    });
    return out;
  }
  function entry() {
    return { id: cfg.id, title: cfg.title, units: sys, inputs: currentInputs(), rows: last ? last.rows : [], total: last ? last.total : ['', ''] };
  }
  function saveToSheet() {
    var list = readSheet().filter(function (e) { return e && e.id !== cfg.id; });
    list.push(entry());
    writeSheet(list);
  }
  function markUsed() { used = true; }

  function addRow(tbody, a, b, cls) {
    var tr = document.createElement('tr'); if (cls) tr.className = cls;
    var x = document.createElement('td'); x.textContent = a;
    var y = document.createElement('td'); y.textContent = b;
    tr.appendChild(x); tr.appendChild(y); tbody.appendChild(tr);
  }
  function makeCol(title) {
    var col = document.createElement('div');
    var h = document.createElement('p'); h.className = 'ps-col-title'; h.textContent = title;
    var table = document.createElement('table'), tbody = document.createElement('tbody');
    table.appendChild(tbody); col.appendChild(h); col.appendChild(table);
    return { col: col, tbody: tbody };
  }
  function sheetEntries() {
    var list = readSheet();
    if (!list.some(function (e) { return e.id === cfg.id; })) list.push(entry());
    return list;
  }
  function buildSheet() {
    calculate();
    var sheet = $('print-sheet'); if (!sheet) return;
    sheet.innerHTML = '';
    var date = new Date().toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' });
    var name = ($('project-name').value || '').trim() || 'My project estimate';
    var head = document.createElement('div'); head.className = 'ps-head';
    head.innerHTML = '<div class="ps-brand"><img src="logo-header.png" alt="" onerror="this.remove()"><div><p class="ps-title">CalcProject.org</p><p class="ps-site" id="ps-project"></p></div></div><div class="ps-meta"><strong></strong></div>';
    sheet.appendChild(head);
    $('ps-project').textContent = name;
    head.querySelector('.ps-meta strong').textContent = date;
    if (!window._origTitle) window._origTitle = document.title;
    document.title = 'CalcProject.org - ' + name;
    sheetEntries().forEach(function (e) {
      var sec = document.createElement('section'); sec.className = 'ps-calc';
      var h = document.createElement('h2'); h.textContent = e.title + (e.units === 'metric' ? ' (metric)' : '');
      var grid = document.createElement('div'); grid.className = 'ps-grid';
      var a = makeCol('What you entered'), b = makeCol('Results');
      (e.inputs || []).forEach(function (r) { addRow(a.tbody, r[0], r[1]); });
      (e.rows || []).forEach(function (r) { addRow(b.tbody, r[0], r[1]); });
      if (e.total) addRow(b.tbody, e.total[0], e.total[1], 'ps-buy');
      grid.appendChild(a.col); grid.appendChild(b.col);
      sec.appendChild(h); sec.appendChild(grid); sheet.appendChild(sec);
    });
    var end = document.createElement('div'); end.className = 'ps-end';
    end.innerHTML = '<div class="ps-notes"><p class="ps-col-title">Notes, prices &amp; store</p><div class="ps-line"></div><div class="ps-line"></div><div class="ps-line"></div></div>' +
      '<p class="ps-foot">Estimates are a starting point for shopping, not a substitute for a contractor\'s exact measurement. Always round up and keep your receipt for returns.</p>' +
      '<p class="ps-comeback">Free calculators anytime at CalcProject.org</p>';
    sheet.appendChild(end);
  }
  function doPrint() {
    buildSheet();
    if (typeof window.gtag === 'function') window.gtag('event', 'save_or_print', { calculators: sheetEntries().length });
    window.print();
  }
  function openSave() {
    markUsed(); calculate();
    var dlg = $('save-dialog');
    $('sd-on').textContent = 'On your sheet: ' + sheetEntries().map(function (e) { return e.title.replace(/\s*Calculator\s*$/, ''); }).join(', ');
    if (!dlg || typeof dlg.showModal !== 'function') { doPrint(); return; }
    dlg.showModal();
    $('project-name').focus();
  }

  // ---- Wire everything up ----
  function init() {
    box.querySelectorAll('[data-unit-btn]').forEach(function (b) {
      b.addEventListener('click', function () { setUnits(b.dataset.unitBtn); });
    });
    box.addEventListener('input', function () { markUsed(); calculate(); });
    box.addEventListener('change', function () { markUsed(); calculate(); });
    var btn = box.querySelector('.calc-btn');
    if (btn) btn.addEventListener('click', function () {
      markUsed(); calculate();
      if (typeof window.gtag === 'function') window.gtag('event', 'calculate', { calculator: cfg.id });
    });
    var save = box.querySelector('.save-ticket-btn');
    if (save) save.addEventListener('click', openSave);
    if ($('sd-cancel')) $('sd-cancel').addEventListener('click', function () { $('save-dialog').close(); });
    if ($('sd-print')) $('sd-print').addEventListener('click', function () { $('save-dialog').close(); doPrint(); });
    if ($('sd-clear')) $('sd-clear').addEventListener('click', function () {
      writeSheet([]); used = true; saveToSheet();
      $('sd-on').textContent = 'On your sheet: ' + cfg.title.replace(/\s*Calculator\s*$/, '');
    });
    if ($('project-name')) $('project-name').addEventListener('keydown', function (e) {
      if (e.key === 'Enter') { e.preventDefault(); $('sd-print').click(); }
    });
    if ($('save-dialog')) $('save-dialog').addEventListener('click', function (e) { if (e.target.id === 'save-dialog') e.target.close(); });
    window.addEventListener('beforeprint', buildSheet);
    window.addEventListener('afterprint', function () { if (window._origTitle) document.title = window._origTitle; });
    // Units: a visitor's own choice (the Imperial/Metric buttons) always wins. With no saved choice,
    // open in metric for visitors outside the US and Canada. Uses the browser's time zone, then its
    // language setting. Nothing is sent anywhere.
    var hasToggle = !!box.querySelector('[data-unit-btn]');
    var savedUnits = getItem('local', STORE_UNITS);
    var wantMetric = savedUnits ? savedUnits === 'metric' : (hasToggle && guessMetric());
    if (hasToggle && wantMetric) setUnits('metric', true); else calculate();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
