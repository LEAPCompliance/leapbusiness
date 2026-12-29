/* LEAP Business Solutions - state picker on the Working Hours page.
   The full content is in the HTML. This only shows one state at a time. */
(function () {
  var nav = document.getElementById('shStates'), pick = document.getElementById('shPick');
  if (!nav) return;
  var secs = document.querySelectorAll('.sh-sec');
  nav.hidden = document.getElementById('shBar').hidden = false;
  function has(s) { return !!nav.querySelector('[data-s="' + s + '"]'); }
  function show(s) {
    secs.forEach(function (e) { e.hidden = e.id !== (s === 'all' ? 'sh-all' : s); });
    nav.querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.s === s)); });
    pick.value = s;
  }
  function choose(s) {
    show(s);
    history.replaceState(null, '', s === 'all' ? location.pathname : '#' + s);
  }
  function fromHash(jump) {
    var s = location.hash.slice(1);
    if (s && !/^[a-z-]+$/.test(s)) s = '';
    if (s && !has(s)) return;
    show(s || 'all');
    if (s && jump) document.getElementById('state-wise').scrollIntoView();
  }
  nav.addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) choose(b.dataset.s); });
  pick.addEventListener('change', function () { choose(pick.value); });
  document.getElementById('sh-all').addEventListener('click', function (e) {
    var a = e.target.closest('a'); if (!a) return;
    e.preventDefault(); choose(a.hash.slice(1)); document.getElementById('state-wise').scrollIntoView();
  });
  window.addEventListener('hashchange', function () { fromHash(true); });
  show('all'); fromHash(true);
})();
