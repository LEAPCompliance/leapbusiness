/* Builds /knowledge/labour-welfare-fund/ and one page per LWF state from js/lwf-data.js.
   Run after changing LWF data:  node scripts/build-lwf.js  */
const fs = require('fs');
const page = require('./lib-page');
const DATA = new Function(fs.readFileSync('js/lwf-data.js', 'utf8') + ';return LWF_DATA')();
const UPDATED = '23 December 2026';
/* own search title and description, where the general one gets few clicks */
const SEO = {
  'Haryana': ['Haryana LWF Rate 2026: Employee ₹35, Employer ₹70 | LEAP', 'Haryana LWF every month: employee 0.2% of wages, up to ₹35, and employer up to ₹70. The Board wants dues deposited before 31 January 2027.']
};
const UPDATED_STATE = { Goa: '31 December 2026', Gujarat: '31 December 2026', Maharashtra: '31 December 2026', Odisha: '31 December 2026', Kerala: '31 December 2026', 'West Bengal': '31 December 2026' };
const BASE = '/knowledge/labour-welfare-fund/';

/* [Act, Rules or Scheme, applies to establishments with] */
const LAW = {
  'Andhra Pradesh': ['Andhra Pradesh Labour Welfare Fund Act, 1987', 'Andhra Pradesh Labour Welfare Fund Rules, 1988', '1 or more employees'],
  'Chandigarh': ['Punjab Labour Welfare Fund Act, 1965 (as applied to Chandigarh)', 'Punjab Labour Welfare Fund Rules, 1966', '10 or more employees'],
  'Chhattisgarh': ['Chhattisgarh Shram Kalyan Nidhi Adhiniyam, 1982', 'Chhattisgarh Shram Kalyan Nidhi Rules, 1984', '1 or more employees'],
  'Delhi': ['Bombay Labour Welfare Fund Act, 1953 (as applied to Delhi)', 'Delhi Labour Welfare Fund Rules, 1997', '5 or more employees'],
  'Goa': ['Goa Labour Welfare Fund Act, 1986', 'Goa Labour Welfare Fund Rules, 1990', '1 or more employees'],
  'Gujarat': ['Gujarat Labour Welfare Fund Act, 1953', 'Labour Welfare Fund (Gujarat) Rules, 1962', '10 or more employees'],
  'Haryana': ['Punjab Labour Welfare Fund Act, 1965 (as applied to Haryana)', 'Punjab Labour Welfare Fund Rules, 1966', '10 or more employees'],
  'Karnataka': ['Karnataka Labour Welfare Fund Act, 1965', 'Karnataka Labour Welfare Fund Rules, 1968', '10 or more employees'],
  'Kerala': ['Kerala Shops and Commercial Establishments Workers Welfare Fund Act, 2006', 'Kerala Shops and Commercial Establishments Workers Welfare Fund Scheme, 2007', '1 or more employees'],
  'Madhya Pradesh': ['Madhya Pradesh Shram Kalyan Nidhi Adhiniyam, 1982', 'Madhya Pradesh Shram Kalyan Nidhi Rules, 1984', '1 or more employees'],
  'Maharashtra': ['Maharashtra Labour Welfare Fund Act, 1953', 'Maharashtra Labour Welfare Fund Rules, 1953', '5 or more employees'],
  'Odisha': ['Odisha Labour Welfare Fund Act, 1996', 'Odisha Labour Welfare Fund Rules, 2015', '20 or more employees'],
  'Punjab': ['Punjab Labour Welfare Fund Act, 1965', 'Punjab Labour Welfare Fund Rules, 1966', '10 or more employees'],
  'Tamil Nadu': ['Tamil Nadu Labour Welfare Fund Act, 1972', 'Tamil Nadu Labour Welfare Fund Rules, 1973', '5 or more employees'],
  'Telangana': ['Telangana Labour Welfare Fund Act, 1987', 'Telangana Labour Welfare Fund Rules, 1988', '20 or more employees'],
  'West Bengal': ['West Bengal Labour Welfare Fund Act, 1974', 'West Bengal Labour Welfare Fund Rules, 1976', '10 or more employees']
};
/* only links that opened when checked on 23 December 2026 */
const SITE = {
  'Delhi': 'https://labour.delhi.gov.in/', 'Goa': 'https://labour.goa.gov.in/', 'Gujarat': 'https://glwb.gujarat.gov.in/',
  'Haryana': 'https://hrylabour.gov.in/', 'Karnataka': 'https://klwb.karnataka.gov.in/', 'Kerala': 'https://peedika.kerala.gov.in/',
  'Maharashtra': 'https://public.mlwb.in/', 'Punjab': 'https://pblabour.gov.in/', 'Tamil Nadu': 'https://lwb.tn.gov.in/',
  'Telangana': 'https://labour.telangana.gov.in/', 'West Bengal': 'https://wblwb.org/'
};
const CAUTION = {
  'Goa': 'Published sources differ on the last date of payment. Please confirm before relying on it.',
  'West Bengal': 'A 2023 amendment raises the wage limit for supervisors from ₹1,600 to ₹10,000 a month. We could not confirm the date it came into force. Please confirm before relying on either limit.'
};

