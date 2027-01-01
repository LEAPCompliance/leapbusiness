/* Builds one page per notification (/notifications/<slug>/), the rows of /notifications/ and the sitemap entries
   from js/notifications-data.js. Run after changing the data:
     python scripts/notification-previews.py
     node scripts/build-notifications.js  */
const fs = require('fs');
const page = require('./lib-page');
const N = new Function(fs.readFileSync('js/notifications-data.js', 'utf8') + ';return NOTIFICATIONS')();
const { HOL, LAW, holidayType, holidayRemark } = new Function(fs.readFileSync('js/holidays-2027-data.js', 'utf8') + ';return { HOL: HOLIDAYS_2027, LAW: HOLIDAY_LAW, holidayType, holidayRemark }')();
const PRE = JSON.parse(fs.readFileSync('scripts/notification-previews.json', 'utf8'));
const SITE = 'https://www.leapbusiness.in', BASE = '/notifications/', FIRST = '2026-12-24';
const M = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const DAY = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const fmt = (iso, long) => { const [y, m, d] = iso.split('-').map(Number); return d + ' ' + (long ? M[m - 1] : M[m - 1].slice(0, 3)) + ' ' + y; };
const docsOf = n => n.downloads || (n.downloadUrl ? [{ url: n.downloadUrl, label: 'Notification' }] : []);
const isDraft = n => /^Draft:/i.test(n.title);
const url = n => BASE + n.slug + '/';
const cut = (s, max) => s.length <= max ? s : s.slice(0, s.lastIndexOf(' ', max - 1)).replace(/[,;:.]$/, '') + '…';
const mb = b => b > 1e6 ? (b / 1048576).toFixed(1) + ' MB' : Math.round(b / 1024) + ' KB';
/* entries whose full holiday table is shown on the page */
const TABLE = { 'uttarakhand-public-holidays-2027': 'Uttarakhand', 'madhya-pradesh-public-holidays-2027': 'Madhya Pradesh', 'andhra-pradesh-public-holidays-2027': 'Andhra Pradesh', 'uttar-pradesh-public-holidays-2027': 'Uttar Pradesh', 'tripura-industrial-undertakings-holidays-2027': 'Tripura', 'jammu-kashmir-public-holidays-2027': 'Jammu and Kashmir', 'andaman-nicobar-public-holidays-2027': 'Andaman and Nicobar Islands', 'maharashtra-public-holidays-2027': 'Maharashtra', 'jharkhand-public-holidays-2027': 'Jharkhand' };

/* LEAP service shown on each notification page, by topic: link, line, button */
const PFESIC = ['/pf-esic-compliance', 'LEAP handles PF and ESIC returns, challans, corrections and notice replies for companies, every month.', 'PF and ESIC compliance'];
const MONTHLY = ['/payroll-compliance', 'LEAP handles monthly PF, ESIC, Professional Tax and Labour Welfare Fund work for companies in every state.', 'Statutory payroll compliance'];
const ESTAB = ['/establishment-compliance', 'LEAP looks after registers, returns, notices and licences for offices, shops and factories.', 'Establishment compliance'];
const AUDIT = ['/audit-inspection', 'LEAP checks your records against the law and supports you when an inspector calls or a notice comes.', 'Labour law audit and inspection'];
const SERVICE = { 'Holidays': ESTAB, 'PF / EPFO': PFESIC, 'EPS / Pension': PFESIC, 'ESIC': PFESIC, 'LWF': MONTHLY, 'Professional Tax': MONTHLY, 'Minimum Wages': MONTHLY, 'Labour Codes': AUDIT, 'Inspections': AUDIT, 'Apprenticeship': ESTAB, 'Shops & Establishments': ['/registrations', 'LEAP handles shop, factory, PF, ESIC and other labour law registrations.', 'Registrations and licences'], 'POSH': ['/posh-compliance', 'LEAP sets up the Internal Committee, policy, training and annual report for employers.', 'POSH compliance'] };
const service = n => {
  const v = SERVICE[n.tag];
  if (!v) throw new Error('No service page set for topic: ' + n.tag);
  return `    <div class="nt-help" style="max-width:720px"><strong>Want someone to handle this for you?</strong><p>${v[1]}</p><a class="btn btn-primary" href="${v[0]}">${v[2]}</a></div>\n`;
};

