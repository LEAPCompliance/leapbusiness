/* Gazette Notification Register: filters the rows already present in /notifications/ (built by scripts/build-notifications.js) */
(function () {
  const $ = id => document.getElementById(id);
  const rows = Array.from(document.querySelectorAll('#rg-rows .rg-row'));
  if (!rows.length) return;

  /* links copied from the earlier register (#date-title) now open the notification's own page */
  const old = location.hash && document.getElementById(decodeURIComponent(location.hash.slice(1)));
  if (old && old.matches('.rg-row')) { location.replace(old.querySelector('.rg-title a').href); return; }

  let tag = '';
  function render() {
    const words = $('rg-q').value.trim().toLowerCase(), region = $('rg-region').value,
      from = $('rg-from').value, to = $('rg-to').value;
    let shown = 0;
    rows.forEach(r => {
      const d = r.dataset, ok = (!tag || d.tag === tag) && (!region || d.region === region) &&
        (!from || d.date >= from) && (!to || d.date <= to) && (!words || d.q.includes(words));
      r.hidden = !ok;
      if (ok) shown++;
    });
    $('rg-empty').hidden = shown > 0;
    $('rg-count').textContent = 'Showing ' + shown + ' of ' + rows.length + ' entries, newest first';
  }
  function pickTag(value) {
    tag = value;
    $('rg-tabs').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.tag === value));
    render();
  }
  $('rg-tabs').addEventListener('click', e => { const b = e.target.closest('button'); if (b) pickTag(b.dataset.tag); });
  ['rg-q', 'rg-region', 'rg-from', 'rg-to'].forEach(id => $(id).addEventListener('input', render));
  $('rg-clear').addEventListener('click', () => { $('rg-bar').reset(); pickTag(''); });
  render();
})();
