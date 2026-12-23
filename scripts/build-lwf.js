/* Builds /knowledge/labour-welfare-fund/ and one page per LWF state from js/lwf-data.js.
   Run after changing LWF data:  node scripts/build-lwf.js  */
const fs = require('fs');
const DATA = new Function(fs.readFileSync('js/lwf-data.js', 'utf8') + ';return LWF_DATA')();
const UPDATED = '23 December 2026';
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
  'Goa': 'Published sources differ on the wage limit for supervisory staff and on the last date of payment. Please confirm before relying on them.',
  'Gujarat': 'Published sources differ on the wage limit for supervisory staff (₹2,500 or ₹3,500). Please confirm before relying on it.'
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

function page({ path, title, desc, crumbs, head, body, script }) {
  const ld = { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: crumbs.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c[0], item: 'https://www.leapbusiness.in' + c[1] })) };
  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <script async src="https://www.googletagmanager.com/gtag/js?id=G-MVF2MKYVWJ"></script>
  <script>
    window.dataLayer = window.dataLayer || [];
    function gtag(){dataLayer.push(arguments);}
    gtag('js', new Date());
    gtag('config', 'G-MVF2MKYVWJ');
  </script>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(desc)}" />
  <meta property="og:title" content="${esc(title)}" />
  <meta property="og:description" content="${esc(desc)}" />
  <meta property="og:type" content="website" />
  <meta property="og:url" content="https://www.leapbusiness.in${path}" />
  <meta property="og:site_name" content="LEAP Business Solutions" />
  <meta property="og:image" content="https://www.leapbusiness.in/assets/og-image.jpg" />
  <meta name="twitter:card" content="summary_large_image" />
  <link rel="canonical" href="https://www.leapbusiness.in${path}" />
  <link rel="icon" href="/assets/favicon.png?v=2" type="image/png" />
  <link rel="apple-touch-icon" href="/assets/apple-touch-icon.png" />
  <link rel="stylesheet" href="/css/style.css?v=16" />
  <link rel="stylesheet" href="/css/register.css?v=2" />
  <script type="application/ld+json">${JSON.stringify(ld)}</script>
</head>
<body>
<div id="navbar-placeholder"></div>

<header class="rg-head">
  <div class="container">
    <div class="rg-crumb">${crumbs.slice(0, -1).map(c => `<a href="${c[1]}">${esc(c[0])}</a> / `).join('')}<span>${esc(crumbs[crumbs.length - 1][0])}</span></div>
${head}
  </div>
</header>

<main class="rg-main">
  <div class="container">
${body}
  </div>
</main>

<div id="footer-placeholder"></div>
<div id="whatsapp-placeholder"></div>
<script src="/js/components.js?v=25"></script>
<script>renderNavbar('resources');renderFooter();renderWhatsApp();</script>
<script src="/js/main.js?v=11"></script>
${script || ''}</body>
</html>
`;
  const dir = path.slice(1);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(dir + 'index.html', html);
}

const crumbs = [['Home', '/'], ['Knowledge Hub', '/knowledge.html'], ['Labour Welfare Fund', BASE]];
const switcher = current => `<label class="rg-field rg-switch"><span>Go to state</span><select onchange="if(this.value)location.href=this.value"><option value="">Select a state</option>${states.map(s => `<option value="${BASE}${slug(s)}/"${s === current ? ' selected' : ''}>${esc(s)}</option>`).join('')}</select></label>`;

/* ---------- hub ---------- */
page({
  path: BASE,
  title: 'Labour Welfare Fund (LWF) State-wise Rates and Due Dates | LEAP',
  desc: 'State-wise Labour Welfare Fund: employee and employer contribution, due dates, applicability and the governing Act for 16 states and UTs.',
  crumbs,
  head: `    <h1>Labour Welfare Fund: State-wise Register</h1>
    <p>Contribution, due dates and the governing law for every state and Union Territory that levies LWF. Open a state for its Act, Rules and notification references.</p>
    <dl class="rg-stats"><div><dt>States and UTs with LWF</dt><dd>${states.length}</dd></div><div><dt>Without LWF</dt><dd>${none.length}</dd></div><div><dt>Last updated</dt><dd>${UPDATED}</dd></div></dl>`,
  body: `    <div class="rg-tabs" id="lw-tabs" role="group" aria-label="Filter by frequency">
      <button type="button" data-f="" aria-pressed="true">All <b>${states.length}</b></button>
      ${['Monthly', 'Half-Yearly', 'Annual'].map(g => `<button type="button" data-f="${g}" aria-pressed="false">${g} <b>${states.filter(s => group(s) === g).length}</b></button>`).join('\n      ')}
    </div>
    <div class="rg-bar">
      <label class="rg-field rg-grow"><span>Search</span><input type="search" id="lw-q" placeholder="State or Act" autocomplete="off" /></label>
      ${switcher('')}
    </div>
    <div class="rg-count" id="lw-count" aria-live="polite">Showing ${states.length} states and UTs. Amounts are per employee, per contribution period.</div>
    <div class="rg-scroll"><table class="rg-grid">
      <thead><tr><th>State and governing Act</th><th>Frequency</th><th>Employee</th><th>Employer</th><th>Deduct on</th><th>Pay by</th></tr></thead>
      <tbody id="lw-body">