const slugs = N.map(n => n.slug);
N.forEach(n => {
  if (!/^[a-z0-9-]+$/.test(n.slug || '')) throw new Error('Slug missing or wrong: ' + n.title);
  docsOf(n).forEach(d => { if (!PRE[d.url]) throw new Error('Run notification-previews.py first: ' + d.url); });
});
if (new Set(slugs).size !== slugs.length) throw new Error('Two entries share a slug');
const items = N.slice().sort((a, b) => b.releasedDate.localeCompare(a.releasedDate));

function holidayTable(state) {
  const h = HOL[state];
  return `    <h2 class="rg-h2">${state} holiday list 2027</h2>
    <div class="rg-scroll"><table class="rg-grid"><thead><tr><th>Date</th><th>Day</th><th>Holiday</th><th>Type</th><th>Remarks</th></tr></thead><tbody>
${h.days.map(x => `      <tr><td>${x[1]} ${M[x[0] - 1]} 2027</td><td>${DAY[new Date(2027, x[0] - 1, x[1]).getDay()]}</td><td>${esc(x[2])}</td><td>${holidayType(x, state)}</td><td>${holidayRemark(x, state) || '-'}</td></tr>`).join('\n')}
    </tbody></table></div>
`;
}

/* Fuller layout for a state list (entry has a `list` block): PDF button and table first, then the answers people search for */
function listBody(n) {
  const state = TABLE[n.slug], h = HOL[state], L = n.list, law = LAW[state], d = docsOf(n)[0], i = PRE[d.url];
  if (L.mr.length !== h.days.length) throw new Error('Marathi names do not match the list: ' + n.slug);
  const fixed = law.dates.map(k => { const [m, x] = k.split('-').map(Number); return x + ' ' + M[m - 1]; });
  const h2 = (t, a) => `    <h2 class="rg-h2"${a || ''}>${esc(t)}</h2>\n`, p = (t, a) => `    <p class="rg-plain"${a || ''} style="max-width:720px">${esc(t)}</p>\n`;
  const ul = a => `    <ul class="nt-list">\n${a.map(x => `      <li>${esc(x)}</li>`).join('\n')}\n    </ul>\n`;
  return `    <p style="display:flex;flex-wrap:wrap;gap:12px;margin:18px 0 0"><a class="btn btn-primary" href="${d.url}" target="_blank" rel="noopener">Official PDF (${i.pages} pages, ${mb(i.bytes)})</a><a class="btn btn-outline-dark" href="${n.link}">All states 2027</a></p>
` + h2(state + ' public holidays 2027: full list') + `    <div class="rg-scroll"><table class="rg-grid"><thead><tr><th>Date</th><th>Day</th><th>Holiday</th><th>मराठी नाव</th><th>For</th></tr></thead><tbody>
${h.days.map((x, k) => `      <tr><td style="white-space:nowrap">${x[1]} ${M[x[0] - 1]} 2027</td><td>${DAY[new Date(2027, x[0] - 1, x[1]).getDay()]}</td><td>${esc(x[2])}</td><td lang="mr">${esc(L.mr[k])}</td><td>${x[3] === 'B' ? 'Banks only' : 'All'}</td></tr>`).join('\n')}
    </tbody></table></div>
` + h2('Points to note') + ul(n.points)
    + h2('Do private companies have to give all these holidays?')
    + p(`No. This list is for Government offices and is used by banks. For a private shop or office with 20 or more workers, the ${law.act} asks for ${law.total} holidays a year:`)
    + ul([`Fixed days: ${fixed.slice(0, -1).join(', ')} and ${fixed[fixed.length - 1]}.`, `${law.more.charAt(0).toUpperCase() + law.more.slice(1)}. You can choose them from the list above.`, `If someone works on a holiday: ${law.work.charAt(0).toLowerCase() + law.work.slice(1)}`])
    + p('Have a factory, or fewer than 20 workers? Ask us which rule applies to you.')
    + service(n)
    + h2('Long weekends in ' + state + ' in 2027') + `    <div class="rg-scroll" style="margin:12px 0"><table class="rg-grid rg-kv"><tbody>
${L.weekends.map(r => `      <tr><th scope="row">${esc(r[0])}</th><td>${esc(r[1])}</td></tr>`).join('\n')}
    </tbody></table></div>
` + p(L.weekendNote)
    + h2('Common questions') + L.faq.map(q => `    <h3 style="font-size:16px;margin:18px 0 4px;color:var(--primary)">${esc(q[0])}</h3>\n` + p(q[1])).join('')
    + h2(L.mrNote[0], ' lang="mr"') + p(L.mrNote[1], ' lang="mr"');
}

