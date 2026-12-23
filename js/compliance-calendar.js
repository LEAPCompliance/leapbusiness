/* LEAP Business Solutions - Compliance Calendar.
   Turns the due-date text in PT_DATA and LWF_DATA into dated entries, so a
   change in either data file shows up here automatically. */
(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  if (!$('cal-grid') || typeof PT_DATA === 'undefined' || typeof LWF_DATA === 'undefined') return;

  const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const LAWS = ['PF', 'ESIC', 'Professional Tax', 'Labour Welfare Fund', 'POSH', 'Returns'];
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const slug = s => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const states = Object.keys(PT_DATA).filter(s => PT_DATA[s].applicable)
    .concat(Object.keys(LWF_DATA).filter(s => LWF_DATA[s].applicable))
    .filter((s, i, a) => a.indexOf(s) === i).sort();

  /* "15th of every month | Annually – 15th Mar" -> [{months:null, day:15}, {months:[2], day:15}]
     day 0 means the last day of the month; months null means every month. */
  function parse(text) {
    const out = [];
    String(text || '').split(/\||&(?!amp)| \/ /).forEach(part => {
      const day = (part.match(/(\d{1,2})(st|nd|rd|th)/i) || [])[1];
      const last = /last day/i.test(part);
      const quarter = /each quarter/i.test(String(text)) && /quarter|apr/i.test(part);
      const named = part.replace(/\([^)]*\)/g, '').match(/\b(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*/i);
      if (quarter && /each quarter/i.test(part)) out.push({ months: [0, 3, 6, 9], day: last ? 0 : +day });
      else if (/every month|of the month/i.test(part) || /^\s*monthly\s*[–-]\s*\d/i.test(part)) out.push({ months: null, day: last ? 0 : +day });
      else if (named && (day || last)) out.push({ months: [MONTHS.findIndex(m => m.startsWith(named[1][0].toUpperCase() + named[1].slice(1, 3).toLowerCase()))], day: last ? 0 : +day });
    });
    return out;
  }

  const rules = [], undated = [];
  /* Short names for the month grid: first matching start of the full description */
  const SHORT = [['PF return', 'PF Payment'], ['ESIC contribution', 'ESIC Payment'], ['Pay PT deducted', 'PT Payment'], ['File PT return', 'PT Return'],
    ['Pay employer', 'Employer PT Payment'], ['Deduct LWF', 'LWF Deduction'], ['Pay LWF', 'LWF Payment'], ['POSH annual', 'POSH Annual Report'],
    ['Unified annual', 'Labour Code Annual Return'], ['Employment Information', 'Employment Return (XXVI)'], ['Quarterly ER-I', 'ER-I Quarterly Return'],
    ['Shops and', 'Shops Annual Return']];
  const short = what => (SHORT.find(x => what.startsWith(x[0])) || [, what])[1];
  function add(law, state, what, text, legal, link) {
    const found = parse(text);
    if (!found.length) { if (text && text !== '—') undated.push({ law, state, what, when: text, link }); return; }
    found.forEach(r => rules.push({ law, state, what, legal, link, months: r.months, day: r.day }));
  }
  add('PF', '', 'PF return (ECR) and payment for last month’s wages', '15th of every month', 'Code on Social Security, 2020 and EPF Scheme, 2026', '/pf-esic-compliance.html');
  add('ESIC', '', 'ESIC contribution for last month', '15th of every month', 'Code on Social Security, 2020', '/pf-esic-compliance.html');
  /* Returns. Sources checked 23 December 2026: Social Security (Central) Rules, 2026 (rules 53 and 56),
     OSH (Central) Rules, 2026 (rule 74), Maharashtra Shops Rules, 2018 (rule 27), Karnataka eKarmika portal. */
  add('POSH', '', 'POSH annual report to the employer and District Officer (usual date; confirm your district’s)', '31st January', 'POSH Act, 2013, Section 21', '/posh-compliance.html');
  add('Returns', '', 'Unified annual return under the Labour Codes, Form XVII / XXIII (central rules; check your state’s form)', 'Last day of Feb', 'OSH (Central) Rules, 2026, rule 74; Social Security (Central) Rules, 2026, rule 53', '/labour-codes.html');
  add('Returns', '', 'Employment Information Return, Form XXVI, for the year to 31 March', '30th April', 'Social Security (Central) Rules, 2026, rule 56(6)', '/labour-codes.html');
  add('Returns', '', 'Quarterly ER-I return (old format; file if your employment exchange still asks)', '30th April & 30th July & 30th October & 30th January', 'Employment Exchanges Act, 1959, repealed by the Code on Social Security, 2020', '/labour-codes.html');
  add('Returns', 'Maharashtra', 'Shops and Establishments annual return, Form R', 'Last day of Feb', 'Maharashtra Shops and Establishments Rules, 2018, rule 27', '/establishment-compliance.html');
  add('Returns', 'Karnataka', 'Shops and Commercial Establishments annual return, Form U', '31st January', 'Karnataka Shops and Commercial Establishments Rules (eKarmika portal)', 'https://www.ekarmika.karnataka.gov.in/ekarmika/static/Default.aspx');
  states.forEach(s => {
    const pt = PT_DATA[s], lwf = LWF_DATA[s];
    if (pt && pt.applicable) {
      const law = (typeof PT_LAW !== 'undefined' && PT_LAW[s]) || s + ' Professional Tax Act', link = '/knowledge/professional-tax/' + slug(s) + '/';
      add('Professional Tax', s, 'Pay PT deducted from employees', pt.empDue, law, link);
      add('Professional Tax', s, 'File PT return', pt.returnDue, law, link);
      add('Professional Tax', s, 'Pay employer’s own PT (enrolment)', pt.employerDue, law, link);
    }
    if (lwf && lwf.applicable) {
      const law = (typeof LWF_LAW !== 'undefined' && LWF_LAW[s]) || s + ' Labour Welfare Fund Act', link = '/knowledge/labour-welfare-fund/' + slug(s) + '/';
      lwf.contributions.forEach(c => {
        if (!/every month|monthly|month$/i.test(c.deductionDate)) add('Labour Welfare Fund', s, 'Deduct LWF from salary', c.deductionDate, law, link);
        add('Labour Welfare Fund', s, 'Pay LWF to the Board', c.submissionDate, law, link);
      });
    }
  });

  const now = new Date();
  let year = now.getFullYear(), month = now.getMonth(), law = '', picked = 0;
  let view = window.matchMedia('(max-width: 760px)').matches ? 'table' : 'calendar';

  $('cal-state').add(new Option('All states', ''));
  states.forEach(s => $('cal-state').add(new Option(s, s)));
  $('cal-state').value = 'Maharashtra';

  /* Entries for one month, with identical items from several states merged */
  function entries(y, m) {
    const state = $('cal-state').value, size = new Date(y, m + 1, 0).getDate(), map = new Map();
    rules.forEach(r => {
      if (r.months && !r.months.includes(m)) return;
      if (law && r.law !== law) return;
      if (state && r.state && r.state !== state) return;
      const day = r.day ? Math.min(r.day, size) : size, key = day + '|' + r.law + '|' + r.what;
      if (!map.has(key)) map.set(key, { day, law: r.law, what: r.what, items: [] });
      const e = map.get(key);
      if (!e.items.some(i => i.state === r.state)) e.items.push(r);
    });
    return [...map.values()].sort((a, b) => a.day - b.day || LAWS.indexOf(a.law) - LAWS.indexOf(b.law));
  }

  const chip = l => `<span class="cal-tag cal-${slug(l)}">${esc(l)}</span>`;
  function legalCell(e) {
    if (!e.items[0].state) return `<a href="${e.items[0].link}">${esc(e.items[0].legal)}</a>`;
    if (e.items.length === 1) return `<a href="${e.items[0].link}">${esc(e.items[0].legal)}</a>`;
    return e.items.map(i => `<a href="${i.link}">${esc(i.state)}</a>`).join(', ');
  }
  const whoCell = e => !e.items[0].state ? 'All states' : e.items.length === 1 ? esc(e.items[0].state) : e.items.length + ' states';

  function table(list) {
    if (!list.length) return '<p class="rg-empty">No dated entry for this selection.</p>';
    return `<div class="rg-scroll"><table class="rg-grid"><thead><tr><th>Due</th><th>Compliance</th><th>State</th><th>Law (state page)</th></tr></thead><tbody>${list.map(e =>
      `<tr><th scope="row">${e.day} ${MONTHS[month].slice(0, 3)}</th><td>${chip(e.law)} ${esc(e.what)}</td><td>${whoCell(e)}</td><td>${legalCell(e)}</td></tr>`).join('')}</tbody></table></div>`;
  }

  /* "Maharashtra PT Payment" for one state; the action with its states listed below when shared */
  function label(e) {
    const names = e.items.map(i => i.state).filter(Boolean), one = names.length === 1;
    const sub = names.length < 2 ? '' : `<small>${names.length > 4 ? names.length + ' states: click to see' : esc(names.join(', '))}</small>`;
    return `<span class="cal-item cal-${slug(e.law)}">${esc((one ? names[0] + ' ' : '') + short(e.what))}${sub}</span>`;
  }

  function grid(list) {
    const size = new Date(year, month + 1, 0).getDate(), lead = (new Date(year, month, 1).getDay() + 6) % 7;
    let cells = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(d => `<div class="cal-dow">${d}</div>`).join('');
    for (let i = 0; i < lead; i++) cells += '<div class="cal-day cal-blank"></div>';
    for (let d = 1; d <= size; d++) {
      const today = d === now.getDate() && month === now.getMonth() && year === now.getFullYear();
      const items = list.filter(e => e.day === d);
      const inner = `<b>${d}</b>${items.map(label).join('')}`;
      cells += items.length
        ? `<button type="button" class="cal-day${today ? ' today' : ''}" data-day="${d}" aria-pressed="${picked === d}">${inner}</button>`
        : `<div class="cal-day${today ? ' today' : ''}">${inner}</div>`;
    }
    const tail = (7 - (lead + size) % 7) % 7;
    for (let i = 0; i < tail; i++) cells += '<div class="cal-day cal-blank"></div>';
    return `<div class="cal-cells">${cells}</div>`;
  }

  function render() {
    const list = entries(year, month);
    $('cal-title').textContent = MONTHS[month] + ' ' + year;
    document.querySelectorAll('.cal-view button').forEach(b => b.setAttribute('aria-pressed', b.dataset.view === view));
    $('cal-grid').innerHTML = view === 'calendar' ? grid(list) : '';
    const shown = view === 'calendar' && picked ? list.filter(e => e.day === picked) : list;
    $('cal-list').innerHTML = `<h3 class="rg-h2">${view === 'calendar' && picked ? 'Due on ' + picked + ' ' + MONTHS[month] : 'All due dates in ' + MONTHS[month]}</h3>` + table(shown);
    const state = $('cal-state').value;
    const open = undated.filter(u => (!law || u.law === law) && (!state || u.state === state));
    const event = (!law || law === 'Returns' ? '<li><strong>Vacancies (20 or more employees):</strong> report in Form XXV at least 15 days before the last date for applications, and the result within 30 days of selection (Social Security (Central) Rules, 2026, rule 56).</li>' : '') +
      (!law || law === 'POSH' ? '<li><strong>Companies only:</strong> POSH complaint figures go in the Board’s Report (Companies (Accounts) Rules, 2014, Rule 8(5)(x)).</li>' : '') +
      (!law || law === 'Returns' ? '<li><strong>Other states’ Shops and Establishments returns:</strong> not listed yet. We add a state only after checking its rules.</li>' : '');
    const notes = state && PT_DATA[state] && PT_DATA[state].dueNote && (!law || law === 'Professional Tax') ? `<li><strong>${esc(state)} PT:</strong> ${esc(PT_DATA[state].dueNote)}</li>` : '';
    const extra = event + notes + open.map(u => `<li><strong>${esc(u.state)}:</strong> ${esc(u.what)}: ${esc(u.when)} (<a href="${u.link}">details</a>).</li>`).join('');
    $('cal-undated').innerHTML = extra ? `<h3 class="rg-h2">Also keep in mind (no fixed day)</h3><ul class="rg-steps">${extra}</ul>` : '';
  }

  /* Calendar file with the next twelve months of the current selection */
  function ics() {
    const two = n => String(n).padStart(2, '0'), state = $('cal-state').value || 'All states';
    const stamp = now.toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
    const text = s => String(s).replace(/\\/g, '\\\\').replace(/[,;]/g, '\\$&');
    const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//LEAP Business Solutions//Compliance Calendar//EN'];
    for (let i = 0; i < 12; i++) {
      const d = new Date(now.getFullYear(), now.getMonth() + i, 1), y = d.getFullYear(), m = d.getMonth();
      entries(y, m).forEach((e, n) => {
        const who = e.items[0].state ? e.items.map(x => x.state).join(', ') : 'All states';
        lines.push('BEGIN:VEVENT', `UID:${y}${two(m + 1)}${two(e.day)}-${n}-${slug(state)}@leapbusiness.in`, 'DTSTAMP:' + stamp,
          `DTSTART;VALUE=DATE:${y}${two(m + 1)}${two(e.day)}`, 'SUMMARY:' + text(e.law + ': ' + e.what), 'DESCRIPTION:' + text(who), 'END:VEVENT');
      });
    }
    lines.push('END:VCALENDAR');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([lines.join('\r\n')], { type: 'text/calendar' }));
    a.download = 'leap-compliance-' + slug(state) + '.ics';
    a.click();
    URL.revokeObjectURL(a.href);
    if (typeof gtag === 'function') gtag('event', 'calendar_download', { state_name: state });
  }

  $('cal-laws').innerHTML = [''].concat(LAWS).map(l => `<button type="button" data-law="${l}" aria-pressed="${l === ''}">${l || 'All laws'}</button>`).join('');
  $('cal-laws').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    law = b.dataset.law; picked = 0;
    $('cal-laws').querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b));
    render();
  });
  const step = n => { const d = new Date(year, month + n, 1); year = d.getFullYear(); month = d.getMonth(); picked = 0; render(); };
  $('cal-prev').addEventListener('click', () => step(-1));
  $('cal-next').addEventListener('click', () => step(1));
  $('cal-state').addEventListener('change', () => { picked = 0; render(); });
  document.querySelector('.cal-view').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { view = b.dataset.view; picked = 0; render(); } });
  $('cal-grid').addEventListener('click', e => { const c = e.target.closest('button.cal-day'); if (c) { picked = picked === +c.dataset.day ? 0 : +c.dataset.day; render(); } });
  $('cal-ics').addEventListener('click', ics);
  window.LEAP_CAL = { rules, undated, parse, entries };
  render();
})();
