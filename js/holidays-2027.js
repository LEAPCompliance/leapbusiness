/* LEAP Business Solutions - Holiday List 2027 page behaviour.
   Reads HOLIDAYS_2027 from holidays-2027-data.js */
(function () {
  var MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];
  var DAYS = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
  var TYPES = { G: 'General holiday', R: 'Restricted / optional', W: 'On a weekly off', H: 'Half day', L: 'Local holiday', B: 'Banks only' };
  var SHORT = { G: 'Holiday', R: 'Optional', W: 'Weekly off', H: 'Half day', L: 'Local', B: 'Banks' };
  /* One name for days that several states call by different names */
  var COMMON = { '1-15':'Sankranti / Magh Bihu / Pongal', '1-26':'Republic Day', '3-6':'Maha Shivaratri', '3-10':'Id-ul-Fitr', '3-22':'Holi / Dol Jatra', '3-23':'Holi', '3-26':'Good Friday', '4-1':'Annual closing of bank accounts', '4-7':'Ugadi / Gudi Padwa', '4-14':'Dr. B.R. Ambedkar Jayanti / Bohag Bihu', '4-15':'Ram Navami / Bohag Bihu', '4-19':'Mahavir Jayanti', '5-1':'May Day (Labour Day)', '5-17':'Id-ul-Zuha (Bakrid)', '5-20':'Buddha Purnima', '6-16':'Muharram', '8-15':'Independence Day / Milad-un-Nabi', '8-25':'Janmashtami', '9-4':'Ganesh Chaturthi', '10-2':'Gandhi Jayanti', '10-7':'Durga Ashtami / Durga Puja', '10-8':'Durga Puja / Maha Navami', '10-9':'Dussehra / Durga Puja', '10-10':'Vijaya Dashami / Durga Puja', '10-28':'Naraka Chaturdashi / Kali Puja', '10-29':'Diwali (Deepavali)', '10-30':'Deepavali (Karnataka) / Laxmi Puja (Sikkim)', '10-31':'Bhai Dooj / Laxmi Puja', '11-4':'Chhath Puja', '11-14':'Guru Nanak Jayanti', '12-24':'Christmas Eve', '12-25':'Christmas Day', '1-1':"New Year's Day" };

  var states = Object.keys(HOLIDAYS_2027);
  var root = document.getElementById('hlRoot');
  var nav = document.getElementById('hlStates');
  var month = document.getElementById('hlMonth');
  var opt = document.getElementById('hlOptional');
  var current = 'all';

  function wd(m, d) { return new Date(2027, m - 1, d).getDay(); }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;'); }
  function keep(t) { return opt.checked || t !== 'R'; }
  function dateCells(m, d) {
    return '<td class="hl-date">' + d + ' ' + MONTHS[m - 1].slice(0, 3) + '</td><td class="hl-day">' + DAYS[wd(m, d)] + '</td>';
  }
  function rowClass(m, d) { var w = wd(m, d); return w === 0 ? ' class="hl-wk"' : ''; }

  function renderAll() {
    var map = {};
    states.forEach(function (s) {
      HOLIDAYS_2027[s].days.forEach(function (x) {
        if (!keep(x[3]) || (month.value !== '0' && +month.value !== x[0])) return;
        var k = x[0] + '-' + x[1];
        map[k] = map[k] || { m: x[0], d: x[1], by: {}, names: [] };
        var old = map[k].by[s];
        if (!old || 'GHWLBR'.indexOf(x[3]) < 'GHWLBR'.indexOf(old)) map[k].by[s] = x[3];
        map[k].names.push({ s: s, n: x[2] });
      });
    });
    var rows = Object.keys(map).map(function (k) { return map[k]; }).sort(function (a, b) { return a.m - b.m || a.d - b.d; });
    var cols = 3 + states.length, last = 0;
    var body = rows.map(function (r) {
      var head = '';
      if (r.m !== last) { last = r.m; head = '<tr class="hl-month"><td colspan="' + cols + '">' + MONTHS[r.m - 1] + ' 2027</td></tr>'; }
      var name = COMMON[r.m + '-' + r.d];
      if (!name) {
        var seen = {};
        r.names.forEach(function (x) { (seen[x.n] = seen[x.n] || []).push(x.s); });
        var keys = Object.keys(seen);
        name = keys.length === 1 ? keys[0] : keys.map(function (n) { return n + ' (' + seen[n].join(', ') + ')'; }).join('; ');
      }
      return head + '<tr' + rowClass(r.m, r.d) + '>' + dateCells(r.m, r.d) + '<td>' + esc(name) + '</td>' +
        states.map(function (s) {
          var t = r.by[s];
          return '<td class="hl-c">' + (t ? '<span class="hl-tag hl-' + t + '">' + SHORT[t] + '</span>' : '') + '</td>';
        }).join('') + '</tr>';
    }).join('');
    root.innerHTML = '<div class="hl-head"><h2>All states, one list</h2></div>' +
      '<p class="hl-meta">Holidays from ' + states.length + ' official lists, in date order. Choose a state above for its own names, notes and the original notification.</p><p class="hl-swipe">Swipe the table sideways to see each state →</p>' +
      '<div class="hl-scroll" tabindex="0" role="region" aria-label="Holiday table"><table class="hl-table hl-all"><thead><tr><th>Date</th><th>Day</th><th>Occasion</th>' +
      states.map(function (s) { return '<th class="hl-c">' + s + '</th>'; }).join('') + '</tr></thead><tbody>' + body + '</tbody></table></div>';
  }

  function renderState(s) {
    var h = HOLIDAYS_2027[s], last = 0;
    var list = h.days.filter(function (x) { return keep(x[3]) && (month.value === '0' || +month.value === x[0]); });
    var general = h.days.filter(function (x) { return x[3] === 'G'; }).length;
    var body = list.map(function (x) {
      var head = '';
      if (x[0] !== last) { last = x[0]; head = '<tr class="hl-month"><td colspan="4">' + MONTHS[x[0] - 1] + ' 2027</td></tr>'; }
      return head + '<tr' + rowClass(x[0], x[1]) + '>' + dateCells(x[0], x[1]) + '<td>' + esc(x[2]) + '</td><td><span class="hl-tag hl-' + x[3] + '">' + TYPES[x[3]] + '</span></td></tr>';
    }).join('') || '<tr><td colspan="4">No holidays in this month for the options chosen.</td></tr>';
    var notes = h.notes.slice();
    if (h.restricted) notes.push('A State Government employee may take up to ' + h.restricted + ' of the restricted or optional holidays.');
    root.innerHTML = '<div class="hl-head"><h2>' + s + ' Holiday List 2027</h2><a class="btn btn-outline-dark hl-noprint" style="padding:9px 18px;font-size:14px" href="/assets/notifications/holidays-2027/' + h.pdf + '" download>Download official list (PDF)</a></div>' +
      '<div class="hl-meta"><strong>' + general + ' general holidays.</strong> Source: ' + esc(h.authority) + ', ' + esc(h.ref) + ', dated ' + h.date + '.<ul>' + notes.map(function (n) { return '<li>' + esc(n) + '</li>'; }).join('') + '</ul></div>' +
      '<div class="hl-scroll"><table class="hl-table"><thead><tr><th>Date</th><th>Day</th><th>Holiday</th><th>Type</th></tr></thead><tbody>' + body + '</tbody></table></div>';
  }

  function render() {
    Array.prototype.forEach.call(nav.children, function (b) { b.setAttribute('aria-pressed', b.dataset.s === current ? 'true' : 'false'); });
    if (current === 'all') renderAll(); else renderState(current);
  }
  function slug(s) { return s.toLowerCase().replace(/\s+/g, '-'); }

  nav.innerHTML = '<button type="button" data-s="all">All states</button>' + states.map(function (s) { return '<button type="button" data-s="' + s + '">' + s + '</button>'; }).join('');
  nav.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    current = b.dataset.s;
    history.replaceState(null, '', current === 'all' ? location.pathname : '#' + slug(current));
    render();
  });
  month.innerHTML = '<option value="0">All months</option>' + MONTHS.map(function (m, i) { return '<option value="' + (i + 1) + '">' + m + '</option>'; }).join('');
  month.addEventListener('change', render);
  opt.addEventListener('change', render);
  function fromHash() { var h = location.hash.slice(1); current = states.filter(function (s) { return slug(s) === h; })[0] || 'all'; render(); }
  window.addEventListener('hashchange', fromHash);
  fromHash();
})();