/* WhatsApp help line shown with every PDF; js/main.js counts the click as whatsapp_click */
const waLine = n => `<p style="flex-basis:100%;margin:0;font-size:14px">Need help with this? <a href="https://wa.me/917977213501?text=${encodeURIComponent('Hi LEAP, I need help with this: ' + n.title).replace(/'/g, '%27')}" target="_blank" rel="noopener" style="color:var(--secondary-text);font-weight:600">WhatsApp us on +91 79772 13501</a></p>`;

function preview(n) {
  const docs = docsOf(n);
  if (!docs.length) return '';
  return `    <h2 class="rg-h2">${docs.length > 1 ? 'The official documents' : 'The official document'}</h2>
` + docs.map(d => {
    const i = PRE[d.url], name = d.label || 'Official notification';
    return `    <section class="nt-doc">
      <div class="nt-doc-bar"><div><strong>${esc(name)}</strong><span>PDF, ${i.pages} page${i.pages > 1 ? 's' : ''}, ${mb(i.bytes)}</span></div><a class="btn btn-primary" href="${d.url}" target="_blank" rel="noopener">Open full PDF</a>${waLine(n)}</div>
      <div class="nt-pages">
${i.images.map(p => `        <figure><a href="${d.url}#page=${p.page}" target="_blank" rel="noopener"><img src="${p.src}" width="${p.w}" height="${p.h}" loading="lazy" alt="Page ${p.page} of ${esc(d.label ? n.title + ', ' + d.label : n.title)}" /></a><figcaption>Page ${p.page} of ${i.pages}</figcaption></figure>`).join('\n')}
      </div>
    </section>`;
  }).join('\n') + '\n';
}

