/* Builds /knowledge/professional-tax/ and one page per PT state from js/pt-data.js.
   Run after changing PT data:  node scripts/build-pt.js  */
const fs = require('fs');
const page = require('./lib-page');
const DATA = new Function(fs.readFileSync('js/pt-data.js', 'utf8') + ';return PT_DATA')();
const UPDATED = '23 December 2026';
const BASE = '/knowledge/professional-tax/';

/* [Act, Rules] */
const tax = (state, act, rules) => [`${state} Tax on Professions, Trades, Callings and Employments Act, ${act}`, `${state} Tax on Professions, Trades, Callings and Employments Rules, ${rules}`];
const taxation = (state, act, rules) => [`${state} Professions, Trades, Callings and Employments Taxation Act, ${act}`, `${state} Professions, Trades, Callings and Employments Taxation Rules, ${rules}`];
const LAW = {
  'Andhra Pradesh': tax('Andhra Pradesh', 1987, 1987),
  'Assam': taxation('Assam', 1947, 1947),
  'Bihar': [tax('Bihar', 2011, 2011)[0], 'Bihar Professional Tax Rules, 2011'],
  'Gujarat': ['Gujarat Panchayats, Municipal Corporations and State Tax on Professions, Traders, Callings and Employments Act, 1976', 'Gujarat State Tax on Professions, Traders, Callings and Employments Rules, 1976'],
  'Jharkhand': ['Jharkhand Tax on Professions, Trades, Callings and Employments Act, 2011', 'Jharkhand State Tax on Professions, Trades, Callings and Employments Rules, 2012'],
  'Karnataka': tax('Karnataka', 1976, 1976),
  'Kerala': ['Kerala Panchayat Raj Act, 1994 and Kerala Municipality Act, 1994', 'Kerala Panchayat Raj (Profession Tax) Rules, 1996 and the municipal profession tax rules'],
  'Madhya Pradesh': ['Madhya Pradesh Vritti Kar Adhiniyam, 1995', 'Madhya Pradesh Vritti Kar Niyam, 1995'],
  'Maharashtra': tax('Maharashtra State', 1975, 1975),
  'Manipur': taxation('Manipur', 1981, 1982),
  'Meghalaya': taxation('Meghalaya', 1947, 1947),
  'Mizoram': taxation('Mizoram', 1995, 1996),
  'Nagaland': taxation('Nagaland', 1968, 1970),
  'Puducherry': ['Puducherry Village and Commune Panchayats Act, 1973 and Puducherry Municipalities Act, 1973', 'Profession Tax Rules, 1976 under both Acts'],
  'Punjab': ['Punjab State Development Tax Act, 2018', 'Punjab State Development Tax Rules, 2018'],
  'Sikkim': tax('Sikkim', 2006, 2006),
  'Tamil Nadu': ['Tamil Nadu Municipal Laws (Second Amendment) Act, 1998', 'Tamil Nadu Professional Tax Rules, 1999'],
  'Telangana': tax('Telangana', 1987, 1987),
  'Tripura': taxation('Tripura', 1997, 1998),
  'West Bengal': tax('West Bengal State', 1979, 1979)
};
/* States and UTs without PT that the calculator data does not list */
const ALSO_NONE = ['Andaman & Nicobar', 'Chhattisgarh', 'Dadra, Nagar Haveli, Daman & Diu', 'Goa', 'Himachal Pradesh', 'Jammu & Kashmir', 'Ladakh', 'Lakshadweep'];
const CAUTION = {
  'Meghalaya': 'Published sources differ on the amounts for annual income from ₹1,00,001 to ₹2,00,000. Please confirm before relying on them.',
  'Mizoram': 'Published sources differ on the amount for monthly income from ₹15,001 to ₹20,000. Please confirm before relying on it.',
  'Karnataka': 'Published sources differ on the due date of the annual return. Please confirm before relying on it.',
  'West Bengal': 'Published sources differ on the due date of the annual return. Please confirm before relying on it.'
};

