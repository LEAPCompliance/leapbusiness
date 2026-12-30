/* LEAP Business Solutions - Holiday List 2027 page behaviour.
   Reads HOLIDAYS_2027 from holidays-2027-data.js */
(function () {
  var MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];
  var DAYS = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
  var SHORT = { N: 'National', G: 'Regional', R: 'Optional', W: 'Regional, on a weekly off', H: 'Regional, half day', L: 'Local', B: 'Banks only' };
  var NATIONAL = { '1-26': 'Republic Day', '8-15': 'Independence Day', '10-2': 'Gandhi Jayanti' };
  /* One name for days that several states call by different names */
  var COMMON = {"1-1":"New Year's Day","1-14":"Makar Sankranti / Bhogi","1-15":"Pongal / Magh Bihu / Guru Gobind Singh Jayanti","1-16":"Thiruvalluvar Day / Magh Bihu","1-23":"Netaji Jayanti","1-26":"Republic Day","2-11":"Basant Panchami / Saraswati Puja","2-19":"Shivaji Jayanti","2-20":"Guru Ravidas Jayanti / State Day (Mizoram) / Bir Chilarai Day (Assam, North Bengal) / Bhumchu (Sikkim)","3-2":"Swami Dayananda Saraswati Jayanti","3-6":"Maha Shivaratri","3-10":"Id-ul-Fitr","3-22":"Holi / Dol Jatra / Bihar Diwas","3-23":"Holi","3-26":"Good Friday","4-1":"Annual closing of bank accounts / Utkal Divas (Odisha)","4-7":"Gudi Padwa / Ugadi / Cheti Chand","4-14":"Dr. B.R. Ambedkar Jayanti / Tamil New Year / Bohag Bihu","4-15":"Ram Navami / Bohag Bihu / Bengali New Year","4-19":"Mahavir Jayanti","5-1":"May Day (Labour Day)","5-9":"Rabindranath Tagore Jayanti / Basava Jayanthi","5-17":"Id-ul-Zuha (Bakrid)","5-20":"Buddha Purnima","6-16":"Muharram","6-18":"Kabir Jayanti / Saga Dawa (Sikkim)","7-5":"Rath Yatra","8-15":"Independence Day / Milad-un-Nabi","8-17":"Raksha Bandhan","8-25":"Janmashtami","9-4":"Ganesh Chaturthi / Samvatsari (Gujarat)","9-12":"Onam","10-2":"Gandhi Jayanti","10-6":"Durga Puja (Saptami)","10-7":"Durga Ashtami / Durga Puja","10-8":"Maha Navami / Ayudha Pooja / Durga Puja","10-9":"Dussehra / Durga Puja","10-10":"Vijaya Dashami / Durga Puja","10-15":"Valmiki Jayanti / Lakshmi Puja","10-18":"Karva Chauth / Kati Bihu (Assam)","10-28":"Deepavali (some states) / Naraka Chaturdashi / Kali Puja","10-29":"Diwali (Deepavali)","10-30":"Govardhan Puja / Vikram New Year (Gujarat) / Deepavali (Karnataka)","10-31":"Bhai Dooj / Ningol Chakkouba (Manipur)","11-4":"Chhath Puja","11-5":"Chhath Puja (second day)","11-14":"Guru Nanak Jayanti","11-24":"Guru Teg Bahadur's Martyrdom Day","12-24":"Christmas Eve","12-25":"Christmas Day"};
  /* Short names for the combined table */
  var ABBR = { 'Andaman and Nicobar Islands': 'Andaman and Nicobar', 'Central Government': 'Central Govt', 'Dadra and Nagar Haveli and Daman and Diu': 'DNH and DD', 'Tripura': 'Tripura (Govt industrial units)' };
  function ab(s) { return ABBR[s] || s; }

  var states = Object.keys(HOLIDAYS_2027);
  var root = document.getElementById('hlRoot');
  var nav = document.getElementById('hlStates');
  var month = document.getElementById('hlMonth');
  var opt = document.getElementById('hlType');
  var pick = document.getElementById('hlPick');
  var current = 'all';

  function wd(m, d) { return new Date(2027, m - 1, d).getDay(); }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;'); }
  function keep(x) {
    var k = holidayKind(x), v = opt.value;
    if (v === 'main') return k !== 'R';
    if (v === 'G') return 'GWH'.indexOf(k) >= 0;
    return v === 'all' || v === k;
  }
  function dateCells(m, d) {
    return '<td class="hl-date">' + d + ' ' + MONTHS[m - 1].slice(0, 3) + '</td><td class="hl-day">' + DAYS[wd(m, d)] + '</td>';
  }
  function rowClass(m, d) { var w = wd(m, d); return w === 0 ? ' class="hl-wk"' : ''; }

  function renderAll() {
    var map = {};
    states.forEach(function (s) {
      HOLIDAYS_2027[s].days.forEach(function (x) {
        if (!keep(x) || (month.value !== '0' && +month.value !== x[0])) return;
        var k = x[0] + '-' + x[1];
        map[k] = map[k] || { m: x[0], d: x[1], by: {}, names: [] };
        var old = map[k].by[s];
        var kind = holidayKind(x);
        if (!old || 'NGHWLBR'.indexOf(kind) < 'NGHWLBR'.indexOf(old)) map[k].by[s] = kind;
        map[k].names.push({ s: s, n: x[2] });
      });
    });
    var rows = Object.keys(map).map(function (k) { return map[k]; }).sort(function (a, b) { return a.m - b.m || a.d - b.d; });
    var last = 0;
    var body = rows.map(function (r) {
      var head = '';
      if (r.m !== last) { last = r.m; head = '<tr class="hl-month"><td colspan="4">' + MONTHS[r.m - 1] + ' 2027</td></tr>'; }
      return head + '<tr' + rowClass(r.m, r.d) + '>' + dateCells(r.m, r.d) + '<td class="hl-occ">' + esc(occasion(r)) + '</td><td class="hl-where">' + where(r) + '</td></tr>';
    }).join('') || '<tr><td colspan="4">No holidays of this type in this month.</td></tr>';
    root.innerHTML = '<div class="hl-head"><h2>All states, one list</h2></div>' +
      '<p class="hl-meta">Holidays from ' + states.length + ' official lists, in date order: ' + (states.length - 1) + ' states and Union Territories, and the Central Government. Choose a state above for its own names, notes and the original notification.</p>' +
      '<div class="hl-scroll"><table class="hl-table hl-all"><thead><tr><th>Date</th><th>Day</th><th>Occasion</th><th>Where</th></tr></thead><tbody>' + body + '</tbody></table></div>';
  }

  function occasion(r) {
    if (opt.value === 'N') return NATIONAL[r.m + '-' + r.d];
    var name = COMMON[r.m + '-' + r.d];
    if (name) return name;
    var seen = {};
    r.names.forEach(function (x) { (seen[x.n] = seen[x.n] || []).push(ab(x.s)); });
    var keys = Object.keys(seen).sort(function (a, b) { return seen[b].length - seen[a].length; });
    if (keys.length === 1) return keys[0];
    if (keys.length > 4) return keys.slice(0, 2).join(' / ') + ' and others';
    return keys.map(function (n) { return n + ' (' + seen[n].join(', ') + ')'; }).join('; ');
  }

  /* Groups the states for one date by type, general holidays first */
  function where(r) {
    var group = {};
    states.forEach(function (s) { if (r.by[s]) (group[r.by[s]] = group[r.by[s]] || []).push(s); });
    return 'NGHLBWR'.split('').filter(function (t) { return group[t]; }).map(function (t) {
      var list = group[t], text = list.map(ab).join(', ');
      if (list.length === states.length) text = 'All ' + states.length + ' lists';
      else if (t === 'G' && states.length - list.length <= 5) text = 'All except ' + states.filter(function (s) { return list.indexOf(s) < 0; }).map(ab).join(', ');
      return '<div class="hl-grp"><span class="hl-tag hl-' + t + '">' + SHORT[t] + ' · ' + list.length + '</span> <span>' + esc(text) + '</span></div>';
    }).join('');
  }

  function renderState(s) {
    var h = HOLIDAYS_2027[s], last = 0;
    var list = h.days.filter(function (x) { return keep(x) && (month.value === '0' || +month.value === x[0]); });
    var national = h.days.filter(function (x) { return holidayKind(x) === 'N'; }).length;
    var other = h.days.filter(function (x) { return holidayKind(x) === 'G'; }).length;
    var body = list.map(function (x) {
      var head = '';
      if (x[0] !== last) { last = x[0]; head = '<tr class="hl-month"><td colspan="5">' + MONTHS[x[0] - 1] + ' 2027</td></tr>'; }
      return head + '<tr' + rowClass(x[0], x[1]) + '>' + dateCells(x[0], x[1]) + '<td>' + esc(x[2]) + '</td><td><span class="hl-tag hl-' + holidayKind(x) + '">' + holidayType(x, s) + '</span></td><td class="hl-rem">' + (holidayRemark(x, s) || '-') + '</td></tr>';
    }).join('') || '<tr><td colspan="5">No holidays in this month for the options chosen.</td></tr>';
    var notes = h.notes.slice();
    if (h.restricted) notes.push('An employee covered by this list may take up to ' + h.restricted + ' of the restricted or optional holidays.');
    root.innerHTML = '<div class="hl-head"><h2>' + s + ' Holiday List 2027</h2><a class="btn btn-outline-dark hl-noprint" style="padding:9px 18px;font-size:14px" href="/assets/notifications/holidays-2027/' + h.pdf + '" download>Download official list (PDF)</a></div>' +
      '<p class="hl-meta hl-noprint">Need help with your holiday list? <a href="https://wa.me/917977213501?text=' + encodeURIComponent('Hi LEAP, I need help with the 2027 holiday list for ' + s + '.') + '" target="_blank" rel="noopener" style="color:var(--secondary-text);font-weight:600">WhatsApp us on +91 79772 13501</a></p>' +
      '<div class="hl-meta"><strong>' + national + ' national and ' + other + (s === 'Central Government' ? ' other' : ' regional') + ' holidays.</strong> Source: ' + esc(h.authority) + ', ' + esc(h.ref) + ', dated ' + h.date + '.<ul>' + notes.map(function (n) { return '<li>' + esc(n) + '</li>'; }).join('') + '</ul></div>' + lawBox(s) +
      '<div class="hl-scroll"><table class="hl-table"><thead><tr><th>Date</th><th>Day</th><th>Holiday</th><th>Type</th><th>Remarks</th></tr></thead><tbody>' + body + '</tbody></table></div>';
  }

  /* What the state's own law asks of a private employer */
  function lawBox(s) {
    var l = HOLIDAY_LAW[s];
    if (!l) return '';
    var days = l.dates.map(function (k) { var a = k.split('-'); return a[1] + ' ' + MONTHS[a[0] - 1]; });
    return '<div class="hl-law"><h3>Holidays a private employer must give in ' + s + ': ' + l.total.toLowerCase() + ' a year</h3><ul>' +
      '<li><strong>Fixed:</strong> ' + days.slice(0, -1).join(', ') + ' and ' + days[days.length - 1] + '.</li>' +
      (l.more ? '<li><strong>Plus:</strong> ' + esc(l.more) + '.</li>' : '') +
      '<li><strong>If someone works on such a holiday:</strong> ' + esc(l.work) + '</li>' +
      '<li><strong>Applies to:</strong> ' + esc(l.who) + '</li></ul><p>' + esc(l.act) + '.</p></div>';
  }

  function render() {
    Array.prototype.forEach.call(nav.children, function (b) { b.setAttribute('aria-pressed', b.dataset.s === current ? 'true' : 'false'); });
    pick.value = current;
    if (current === 'all') renderAll(); else renderState(current);
  }
  function slug(s) { return s.toLowerCase().replace(/\s+/g, '-'); }

  nav.innerHTML = '<button type="button" data-s="all">All states</button>' + states.map(function (s) { return '<button type="button" data-s="' + s + '">' + s + '</button>'; }).join('');
  pick.innerHTML = '<option value="all">All states</option>' + states.map(function (s) { return '<option>' + s + '</option>'; }).join('');
  function choose(s) {
    current = s;
    history.replaceState(null, '', current === 'all' ? location.pathname : '#' + slug(current));
    render();
  }
  nav.addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) choose(b.dataset.s); });
  pick.addEventListener('change', function () { choose(pick.value); });
  month.innerHTML = '<option value="0">All months</option>' + MONTHS.map(function (m, i) { return '<option value="' + (i + 1) + '">' + m + '</option>'; }).join('');
  month.addEventListener('change', render);
  opt.addEventListener('change', render);
  function fromHash() { var h = location.hash.slice(1); current = states.filter(function (s) { return slug(s) === h; })[0] || 'all'; render(); }
  window.addEventListener('hashchange', fromHash);
  fromHash();
})();