items.forEach((n, i) => {
  const draft = isDraft(n), docs = docsOf(n), added = n.addedDate || FIRST;
  const eff = draft ? 'Draft, not in force' : n.effectiveDate ? fmt(n.effectiveDate, true) : 'Not stated separately';
  const related = items.filter(x => x !== n && (x.tag === n.tag || (x.region === n.region && n.region !== 'Central')))
    .sort((a, b) => (b.tag === n.tag) - (a.tag === n.tag) || b.releasedDate.localeCompare(a.releasedDate)).slice(0, 4);
  const newer = items[i - 1], older = items[i + 1];
  const img = docs.length ? PRE[docs[0].url].images[0].src : null;
  const ld = {
    '@context': 'https://schema.org', '@type': 'Article', headline: n.title, description: cut(n.excerpt, 200),
    datePublished: added, dateModified: n.updatedDate || added, mainEntityOfPage: SITE + url(n), articleSection: n.tag,
    image: SITE + (img || '/assets/og-image.jpg'),
    author: { '@type': 'Organization', name: 'LEAP Business Solutions', url: SITE + '/' },
    publisher: { '@type': 'Organization', name: 'LEAP Business Solutions', url: SITE + '/' }
  };
  page({
    path: url(n),
    title: n.seoTitle || (n.title.length > 58 ? n.title : n.title + " | LEAP"),
    desc: n.seoDesc || cut(n.excerpt, 158),
    ogType: 'article',
    crumbs: [['Home', '/'], ['Gazette Notifications', BASE], [n.title, url(n)]],
    extraHead: `  <script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>\n`,
    head: `    <h1>${esc(n.title)}</h1>
    <p class="nt-meta">${esc(n.region)} · ${esc(n.tag)} · ${n.undated ? 'Undated notice, seen ' : 'Released '}${fmt(n.releasedDate, true)}</p>`,
    body: `    <div class="nt-wrap">
    <article class="nt-main">
${draft ? '    <p class="rg-caution"><strong>This is a draft.</strong> It is not in force.</p>\n' : ''}    <p class="nt-lead">${esc(n.excerpt)}</p>
${n.answer ? `    <h2 class="rg-h2">${esc(n.answer.heading)}</h2>
    <p class="rg-plain">${esc(n.answer.intro)}</p>
    <div class="rg-scroll" style="margin:12px 0"><table class="rg-grid rg-kv"><tbody>
${n.answer.rows.map(r => `      <tr><th scope="row">${esc(r[0])}</th><td>${esc(r[1])}</td></tr>`).join('\n')}
    </tbody></table></div>
    <p class="rg-plain">${esc(n.answer.note)}</p>
` : ''}${n.list ? listBody(n) : ''}${!n.list && n.points && n.points.length ? `    <h2 class="rg-h2">Key points</h2>\n    <ul class="nt-list">\n${n.points.map(p => `      <li>${esc(p)}</li>`).join('\n')}\n    </ul>\n` : ''}${!n.list && n.todo && n.todo.length ? `    <h2 class="rg-h2">What employers should do</h2>\n    <ul class="nt-list">\n${n.todo.map(p => `      <li>${esc(p)}</li>`).join('\n')}\n    </ul>\n` : ''}${!n.list && n.link && n.link !== '/contact' ? `    <p class="nt-next"><a href="${n.link}">${esc(n.linkLabel || 'Read more')} →</a></p>\n` : ''}${!n.list && TABLE[n.slug] ? holidayTable(TABLE[n.slug]) : ''}${n.list ? '' : service(n)}${preview(n)}    <p class="rg-note"><strong>Before you act:</strong> this is LEAP's plain-language note and not the legal text. Read the document and confirm it against the official gazette for any later amendment.</p>
    </article>
    <aside class="nt-side">
      <dl class="nt-facts">
        <div><dt>Released</dt><dd>${n.undated ? 'Not dated. Seen ' : ''}${fmt(n.releasedDate, true)}</dd></div>
        <div><dt>Effective</dt><dd>${eff}</dd></div>
        <div><dt>Jurisdiction</dt><dd>${esc(n.region)}</dd></div>
        <div><dt>Topic</dt><dd>${esc(n.tag)}</dd></div>
        <div><dt>Legal reference</dt><dd>${esc(n.source)}</dd></div>
      </dl>
      <div class="nt-help"><strong>Not sure if this affects you?</strong><p>Ask us. We will tell you what it means for your company.</p><a class="btn btn-primary" href="/contact">Ask LEAP</a></div>
    </aside>
    </div>
${related.length ? `    <h2 class="rg-h2">Related notifications</h2>
    <ul class="nt-rel">
${related.map(r => `      <li><a href="${url(r)}">${esc(r.title)}</a><span>${esc(r.region)} · ${fmt(r.releasedDate)}</span></li>`).join('\n')}
    </ul>
` : ''}    <nav class="nt-pager" aria-label="More notifications">${newer ? `<a href="${url(newer)}"><span>Newer</span>${esc(newer.title)}</a>` : '<span></span>'}${older ? `<a class="nt-older" href="${url(older)}"><span>Older</span>${esc(older.title)}</a>` : ''}</nav>
    <p class="rg-plain"><a href="${BASE}">← All gazette notifications</a></p>`
  });
});