${states.map(s => `        <tr data-group="${group(s)}"><th scope="row"><a href="${BASE}${slug(s)}/">${esc(s)}</a><small>${esc(LAW[s][0])}</small></th><td>${freq(s)}</td><td>${amounts(s, 'empContrib')}</td><td>${amounts(s, 'emplrContrib')}</td><td>${dates(s, 'deductionDate')}</td><td>${dates(s, 'submissionDate')}</td></tr>`).join('\n')}
      </tbody>
    </table></div>
    <h2 class="rg-h2">No Labour Welfare Fund</h2>
    <p class="rg-plain">${none.map(esc).join(', ')}.</p>
    <p class="rg-note"><strong>Before you act:</strong> check the Act, Rules and latest notification of the state. Applicability also depends on the type of establishment and the employee's role and wages.</p>`,
  script: `<script>
(function () {
  let f = '';
  const q = document.getElementById('lw-q'), rows = [...document.querySelectorAll('#lw-body tr')];
  function apply() {
    const t = q.value.trim().toLowerCase(); let n = 0;
    rows.forEach(r => {
      const ok = (!f || r.dataset.group === f) && r.querySelector('th').textContent.toLowerCase().includes(t);
      r.hidden = !ok; if (ok) n++;
    });
    document.getElementById('lw-count').textContent = 'Showing ' + n + ' states and UTs. Amounts are per employee, per contribution period.';
  }
  document.getElementById('lw-tabs').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    f = b.dataset.f;
    document.querySelectorAll('#lw-tabs button').forEach(x => x.setAttribute('aria-pressed', x === b));
    apply();
  });
  q.addEventListener('input', apply);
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
    title: `${s} Labour Welfare Fund: Rates, Due Dates and Act | LEAP`,
    desc: `${s} LWF: employee ${amounts(s, 'empContrib')}, employer ${amounts(s, 'emplrContrib')}, ${freq(s).toLowerCase()}. Due dates, exclusions and the governing Act and Rules.`,
    crumbs: crumbs.concat([[s, path]]),
    head: `    <h1>${esc(s)} Labour Welfare Fund</h1>
    <p>Contribution, due dates, coverage and legal basis.</p>
    <dl class="rg-stats"><div><dt>Employee</dt><dd>${amounts(s, 'empContrib')}</dd></div><div><dt>Employer</dt><dd>${amounts(s, 'emplrContrib')}</dd></div><div><dt>Frequency</dt><dd>${freq(s)}</dd></div><div><dt>Last updated</dt><dd>${UPDATED}</dd></div></dl>`,
    body: `    <div class="rg-bar">${switcher(s)}</div>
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
    <p class="rg-plain"><a href="${BASE}">All states</a> · <a href="/knowledge/compliance-calendar/">Compliance calendar</a> · <a href="/contact.html">Ask LEAP to handle LWF for you</a></p>
    <p class="rg-note"><strong>Before you act:</strong> confirm the position against the Act, Rules and latest notification in the official gazette.</p>`
  });
});

/* ---------- sitemap ---------- */
let map = fs.readFileSync('sitemap.xml', 'utf8');
const nl = /\r\n/.test(map) ? '\r\n' : '\n';
const add = states.map(s => `  <url><loc>https://www.leapbusiness.in${BASE}${slug(s)}/</loc><changefreq>monthly</changefreq><priority>0.6</priority></url>`).filter(l => !map.includes(l.match(/<loc>.*<\/loc>/)[0]));
if (add.length) fs.writeFileSync('sitemap.xml', map.replace('</urlset>', add.join(nl) + nl + '</urlset>'));
console.log('built hub +', states.length, 'state pages; sitemap +', add.length);