const slug = s => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const esc = s => String(s).replace(/&(?!amp;)/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const states = Object.keys(DATA).filter(k => DATA[k].applicable).sort();
const none = Object.keys(DATA).filter(k => !DATA[k].applicable).sort();
states.forEach(s => { if (!LAW[s]) throw new Error('No law entry for ' + s); });
const freq = s => DATA[s].periodicity.startsWith('Monthly deduction') ? 'Monthly, paid half-yearly' : DATA[s].periodicity;
const group = s => /^Monthly/.test(DATA[s].periodicity) ? 'Monthly' : DATA[s].periodicity;
const amounts = (s, k) => [...new Set(DATA[s].contributions.map(c => c[k]))].join(' / ');
const dates = (s, k) => DATA[s].contributions.map(c => c[k]).join(', ');

const crumbs = [['Home', '/'], ['Knowledge Hub', '/knowledge'], ['Labour Welfare Fund', BASE]];
const switcher = current => `<nav class="rg-states" aria-label="LWF states">${states.map(s => `<a href="${BASE}${slug(s)}/"${s === current ? ' aria-current="page"' : ''}>${esc(s)}</a>`).join('')}</nav>`;

/* ---------- hub ---------- */
page({
  path: BASE,
  title: 'Labour Welfare Fund (LWF) State-wise Rates and Due Dates | LEAP',
  desc: 'Which states levy Labour Welfare Fund and which do not, with employee and employer contribution, due dates and the governing Act for each.',
  crumbs,
  head: `    <h1>Labour Welfare Fund: <span style="white-space:nowrap">State-wise</span> Rates and Due Dates</h1>
    <p>First check whether your state levies LWF. Then see the contribution and due dates, or open the state for its Act, Rules and coverage.</p>
    <div class="rg-updated">Last updated 31 December 2026</div>`,
  body: `    <div class="rg-split">
      <section class="rg-panel rg-yes" aria-labelledby="lw-yes">
        <h2 id="lw-yes">LWF applicable <b>${states.length}</b></h2>
        <ul>${states.map(s => `<li><a href="${BASE}${slug(s)}/">${esc(s)}</a></li>`).join('')}</ul>
      </section>
      <section class="rg-panel rg-no" aria-labelledby="lw-no">
        <h2 id="lw-no">LWF not applicable <b>${none.length}</b></h2>
        <ul>${none.map(s => `<li>${esc(s)}</li>`).join('')}</ul>
      </section>
    </div>
    <p class="rg-plain">Dadra and Nagar Haveli and Daman and Diu has a Labour Welfare Fund Act, 1986, but we could not confirm a rate in force. A Regulation published on 9 December 2026 repeals the Act from a date still to be notified. Check with the local labour office.</p>
    <h2 class="rg-h2" id="rates">Rates and due dates in applicable states</h2>
    <div class="rg-tabs" id="lw-tabs" role="group" aria-label="Filter by frequency">
      <button type="button" data-f="" aria-pressed="true">All <b>${states.length}</b></button>
      ${['Monthly', 'Half-Yearly', 'Annual'].map(g => `<button type="button" data-f="${g}" aria-pressed="false">${g} <b>${states.filter(s => group(s) === g).length}</b></button>`).join('\n      ')}
    </div>
    <div class="rg-scroll"><table class="rg-grid">
      <thead><tr><th>State and governing Act</th><th>Frequency</th><th>Employee</th><th>Employer</th><th>Deduct on</th><th>Pay by</th></tr></thead>
      <tbody id="lw-body">
${states.map(s => `        <tr data-group="${group(s)}"><th scope="row"><a href="${BASE}${slug(s)}/">${esc(s)}</a><small>${esc(LAW[s][0])}</small></th><td>${freq(s)}</td><td>${amounts(s, 'empContrib')}</td><td>${amounts(s, 'emplrContrib')}</td><td>${dates(s, 'deductionDate')}</td><td>${dates(s, 'submissionDate')}</td></tr>`).join('\n')}
      </tbody>
    </table></div>
    <p class="rg-note"><strong>Before you act:</strong> amounts are per employee, per contribution period. Check the Act, Rules and latest notification of the state. Coverage also depends on the type of establishment and the employee's role and wages.</p>
    <p class="rg-plain"><a href="/blog/lwf-deduction-state-wise/">How to deduct LWF in salary: new joiners, exits and missed deductions</a></p>`,
  script: `<script>
(function () {
  const tabs = document.getElementById('lw-tabs');
  tabs.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    document.querySelectorAll('#lw-body tr').forEach(r => { r.hidden = !!b.dataset.f && r.dataset.group !== b.dataset.f; });
    tabs.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b));
  });
})();
</script>
`
});

/* ---------- one page per state ---------- */
states.forEach(s => {
  const d = DATA[s], [act, rules, size] = LAW[s], path = BASE + slug(s) + '/';
  const first = d.contributions[0];
  page({
    path,
    title: SEO[s] ? SEO[s][0] : `${s} Labour Welfare Fund: Rates, Due Dates and Act | LEAP`,
    desc: SEO[s] ? SEO[s][1] : `${s} LWF: employee ${amounts(s, 'empContrib')}, employer ${amounts(s, 'emplrContrib')}, ${freq(s).toLowerCase()}. Due dates, exclusions and the governing Act and Rules.`,
    crumbs: crumbs.concat([[s, path]]),
    head: `    <h1>${esc(s)} Labour Welfare Fund</h1>
    <p>Contribution, due dates, coverage and legal basis.</p>
    <dl class="rg-stats"><div><dt>Employee</dt><dd>${amounts(s, 'empContrib')}</dd></div><div><dt>Employer</dt><dd>${amounts(s, 'emplrContrib')}</dd></div><div><dt>Frequency</dt><dd>${freq(s)}</dd></div><div><dt>Last updated</dt><dd>${UPDATED_STATE[s] || UPDATED}</dd></div></dl>`,
    body: `    ${switcher(s)}
    <h2 class="rg-h2">The law that applies</h2>
    <div class="rg-scroll"><table class="rg-grid rg-kv"><tbody>
      <tr><th scope="row">Act</th><td>${esc(act)}</td></tr>
      <tr><th scope="row">Rules or Scheme</th><td>${esc(rules)}</td></tr>
      <tr><th scope="row">Establishments covered</th><td>${esc(size)}</td></tr>
      <tr><th scope="row">Employee coverage and exclusions</th><td>${esc(d.exclusions)}</td></tr>
      <tr><th scope="row">Frequency</th><td>${freq(s)}</td></tr>
${SITE[s] ? `      <tr><th scope="row">Official website</th><td><a href="${SITE[s]}" target="_blank" rel="noopener">${SITE[s].replace(/^https?:\/\//, '').replace(/\/.*$/, '')}</a></td></tr>
` : ''}    </tbody></table></div>
    <h2 class="rg-h2">Contribution and due dates</h2>
    <div class="rg-scroll"><table class="rg-grid">
      <thead><tr><th>Period</th><th>Employee</th><th>Employer</th><th>Total</th><th>Deduct on</th><th>Pay by</th></tr></thead>
      <tbody>
${d.contributions.map(c => `        <tr><th scope="row">${c.period}</th><td>${c.empContrib}</td><td>${c.emplrContrib}</td><td>${c.total}</td><td>${c.deductionDate}</td><td>${c.submissionDate}</td></tr>`).join('\n')}
      </tbody>
    </table></div>
${d.notes ? `    <h2 class="rg-h2">Notification reference</h2>
    <p class="rg-plain">${d.notes}</p>
` : ''}${CAUTION[s] ? `    <p class="rg-caution">${esc(CAUTION[s])}</p>
` : ''}    <h2 class="rg-h2">What the employer does</h2>
    <ol class="rg-steps">
      <li>Check that the establishment and each employee are covered.</li>
      <li>Deduct the employee share of ${amounts(s, 'empContrib')} on the deduction date: ${dates(s, 'deductionDate')}.</li>
      <li>Add the employer share of ${amounts(s, 'emplrContrib')} for each covered employee.</li>
      <li>Pay both shares to the state welfare board or fund by ${dates(s, 'submissionDate')}, with the prescribed statement.</li>
    </ol>
    <p class="rg-plain"><a href="${BASE}">All states</a> · <a href="/knowledge/compliance-calendar/">Compliance calendar</a> · <a href="/contact">Ask LEAP to handle LWF for you</a></p>
    <p class="rg-note"><strong>Before you act:</strong> confirm the position against the Act, Rules and latest notification in the official gazette.</p>`
  });
});

/* ---------- tables inside the LWF deduction article ---------- */
const ART = 'blog/lwf-deduction-state-wise/index.html';
if (fs.existsSync(ART)) {
  let a = fs.readFileSync(ART, 'utf8');
  const eol = /\r\n/.test(a) ? '\r\n' : '\n';
  const day = d => d.replace(/(\d+)(st|nd|rd|th)/g, '$1').replace('January', 'Jan');
  const last = s => DATA[s].contributions[DATA[s].contributions.length - 1];
  const link = s => `<a href="${BASE}${slug(s)}/">${esc(s)}</a>`;
  /* section on contribution, only where checked in the Act text (31 December 2026) */
  const SEC = { 'Andhra Pradesh': '10', 'Chhattisgarh': '9', 'Goa': '14', 'Gujarat': '6B', 'Haryana': '9A', 'Karnataka': '7A', 'Madhya Pradesh': '9', 'Maharashtra': '6BB', 'Odisha': '10', 'Punjab': '9A', 'Tamil Nadu': '15', 'Telangana': '10', 'West Bengal': '9' };
  const ref = s => LAW[s][0] + (SEC[s] ? ', section ' + SEC[s] : '');
  const cell = s => `${link(s)}<small>${esc(ref(s)).replace(/section /, 'section&nbsp;')}</small>`;
  const table = (head, rows) => `<table class="aw-t aw-rate">\n        <thead><tr>${head.map(h => `<th${h === 'Months' ? ' class="aw-mo"' : ''}>${h}</th>`).join('')}</tr></thead>\n        <tbody>\n${rows.map(r => `          <tr>${r.map((c, i) => `<td${head[i] === 'Months' ? ' class="aw-mo"' : ''}>${c}</td>`).join('')}</tr>`).join('\n')}\n        </tbody>\n      </table>`;
  const put = (k, html) => {
    const re = new RegExp(`<!-- ${k}:start -->[\\s\\S]*?<!-- ${k}:end -->`);
    if (!re.test(a)) throw new Error('Marker missing in article: ' + k);
    a = a.replace(re, () => `<!-- ${k}:start -->${html.replace(/\n/g, eol)}<!-- ${k}:end -->`);
  };
  const PAY = { Haryana: 'Every month', Kerala: '5th of every month', Punjab: '15 Oct and 15 Apr', Chandigarh: '15 Oct and 15 Apr' };
  put('lwf-dec', table(['State and Act', 'Employee', 'Employer', 'Pay by', 'Months'], states.filter(s => group(s) !== 'Monthly').map(s => [cell(s), last(s).empContrib, last(s).emplrContrib, day(last(s).submissionDate).replace(' ', '&nbsp;'), group(s) === 'Annual' ? 'Dec' : 'Jun, Dec'])));
  put('lwf-mon', table(['State and Act', 'Employee', 'Employer', 'Pay by'], states.filter(s => group(s) === 'Monthly').map(s => [cell(s), s === 'Haryana' ? '0.2% of wages, up to ' + last(s).empContrib : last(s).empContrib, s === 'Haryana' ? 'Twice that, up to ' + last(s).emplrContrib : last(s).emplrContrib, PAY[s]])));
  put('lwf-none', `<p>${none.filter(s => !s.startsWith('Dadra')).map(esc).join(', ')}.</p>`);
  const line = s => `- ${s}: employee ${last(s).empContrib}, employer ${last(s).emplrContrib}, pay by ${day(last(s).submissionDate)} (${ref(s)})`;
  put('lwf-sum', `Labour Welfare Fund: deduction in December 2026 salary (per employee)

${states.filter(s => group(s) !== 'Monthly').map(line).join('\n')}

Haryana, Punjab, Chandigarh and Kerala deduct every month.
The Maharashtra, Gujarat, Delhi and West Bengal Acts say "before" 15 January, so pay by 14 January.
Details: https://www.leapbusiness.in/blog/lwf-deduction-state-wise/`);
  fs.writeFileSync(ART, a);
}

/* Act names, shared with the compliance calendar */
fs.writeFileSync('js/lwf-law.js', 'const LWF_LAW = ' + JSON.stringify(Object.fromEntries(states.map(s => [s, LAW[s][0]]))) + ';\n');

/* ---------- sitemap ---------- */
let map = fs.readFileSync('sitemap.xml', 'utf8');
const nl = /\r\n/.test(map) ? '\r\n' : '\n';
const add = states.map(s => `  <url><loc>https://www.leapbusiness.in${BASE}${slug(s)}/</loc><changefreq>monthly</changefreq><priority>0.6</priority></url>`).filter(l => !map.includes(l.match(/<loc>.*<\/loc>/)[0]));
if (add.length) fs.writeFileSync('sitemap.xml', map.replace('</urlset>', add.join(nl) + nl + '</urlset>'));
console.log('built hub +', states.length, 'state pages; sitemap +', add.length);