/* ---------- register page ---------- */
const count = key => items.reduce((m, n) => (m[n[key]] = (m[n[key]] || 0) + 1, m), {});
const tags = count('tag'), regions = Object.keys(count('region')).sort((a, b) => (a === 'Central' ? -1 : b === 'Central' ? 1 : a.localeCompare(b)));
const oldId = n => n.releasedDate + '-' + (n.idTitle || n.title).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60);
const row = n => {
  const docs = docsOf(n), draft = isDraft(n);
  const search = [n.title, n.source, n.excerpt, n.region, n.tag].join(' ').toLowerCase();
  return `        <article class="rg-row" id="${oldId(n)}" data-tag="${esc(n.tag)}" data-region="${esc(n.region)}" data-date="${n.releasedDate}" data-q="${esc(search)}">
          <div class="rg-date" data-l="Released">${n.undated ? '<span style="white-space:normal;font-size:12px">Undated, seen </span>' : ''}${fmt(n.releasedDate)}</div>
          <div class="rg-juris" data-l="Jurisdiction">${esc(n.region)}</div>
          <div class="rg-subject">
            <h2 class="rg-title"><a href="${url(n)}">${esc(n.title)}</a></h2>
            <p class="rg-sum">${esc(cut(n.excerpt, 170))}</p>
            <span class="rg-tag">${esc(n.tag)}</span>${draft ? '<span class="rg-tag rg-draft">Draft, not in force</span>' : ''}
            <a class="rg-more" href="${url(n)}" aria-label="Read more: ${esc(n.title)}">Read more →</a>
          </div>
          <div class="rg-eff${draft || !n.effectiveDate ? ' rg-muted' : ''}" data-l="Effective">${draft ? 'Draft' : n.effectiveDate ? fmt(n.effectiveDate) : 'Not stated'}</div>
          <div class="rg-doc">${docs.length === 1 ? `<a class="rg-pdf" href="${docs[0].url}" target="_blank" rel="noopener">PDF</a>` : docs.length ? `<a class="rg-pdf" href="${url(n)}">${docs.length} PDFs</a>` : '<span class="rg-none">None</span>'}</div>
        </article>`;
};
const fill = (html, name, inner) => {
  const re = new RegExp(`(<!-- ${name} -->)[\\s\\S]*?(<!-- /${name} -->)`);
  if (!re.test(html)) throw new Error('Marker missing: ' + name);
  return html.replace(re, (m, a, b) => a + inner + b);
};
let hub = fs.readFileSync('notifications/index.html', 'utf8');
hub = fill(hub, 'stats', [['Entries', items.length], ['With documents', items.filter(n => docsOf(n).length).length], ['States and UTs', regions.filter(r => r !== 'Central' && r !== 'Multiple States').length], ['Latest release', fmt(items.find(n => !n.undated).releasedDate)]].map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join(''));
hub = fill(hub, 'tabs', [['', 'All', items.length]].concat(Object.keys(tags).sort((a, b) => tags[b] - tags[a]).map(t => [t, t, tags[t]])).map(([v, l, c]) => `<button type="button" data-tag="${esc(v)}" aria-pressed="${v === ''}">${esc(l)} <b>${c}</b></button>`).join(''));
hub = fill(hub, 'regions', regions.map(r => `<option>${esc(r)}</option>`).join(''));
hub = fill(hub, 'rows', '\n' + items.map(row).join('\n') + '\n');
hub = hub.replace(/<script type="application\/ld\+json" id="nt-list">[\s\S]*?<\/script>/, () => `<script type="application/ld+json" id="nt-list">${JSON.stringify({ '@context': 'https://schema.org', '@type': 'ItemList', itemListElement: items.map((n, i) => ({ '@type': 'ListItem', position: i + 1, url: SITE + url(n), name: n.title })) }).replace(/</g, '\\u003c')}</script>`);
fs.writeFileSync('notifications/index.html', hub);

/* ---------- sitemap ---------- */
let map = fs.readFileSync('sitemap.xml', 'utf8').replace(/\r?\n  <url><loc>https:\/\/www\.leapbusiness\.in\/notifications\/[a-z0-9-]+\/<\/loc>.*?<\/url>/g, '');
const at = /(  <url><loc>https:\/\/www\.leapbusiness\.in\/notifications\/<\/loc>.*?<\/url>)/;
if (!at.test(map)) throw new Error('Sitemap entry for /notifications/ missing');
map = map.replace(at, (m) => m + items.map(n => `\n  <url><loc>${SITE}${url(n)}</loc><lastmod>${n.updatedDate || n.addedDate || FIRST}</lastmod><changefreq>monthly</changefreq><priority>0.6</priority></url>`).join(''));
fs.writeFileSync('sitemap.xml', map);

/* pages whose entry was removed or renamed */
fs.readdirSync('notifications', { withFileTypes: true }).filter(d => d.isDirectory() && !slugs.includes(d.name)).forEach(d => console.warn('No entry for notifications/' + d.name));
console.log(items.length + ' notification pages, register and sitemap written');
