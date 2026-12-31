/* "Copy summary with legal reference" button on articles */
(function () {
  var b = document.getElementById('copy-summary'), t = document.getElementById('summary-text'), m = document.getElementById('copy-msg');
  if (!b || !t || !m) return;
  function done() {
    m.textContent = 'Copied. Paste it in your email or WhatsApp.';
    if (typeof gtag === 'function') gtag('event', 'copy_summary', { page_path: location.pathname });
  }
  function manual(text) { window.prompt('Copy this text', text); }
  b.addEventListener('click', function () {
    var text = t.textContent.trim();
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, function () { manual(text); });
    else manual(text);
  });
})();