const slug = s => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const esc = s => String(s).replace(/&(?!amp;)/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const states = Object.keys(DATA).filter(k => DATA[k].applicable).sort();
const none = Object.keys(DATA).filter(k => !DATA[k].applicable).concat(ALSO_NONE).sort();
states.forEach(s => { if (!LAW[s]) throw new Error('No law entry for ' + s); });
if (states.length + none.length !== 36) throw new Error('Expected 36 states and UTs, got ' + (states.length + none.length));

const inr = n => '₹' + n.toLocaleString('en-IN');
const PER = { monthly: 'a month', halfyearly: 'a half-year', annual: 'a year' };
function threshold(s) {
  const c = DATA[s].calc;
  if (c.gender) return `Men ${inr(c.slabsMale[0][0])}, women ${inr(c.slabsFemale[0][0])} ${PER[c.basis]}`;
  return `${inr(c.slabs[0][0])} ${PER[c.basis]}`;
}
const group = s => ({ Monthly: 'Monthly', Quarterly: 'Quarterly' }[DATA[s].empPeriodicity] || 'Half-yearly or annual');
const nil = v => (!v || v === '—' ? 'Not listed' : v);

const crumbs = [['Home', '/'], ['Knowledge Hub', '/knowledge'], ['Professional Tax', BASE]];
const switcher = current => `<nav class="rg-states" aria-label="Professional Tax states">${states.map(s => `<a href="${BASE}${slug(s)}/"${s === current ? ' aria-current="page"' : ''}>${esc(s)}</a>`).join('')}</nav>`;

/* ---------- hub ---------- */
page({
  path: BASE,
  title: 'Professional Tax Slab Rates State-wise and Due Dates | LEAP',
  desc: 'Which states levy Professional Tax and which do not, with salary slabs, payment due dates, registration and the governing Act for each.',
  crumbs,
  head: `    <h1>Professional Tax: <span style="white-space:nowrap">State-wise</span> Slabs and Due Dates</h1>
    <p>First check whether your state levies Professional Tax. Then see where the tax starts and when to pay, or open the state for its slabs, Act and Rules.</p>
    <div class="rg-updated">Last updated ${UPDATED}</div>`,
  body: `    <div class="rg-split">
      <section class="rg-panel rg-yes" aria-labelledby="pt-yes">
        <h2 id="pt-yes">PT applicable <b>${states.length}</b></h2>
        <ul>${states.map(s => `<li><a href="${BASE}${slug(s)}/">${esc(s)}</a></li>`).join('')}</ul>
      </section>
      <section class="rg-panel rg-no" aria-labelledby="pt-no">
        <h2 id="pt-no">PT not applicable <b>${none.length}</b></h2>
        <ul>${none.map(s => `<li>${esc(s)}</li>`).join('')}</ul>
      </section>
    </div>
${Object.keys(DATA).filter(k => !DATA[k].applicable && DATA[k].note).map(k => `    <p class="rg-caution"><strong>${esc(k)}:</strong> ${esc(DATA[k].note)}</p>`).join('\n')}
    <h2 class="rg-h2" id="rates">Payment schedule in applicable states</h2>
    <div class="rg-tabs" id="pt-tabs" role="group" aria-label="Filter by payment frequency">
      <button type="button" data-f="" aria-pressed="true">All <b>${states.length}</b></button>
      ${['Monthly', 'Quarterly', 'Half-yearly or annual'].map(g => `<button type="button" data-f="${g}" aria-pressed="false">${g} <b>${states.filter(s => group(s) === g).length}</b></button>`).join('\n      ')}
    </div>
    <div class="rg-scroll"><table class="rg-grid">
      <thead><tr><th>State and governing Act</th><th>Frequency</th><th>No tax up to</th><th>Pay employee PT by</th><th>Return due</th></tr></thead>
      <tbody id="pt-body">
${states.map(s => `        <tr data-group="${group(s)}"><th scope="row"><a href="${BASE}${slug(s)}/">${esc(s)}</a><small>${esc(LAW[s][0])}</small></th><td>${DATA[s].empPeriodicity}</td><td>${threshold(s)}</td><td>${DATA[s].empDue}</td><td>${nil(DATA[s].returnDue)}</td></tr>`).join('\n')}
      </tbody>
    </table></div>
    <p class="rg-plain" style="margin-top:14px"><a href="/calculators/professional-tax/">Calculate PT for a salary</a></p>
    <p class="rg-note"><strong>Before you act:</strong> check the Act, Rules and latest notification of the state. In some states local bodies notify their own rates or due dates.</p>`,
  script: `<script>
(function () {
  const tabs = document.getElementById('pt-tabs');
  tabs.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    document.querySelectorAll('#pt-body tr').forEach(r => { r.hidden = !!b.dataset.f && r.dataset.group !== b.dataset.f; });
    tabs.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b));
  });
})();
</script>
`
});

/* ---------- one page per state ---------- */
states.forEach(s => {
  const d = DATA[s], [act, rules] = LAW[s], path = BASE + slug(s) + '/';
  page({
    path,
    title: `${s} Professional Tax: Slab Rates, Due Dates and Act | LEAP`,
    desc: `${s} Professional Tax slabs, payment and return due dates, employer PT, registration and the governing Act and Rules.`,
    crumbs: crumbs.concat([[s, path]]),
    head: `    <h1>${esc(s)} Professional Tax</h1>
    <p>Salary slabs, due dates, registration and legal basis.</p>
    <dl class="rg-stats"><div><dt>No tax up to</dt><dd>${threshold(s)}</dd></div><div><dt>Frequency</dt><dd>${d.empPeriodicity}</dd></div><div><dt>Last updated</dt><dd>${UPDATED}</dd></div></dl>`,
    body: `    ${switcher(s)}
    <h2 class="rg-h2">Salary slabs for employees</h2>
    <p class="rg-plain">${d.slabNote}.</p>
    <div class="rg-scroll"><table class="rg-grid">
      <thead><tr>${d.slabCols.slice(1).map(c => `<th>${c}</th>`).join('')}</tr></thead>
      <tbody>
${d.slabs.map(r => `        <tr>${r.slice(1).map(c => `<td>${c}</td>`).join('')}</tr>`).join('\n')}
      </tbody>
    </table></div>
${d.note ? `    <h2 class="rg-h2">Notification reference</h2>
    <p class="rg-plain">${d.note}</p>
` : ''}${d.dueNote ? `    <p class="rg-plain">${d.dueNote}</p>
` : ''}${CAUTION[s] ? `    <p class="rg-caution">${esc(CAUTION[s])}</p>
` : ''}    <h2 class="rg-h2">Due dates and employer PT</h2>
    <div class="rg-scroll"><table class="rg-grid rg-kv"><tbody>
      <tr><th scope="row">Pay employee PT by</th><td>${d.empDue}</td></tr>
      <tr><th scope="row">Return due</th><td>${nil(d.returnDue)}</td></tr>
      <tr><th scope="row">Employer PT amount</th><td>${d.employerAmt}</td></tr>
      <tr><th scope="row">Employer PT due</th><td>${d.employerDue}</td></tr>
      <tr><th scope="row">Payment mode</th><td>${d.remittance}</td></tr>
      <tr><th scope="row">Return mode</th><td>${d.returnMode}</td></tr>
    </tbody></table></div>
    <h2 class="rg-h2">Law and registration</h2>
    <div class="rg-scroll"><table class="rg-grid rg-kv"><tbody>
      <tr><th scope="row">Act</th><td>${esc(act)}</td></tr>
      <tr><th scope="row">Rules</th><td>${esc(rules)}</td></tr>
      <tr><th scope="row">Registration certificate (RC)</th><td>${d.rc}</td></tr>
      <tr><th scope="row">Enrolment certificate (EC)</th><td>${d.ec}</td></tr>
    </tbody></table></div>
    <p class="rg-plain" style="margin-top:14px"><a href="${BASE}">All states</a> · <a href="/calculators/professional-tax/">PT calculator</a> · <a href="/contact">Ask LEAP to handle PT for you</a></p>
    <p class="rg-note"><strong>Before you act:</strong> confirm the position against the Act, Rules and latest notification in the official gazette.</p>`
  });
});

/* Act names, shared with the compliance calendar */
fs.writeFileSync('js/pt-law.js', 'const PT_LAW = ' + JSON.stringify(Object.fromEntries(states.map(s => [s, LAW[s][0]]))) + ';\n');

/* ---------- sitemap ---------- */
let map = fs.readFileSync('sitemap.xml', 'utf8');
const nl = /\r\n/.test(map) ? '\r\n' : '\n';
const add = states.map(s => `  <url><loc>https://www.leapbusiness.in${BASE}${slug(s)}/</loc><changefreq>monthly</changefreq><priority>0.6</priority></url>`).filter(l => !map.includes(l.match(/<loc>.*<\/loc>/)[0]));
if (add.length) fs.writeFileSync('sitemap.xml', map.replace('</urlset>', add.join(nl) + nl + '</urlset>'));
console.log('built hub +', states.length, 'state pages; sitemap +', add.length);
