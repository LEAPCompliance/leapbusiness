/* Contact page: one question at a time. Without JavaScript the full form shows and still submits. */
(function () {
  var form = document.getElementById('enquiry');
  if (!form) return;
  var steps = [].slice.call(form.querySelectorAll('fieldset'));
  var bar = form.querySelector('.bar i'), cnt = document.getElementById('cnt'), err = document.getElementById('err');
  var bk = document.getElementById('bk'), nx = document.getElementById('nx'), note = document.getElementById('note'), done = document.getElementById('done');
  var at = 0, seen = 0, toEnd = false, timer, busy = false;
  var blank = {};
  var say = {
    'Labour law audit': 'a labour law audit', 'Notice or inspection': 'a notice or inspection',
    'Contractors and vendors': 'contractors and vendors', 'Registration or licence': 'a registration or licence',
    'All of it': 'all of it', 'Not sure yet': 'finding out what applies to us', 'More than 500': 'more than 500'
  };
  form.classList.add('js'); form.noValidate = true; note.hidden = false;
  note.querySelectorAll('[data-go]').forEach(function (b) { blank[b.dataset.go] = b.textContent; });

  function val(k) { return String(new FormData(form).get(k) || '').trim(); }
  function key(i) { return steps[i].dataset.k; }
  function index(k) { return steps.findIndex(function (s) { return s.dataset.k === k; }); }

  function fill() {
    note.querySelectorAll('[data-go]').forEach(function (b) {
      var v = val(b.dataset.go);
      v = say[v] || v;
      b.textContent = v || blank[b.dataset.go];
      b.classList.toggle('ok', !!v);
    });
  }

  function check(k) {
    if (k === 'service' && !val(k)) return 'Please pick one. "Not sure yet" is fine too.';
    if (k === 'employees' && !val(k)) return 'Please pick the closest number.';
    if (k === 'name' && !val(k)) return 'Please enter your name.';
    if (k === 'company' && !val(k)) return 'Please enter your company name.';
    if (k === 'phone') {
      var d = val('phone').replace(/\D/g, '');
      if (d.length < 10 || d.length > 15) return 'Please enter a phone number with at least 10 digits.';
      if (val('email') && !document.getElementById('email').checkValidity()) return 'Please check the email address, or leave it blank.';
    }
    return '';
  }

  function show(i, focus) {
    clearTimeout(timer);
    at = i;
    steps.forEach(function (s, n) { s.hidden = n !== i; });
    bar.style.width = ((i + 1) / steps.length * 100) + '%';
    cnt.textContent = 'Question ' + (i + 1) + ' of ' + steps.length;
    err.textContent = '';
    bk.hidden = i === 0;
    nx.textContent = i === steps.length - 1 ? 'Send my message' : 'Next';
    var n = val('name').split(/\s+/)[0];
    steps[index('company')].querySelector('legend').textContent = n ? 'Thanks, ' + n + '. Which company is this for?' : 'Which company is this for?';
    if (focus) {
      var el = steps[i].querySelector('input:checked') || steps[i].querySelector('input,textarea');
      el.focus({ preventScroll: true });
      var top = form.getBoundingClientRect().top;
      if (top < 80 || top > window.innerHeight * 0.6) window.scrollTo({ top: window.scrollY + top - 100, behavior: 'smooth' });
    }
    if (i > seen) {
      seen = i;
      if (typeof gtag === 'function') gtag('event', 'enquiry_step', { step_number: i + 1, step_name: key(i) });
    }
  }

  function fail(m) {
    err.textContent = m;
    var bad = key(at) === 'phone' && /email/.test(m) ? document.getElementById('email') : steps[at].querySelector('input,textarea');
    bad.focus({ preventScroll: true });
  }

  function next() {
    var m = check(key(at));
    if (m) return fail(m);
    if (at < steps.length - 1) {
      var to = toEnd ? steps.length - 1 : at + 1;
      toEnd = false;
      return show(to, true);
    }
    for (var i = 0; i < steps.length; i++) {
      m = check(key(i));
      if (m) { show(i, true); return fail(m); }
    }
    send();
  }

  function waLink() {
    var t = note.querySelector('.ln').textContent;
    if (val('message')) t += ' ' + val('message');
    return 'https://wa.me/917977213501?text=' + encodeURIComponent(t);
  }

  function send() {
    if (busy) return;
    busy = true; nx.disabled = true; nx.textContent = 'Sending...'; err.textContent = '';
    fetch('https://api.web3forms.com/submit', { method: 'POST', headers: { Accept: 'application/json' }, body: new FormData(form) })
      .then(function (r) { return r.json(); })
      .then(function (r) {
        if (!r.success) throw new Error('not sent');
        if (typeof gtag === 'function') gtag('event', 'generate_lead', { form_name: 'contact_form' });
        done.querySelector('h2').textContent = 'Thank you, ' + val('name').split(/\s+/)[0] + '. We have your message.';
        done.querySelector('p').textContent = 'We will contact you on ' + val('phone') + '. We work Monday to Saturday, 9 AM to 7 PM.';
        form.hidden = true; note.querySelector('.hint').hidden = true;
        note.querySelectorAll('[data-go]').forEach(function (b) { b.removeAttribute('role'); b.removeAttribute('tabindex'); });
        note.querySelector('.ln').classList.add('off');
        done.hidden = false; done.focus({ preventScroll: true });
        window.scrollTo({ top: window.scrollY + done.getBoundingClientRect().top - 120, behavior: 'smooth' });
      })
      .catch(function () {
        err.textContent = 'It did not go through. Your answers are still here. Try again, or ';
        var a = document.createElement('a');
        a.href = waLink(); a.target = '_blank'; a.rel = 'noopener'; a.textContent = 'send it on WhatsApp';
        err.appendChild(a); err.appendChild(document.createTextNode('.'));
      })
      .finally(function () { busy = false; nx.disabled = false; nx.textContent = 'Send my message'; });
  }

  form.addEventListener('submit', function (e) { e.preventDefault(); next(); });
  form.addEventListener('input', function () { err.textContent = ''; fill(); });
  /* Tap or mouse picks move on by themselves; keyboard users press Enter or Next. */
  form.addEventListener('click', function (e) {
    if (e.target.type !== 'radio' || e.detail === 0) return;
    clearTimeout(timer); timer = setTimeout(next, 260);
  });
  bk.addEventListener('click', function () { toEnd = false; show(at - 1, true); });
  note.addEventListener('click', function (e) {
    var b = e.target.closest('[data-go]');
    if (!b || form.hidden) return;
    var i = index(b.dataset.go);
    if (i > seen) i = seen;
    toEnd = seen === steps.length - 1;
    show(i, true);
  });
  note.addEventListener('keydown', function (e) {
    if ((e.key === 'Enter' || e.key === ' ') && e.target.dataset.go) { e.preventDefault(); e.target.click(); }
  });
  fill(); show(0, false);
})();
