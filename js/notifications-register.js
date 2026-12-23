/* Gazette Notification Register: filters and rows for /notifications/ */
(function () {
  const rows = document.getElementById('rg-rows');
  if (!rows || typeof NOTIFICATIONS === 'undefined') return;
  const $ = id => document.getElementById(id);
  const M = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const fmt = iso => { const [y, m, d] = iso.split('-').map(Number); return d + ' ' + M[m - 1] + ' ' + y; };
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const slug = n => n.releasedDate + '-' + n.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60);
  const docsOf = n => n.downloads || (n.downloadUrl ? [{ url: n.downloadUrl, label: 'Notification' }] : []);
  const items = NOTIFICATIONS.slice().sort((a, b) => b.releasedDate.localeCompare(a.releasedDate));
  let tag = '';

  const count = key => items.reduce((m, n) => (m[n[key]] = (m[n[key]] || 0) + 1, m), {});

  const tags = count('tag');
  $('rg-tabs').innerHTML = [['', 'All', items.length]]
    .concat(Object.keys(tags).sort((a, b) => tags[b] - tags[a]).map(t => [t, t, tags[t]]))
    .map(([v, l, c]) => `<button type="button" data-tag="${esc(v)}" aria-pressed="${v === ''}">${esc(l)} <b>${c}</b></button>`).join('');

  const regions = Object.keys(count('region')).sort((a, b) => (a === 'Central' ? -1 : b === 'Central' ? 1 : a.localeCompare(b)));
  regions.forEach(r => $('rg-region').add(new Option(r, r)));

  $('rg-stats').innerHTML = [
    ['Entries', items.length],
    ['With documents', items.filter(n => docsOf(n).length).length],
    ['States and UTs', regions.filter(r => r !== 'Central' && r !== 'Multiple States').length],
    ['Latest release', fmt(items[0].releasedDate)]
  ].map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('');

  function row(n) {
    const id = slug(n), docs = docsOf(n), draft = /^Draft:/i.test(n.title);
    const eff = draft ? 'Draft' : n.effectiveDate ? fmt(n.effectiveDate) : 'Not stated';
    const doc = docs.length
      ? `<a class="rg-pdf" href="${docs[0].url}" target="_blank" rel="noopener">PDF${docs.length > 1 ? ' (' + docs.length + ')' : ''}</a>`
      : '<span class="rg-none">None</span>';
    return `<article class="rg-row" id="${id}">
      <div class="rg-date" data-l="Released">${fmt(n.releasedDate)}</div>
      <div class="rg-juris" data-l="Jurisdiction">${esc(n.region)}</div>
      <div class="rg-subject">
        <button type="button" class="rg-title" aria-expanded="false" aria-controls="${id}-d">${esc(n.title)}</button>
        <div class="rg-ref">${esc(n.source)}</div>
        <span class="rg-tag">${esc(n.tag)}</span>${draft ? '<span class="rg-tag rg-draft">Draft, not in force</span>' : ''}
      </div>
      <div class="rg-eff${draft || !n.effectiveDate ? ' rg-muted' : ''}" data-l="Effective">${eff}</div>
      <div class="rg-doc">${doc}</div>
      <div class="rg-detail" id="${id}-d" hidden>
        <h3>Summary</h3>
        <p>${esc(n.excerpt)}</p>
        <h3>Legal reference</h3>
        <p>${esc(n.source)}</p>
        <div class="rg-actions">
          ${docs.map(d => `<a href="${d.url}" target="_blank" rel="noopener">Open ${esc(d.label)} (PDF)</a>`).join('')}
          ${n.link ? `<a href="${n.link}">${esc(n.linkLabel || 'Read more')}</a>` : ''}
          <button type="button" class="rg-copy" data-id="${id}">Copy link to this entry</button>
        </div>
      </div>
    </article>`;
  }

  function render() {
    const q = $('rg-q').value.trim().toLowerCase(), region = $('rg-region').value,
      from = $('rg-from').value, to = $('rg-to').value;
    const list = items.filter(n =>
      (!tag || n.tag === tag) && (!region || n.region === region) &&
      (!from || n.releasedDate >= from) && (!to || n.releasedDate <= to) &&
      (!q || [n.title, n.source, n.excerpt, n.region, n.tag].join(' ').toLowerCase().includes(q)));
    rows.innerHTML = list.length ? list.map(row).join('') : '<p class="rg-empty">No entry matches these filters.</p>';
    $('rg-count').textContent = 'Showing ' + list.length + ' of ' + items.length + ' entries, newest first';
  }

  function toggle(article, open) {
    const btn = article.querySelector('.rg-title'), panel = article.querySelector('.rg-detail');
    const next = open === undefined ? panel.hidden : open;
    panel.hidden = !next;
    btn.setAttribute('aria-expanded', next);
    article.classList.toggle('open', next);
  }

  function pickTag(value) {
    tag = value;
    $('rg-tabs').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.tag === value));
    render();
  }

  $('rg-tabs').addEventListener('click', e => { const b = e.target.closest('button'); if (b) pickTag(b.dataset.tag); });
  ['rg-q', 'rg-region', 'rg-from', 'rg-to'].forEach(id => $(id).addEventListener('input', render));
  $('rg-clear').addEventListener('click', () => { $('rg-bar').reset(); pickTag(''); });
  rows.addEventListener('click', e => {
    const title = e.target.closest('.rg-title');
    if (title) return toggle(title.closest('.rg-row'));
    const copy = e.target.closest('.rg-copy');
    if (copy) {
      navigator.clipboard.writeText(location.origin + location.pathname + '#' + copy.dataset.id)
        .then(() => { copy.textContent = 'Link copied'; })
        .catch(() => { location.hash = copy.dataset.id; copy.textContent = 'Link is in the address bar'; });
    }
  });

  render();
  const target = location.hash && document.getElementById(location.hash.slice(1));
  if (target) { toggle(target, true); target.scrollIntoView(); }
})();
