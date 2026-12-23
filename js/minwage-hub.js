/* =============================================
   Minimum Wages hub (/knowledge/minimum-wages/)
   State and industry rates are loaded from /data/minwages/ one state at a
   time. Only groups that passed LEAP's arithmetic tie-out are published
   there; anything else stays "being verified". The Wage Check shows its
   result only when Check is clicked, never as the person types.
   ============================================= */
(function () {
  'use strict';

  var BASE = '/data/minwages/';
  var DAYS = 26;
  var ALL = ['Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh', 'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh',
    'Jharkhand', 'Karnataka', 'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram', 'Nagaland', 'Odisha', 'Punjab',
    'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana', 'Tripura', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal', 'Andaman & Nicobar',
    'Chandigarh', 'Dadra, Nagar Haveli, Daman & Diu', 'Delhi', 'Jammu & Kashmir', 'Ladakh', 'Lakshadweep', 'Puducherry',
    'Central Sphere (Scheduled Employments)'];
  var IDX = null;
  var cache = {};

  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function money(n) { return '₹' + Math.round(n).toLocaleString('en-IN'); }
  function money2(n) { return '₹' + Number(n).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
  var MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  function fmtDate(iso) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || '');
    return m ? parseInt(m[3], 10) + ' ' + MONTHS[parseInt(m[2], 10) - 1] + ' ' + m[1] : (iso || '');
  }
  function ga(name, params) { try { if (typeof gtag === 'function') gtag('event', name, params || {}); } catch (e) {} }

  function loadIndex() {
    return fetch(BASE + 'index.json').then(function (r) { return r.json(); }).then(function (j) { IDX = j; return j; });
  }
  function loadState(name) {
    if (!IDX.states[name]) return Promise.resolve(null);
    if (!cache[name]) cache[name] = fetch(BASE + IDX.states[name].slug + '.json').then(function (r) { return r.json(); });
    return cache[name];
  }
  function isLive(name) { return !!(IDX && IDX.states[name]); }

  /* ---------------------------------------------------------- rates register */
  var view = { state: '', data: null, ind: 0, sort: null, dir: 1 };
  function sorted() { return ALL.slice(0, -1).sort().concat(ALL.slice(-1)); }
  function label(name) { return name === 'Central Sphere (Scheduled Employments)' ? 'Central Sphere' : name; }

  function buildStates() {
    var names = sorted().filter(isLive);
    $('mw-states').innerHTML = names.map(function (n) {
      return '<a href="?state=' + IDX.states[n].slug + '" data-name="' + esc(n) + '">' + esc(label(n)) + '</a>';
    }).join('');
    $('mw-states').addEventListener('click', function (e) {
      var a = e.target.closest('a');
      if (!a) return;
      e.preventDefault();
      selectState(a.dataset.name);
    });
    var rest = sorted().filter(function (n) { return !isLive(n); }).map(label);
    if (rest.length) $('mw-states').insertAdjacentHTML('afterend', '<p class="rg-updated">Not published yet: ' + esc(rest.join(', ')) + '.</p>');
    $('mw-stats').innerHTML = '<div><dt>States and UTs</dt><dd>' + names.length + '</dd></div><div><dt>Data as on</dt><dd>' + esc(fmtDate(IDX.asOf)) + '</dd></div>';
  }

  function selectState(name, noUrl) {
    if (!isLive(name)) return;
    loadState(name).then(function (data) {
      view.state = name; view.data = data; view.ind = 0; view.sort = null;
      [].forEach.call($('mw-states').children, function (a) {
        if (a.dataset.name === name) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
      });
      var s = IDX.states[name];
      $('mw-ind').innerHTML = data.industries.map(function (i, k) { return '<option value="' + k + '">' + esc(i.name) + '</option>'; }).join('');
      $('mw-q').value = '';
      render();
      if (s.live < s.all) $('mw-count').textContent += '. ' + s.live + ' of ' + s.all + ' scheduled employments published for this state.';
      if (!noUrl && history.replaceState) history.replaceState(null, '', '?state=' + s.slug);
      ga('state_select', { tool_name: 'minimum-wages', state_name: name });
    });
  }
  window.mwSelectState = selectState;

  var COLS = [['l', 'Category, zone or designation'], ['b', 'Basic / month'], ['v', 'VDA / month'], ['h', 'HRA / month'], ['d', 'Total / day'], ['t', 'Total / month']];
  function shownRows(ind) {
    var q = $('mw-q').value.trim().toLowerCase();
    var rows = ind.rows.filter(function (r) { return !q || r.l.toLowerCase().indexOf(q) > -1; });
    if (view.sort) {
      var k = view.sort;
      rows = rows.slice().sort(function (x, y) {
        return view.dir * (k === 'l' ? x.l.localeCompare(y.l, undefined, { numeric: true }) : (x[k] || 0) - (y[k] || 0));
      });
    }
    return rows;
  }
  function cell(r, k) {
    if (k === 'l') return '<th scope="row">' + esc(r.l) + '</th>';
    if (k === 'd') return '<td>' + money2(r.d) + (r.xd ? '*' : '') + '</td>';
    if (k === 't') return '<td><strong>' + money(r.t) + '</strong></td>';
    return '<td>' + (r[k] != null && (k !== 'h' || r[k]) ? money(r[k]) : '–') + '</td>';
  }
  function cols(ind) {
    var hra = ind.rows.some(function (r) { return r.h; });
    return COLS.filter(function (c) { return c[0] !== 'h' || hra; });
  }

  function render() {
    var data = view.data, ind = data.industries[view.ind], c = cols(ind), rows = shownRows(ind);
    $('mw-title').textContent = 'Minimum wages in ' + label(view.state) + ': ' + ind.name;
    $('mw-info').innerHTML = '<div class="rg-scroll" style="margin-top:14px"><table class="rg-grid rg-kv"><tbody>' +
      '<tr><th scope="row">Effective from</th><td>' + esc(fmtDate(ind.wef) || 'See notification') + ' (checked as on ' + esc(fmtDate(ind.asOf || data.asOf)) + ')</td></tr>' +
      '<tr><th scope="row">' + (ind.official ? 'Source' : 'Basis') + '</th><td>' + (ind.official ? esc(ind.source) : 'Latest revision on file. A minimum wage stays in force until the state revises it.') +
      (ind.file ? ' <a class="rg-pdf" href="' + esc(ind.file) + '" target="_blank" rel="noopener">Official notification (PDF)</a>' : '') + '</td></tr>' +
      (ind.note ? '<tr><th scope="row">Note</th><td>' + esc(ind.note) + '</td></tr>' : '') +
      (ind.hraNote ? '<tr><th scope="row">HRA</th><td>' + esc(ind.hraNote) + '</td></tr>' : '') +
      '</tbody></table></div>';
    $('mw-count').textContent = rows.length + ' of ' + ind.rows.length + ' rates';
    $('mw-table').innerHTML = !rows.length ? '<p class="rg-empty">No category matches that search.</p>' :
      '<div class="rg-scroll"><table class="rg-grid mw-rates"><thead><tr>' + c.map(function (x) {
        var on = view.sort === x[0];
        return '<th' + (on ? ' aria-sort="' + (view.dir > 0 ? 'ascending' : 'descending') + '"' : '') + '><button type="button" data-k="' + x[0] + '">' + x[1] + (on ? (view.dir > 0 ? ' ▲' : ' ▼') : '') + '</button></th>';
      }).join('') + '</tr></thead><tbody>' + rows.map(function (r) { return '<tr>' + c.map(function (x) { return cell(r, x[0]); }).join('') + '</tr>'; }).join('') + '</tbody></table></div>' +
      (rows.some(function (r) { return r.xd; }) ? '<p class="rg-updated">* Per day is worked out as the monthly total ÷ ' + DAYS + ' working days, where the notification does not state one.</p>' : '');
  }

  function downloadCsv() {
    if (!view.data) return;
    var ind = view.data.industries[view.ind], c = cols(ind);
    function q(v) { return '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"'; }
    var lines = [q('Minimum wages in ' + label(view.state) + ': ' + ind.name), q('Effective from ' + (fmtDate(ind.wef) || 'see notification') + '. Source: www.leapbusiness.in. Confirm against the state notification.'),
      c.map(function (x) { return q(x[1]); }).join(',')];
    shownRows(ind).forEach(function (r) { lines.push(c.map(function (x) { return q(r[x[0]]); }).join(',')); });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob(['﻿' + lines.join('\r\n')], { type: 'text/csv' }));
    a.download = 'minimum-wages-' + IDX.states[view.state].slug + '.csv';
    a.click();
    URL.revokeObjectURL(a.href);
    ga('download_csv', { tool_name: 'minimum-wages', state_name: view.state });
  }

  function showTab(t) {
    ['rates', 'check', 'law'].forEach(function (k) { $('tab-' + k).hidden = k !== t; });
    [].forEach.call($('mw-tabs').children, function (b) { b.setAttribute('aria-pressed', String(b.dataset.tab === t)); });
  }
  function initRates() {
    $('mw-ind').addEventListener('change', function () { view.ind = parseInt(this.value, 10); view.sort = null; $('mw-q').value = ''; render(); });
    $('mw-q').addEventListener('input', render);
    $('mw-csv').addEventListener('click', downloadCsv);
    $('mw-table').addEventListener('click', function (e) {
      var b = e.target.closest('button[data-k]');
      if (!b) return;
      view.dir = view.sort === b.dataset.k ? -view.dir : 1;
      view.sort = b.dataset.k;
      render();
    });
    $('mw-tabs').addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) showTab(b.dataset.tab); });
  }

  /* ---------------------------------------------------------- wage check */
  var elState, elIndWrap, elInd, elClsWrap, elCls, elClsFilter, elWage, elGo, elNote, elRes;
  var cur = null; /* loaded state data */

  function buildCheckStates() {
    var names = ALL.slice(0, -1).sort().concat(ALL.slice(-1));
    var ver = names.filter(isLive), rest = names.filter(function (n) { return !isLive(n); });
    var h = '<option value="">Choose a state</option>';
    h += '<optgroup label="Published">' + ver.map(function (n) { return '<option>' + esc(n) + '</option>'; }).join('') + '</optgroup>';
    if (rest.length) h += '<optgroup label="Being verified">' + rest.map(function (n) { return '<option>' + esc(n) + '</option>'; }).join('') + '</optgroup>';
    elState.innerHTML = h;
  }
  function hideResult() { elRes.hidden = true; elRes.innerHTML = ''; }
  function syncGo() {
    var ok = cur && elInd.value !== '' && elCls.value !== '' && elWage.value !== '' && parseFloat(elWage.value) >= 0;
    elGo.disabled = !ok;
  }
  function fillClasses() {
    var ind = cur.industries[parseInt(elInd.value, 10)];
    var q = (elClsFilter.value || '').toLowerCase();
    var opts = ['<option value="">Choose a category</option>'];
    ind.rows.forEach(function (r, k) { if (!q || r.l.toLowerCase().indexOf(q) > -1) opts.push('<option value="' + k + '">' + esc(r.l) + '</option>'); });
    elCls.innerHTML = opts.join('');
    elClsFilter.hidden = ind.rows.length <= 12;
    if (ind.rows.length === 1 || (opts.length === 2)) { elCls.value = opts.length === 2 ? elCls.options[1].value : elCls.value; }
    syncGo();
  }
  function onState() {
    hideResult();
    var st = elState.value;
    elNote.hidden = true; elIndWrap.hidden = true; elClsWrap.hidden = true; cur = null; elClsFilter.value = '';
    if (!st) { syncGo(); return; }
    if (!isLive(st)) {
      elNote.hidden = false;
      elNote.innerHTML = '<strong>' + esc(st) + ' is in our verification queue.</strong> We publish a state only after its figures pass our checks, so nothing is shown for it yet. Need it today? <a href="https://wa.me/917977213501?text=' + encodeURIComponent('Hi LEAP, I need the current minimum wage for ' + st + '.') + '" target="_blank" rel="noopener">Ask us on WhatsApp</a>.';
      syncGo(); return;
    }
    loadState(st).then(function (d) {
      cur = d;
      elInd.innerHTML = d.industries.map(function (i, k) { return '<option value="' + k + '">' + esc(i.name) + '</option>'; }).join('');
      elIndWrap.hidden = false; elClsWrap.hidden = false;
      fillClasses();
    });
  }

  function runCheck() {
    var ind = cur.industries[parseInt(elInd.value, 10)];
    var row = ind.rows[parseInt(elCls.value, 10)];
    var wage = parseFloat(elWage.value);
    if (!row) return;
    ga('calculate_click', { tool_name: 'minimum-wages' });
    var total = row.t, diff = wage - total, ok = diff >= 0;
    var scope = esc(cur.state) + ', ' + esc(ind.name) + ', ' + esc(row.l);
    var max = Math.max(wage, total) * 1.12 || 1;
    var fillPct = Math.max(2, Math.min(100, wage / max * 100)), markPct = Math.min(100, total / max * 100);
    var tiles = (row.b != null ? '<div class="mwc-tile"><span>Basic</span><b>' + money(row.b) + '</b></div>' : '') +
      (row.v != null ? '<div class="mwc-tile"><span>VDA</span><b>' + money(row.v) + '</b></div>' : '') +
      (row.h ? '<div class="mwc-tile"><span>HRA</span><b>' + money(row.h) + '</b></div>' : '') +
      '<div class="mwc-tile total"><span>Minimum / month</span><b>' + money(total) + '</b></div>' +
      '<div class="mwc-tile"><span>Per day</span><b>' + money2(row.d) + (row.xd ? '*' : '') + '</b></div>';
    var src = '<div class="mwc-src">Effective from ' + esc(fmtDate(ind.wef) || 'the date in the notification') + ', valid as on ' + esc(fmtDate(ind.asOf || cur.asOf)) + '. ' +
      (ind.official ? esc(ind.source) + '. ' : 'Latest revision on file; it stays in force until the state revises it. ') +
      (ind.file ? '<a href="' + esc(ind.file) + '" target="_blank" rel="noopener">Open the official notification</a>. ' : '') +
      'Compared on monthly Basic + DA' + (row.h ? ' with the mandatory HRA included' : '') + (row.xd ? '. * Per day is the monthly total ÷ ' + DAYS + ' working days' : '') + '. Check the notification for your exact scheduled employment and area.</div>';
    var headline = ok ? (diff === 0 ? 'Exactly at the minimum' : money(diff) + ' above the minimum') : money(-diff) + ' below the minimum';
    var sub = ok ? 'You are compliant for ' + scope + '.' : 'Raise it by at least ' + money(-diff) + ' a month for ' + scope + '.';
    var icon = ok ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.500l4.500 4.500L19 7.500"/></svg>' : '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
    elRes.className = 'mwc-result ' + (ok ? 'ok' : 'bad');
    elRes.hidden = false;
    elRes.innerHTML =
      '<div class="mwc-verdict"><div class="mwc-badge">' + icon + '</div><div><div class="mwc-big">' + headline + '</div><div class="mwc-small">' + sub + '</div></div></div>' +
      '<div class="mwc-meter" aria-hidden="true"><div class="fill" style="width:0"></div><div class="mark" style="left:calc(' + markPct.toFixed(1) + '% - 1px)"></div></div>' +
      '<div class="mwc-scale"><span>₹0</span><span>You pay ' + money(wage) + '</span><span>Minimum ' + money(total) + '</span></div>' +
      '<div class="mwc-break">' + tiles + '</div>' + src +
      '<div class="mwc-actions"><button type="button" id="mwcCopy">Copy result</button><button type="button" id="mwcTable">See the full table</button></div>';
    requestAnimationFrame(function () { var f = elRes.querySelector('.fill'); if (f) f.style.width = fillPct.toFixed(1) + '%'; });
    var text = 'Minimum wage check, ' + cur.state + ', ' + ind.name + ', ' + row.l + ': minimum ' + money(total) + ' a month' + (row.h ? ' (incl. mandatory HRA)' : '') + '. Paying ' + money(wage) + ': ' + (ok ? (diff === 0 ? 'at the minimum' : money(diff) + ' above') : money(-diff) + ' below') + '. Effective from ' + (fmtDate(ind.wef) || 'the notification date') + '. Checked with LEAP, www.leapbusiness.in/knowledge/minimum-wages/';
    $('mwcCopy').addEventListener('click', function () {
      var b = this;
      function done() { b.textContent = 'Copied'; setTimeout(function () { b.textContent = 'Copy result'; }, 2000); }
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, function () { window.prompt('Copy this', text); });
      else window.prompt('Copy this', text);
    });
    $('mwcTable').addEventListener('click', function () { selectState(cur.state); showTab('rates'); $('mw-tabs').scrollIntoView(); });
  }

  function initCheck() {
    elState = $('mwcState'); elIndWrap = $('mwcIndWrap'); elInd = $('mwcInd'); elClsWrap = $('mwcClsWrap'); elCls = $('mwcCls');
    elClsFilter = $('mwcClsFilter'); elWage = $('mwcWage'); elGo = $('mwcGo'); elNote = $('mwcNote'); elRes = $('mwcResult');
    if (!elState) return;
    buildCheckStates();
    elState.addEventListener('change', onState);
    elInd.addEventListener('change', function () { hideResult(); elClsFilter.value = ''; fillClasses(); });
    elClsFilter.addEventListener('input', function () { hideResult(); fillClasses(); });
    elCls.addEventListener('change', function () { hideResult(); syncGo(); });
    elWage.addEventListener('input', function () { hideResult(); syncGo(); });
    elWage.addEventListener('keydown', function (e) { if (e.key === 'Enter' && !elGo.disabled) runCheck(); });
    elGo.addEventListener('click', runCheck);
    syncGo();
  }

  loadIndex().then(function () {
    buildStates();
    initRates();
    initCheck();
    var slug = new URLSearchParams(location.search).get('state');
    var start = Object.keys(IDX.states).filter(function (n) { return IDX.states[n].slug === slug; })[0];
    selectState(start || 'Maharashtra', true);
  }).catch(function () {
    $('mw-title').textContent = 'The rates could not be loaded. Please refresh the page, or contact us.';
  });
})();
