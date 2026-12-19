(function () {
  var root = document.documentElement;
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* theme toggle (all toggle buttons) */
  function apply(t) {
    root.setAttribute('data-theme', t);
    $$('[data-theme-toggle]').forEach(function (b) { b.setAttribute('aria-label', 'Switch to ' + (t === 'dark' ? 'light' : 'dark') + ' mode'); });
  }
  apply(root.getAttribute('data-theme') || 'light');
  $$('[data-theme-toggle]').forEach(function (b) {
    b.addEventListener('click', function () {
      var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      try { localStorage.setItem('theme', next); } catch (e) {}
      apply(next);
    });
  });

  /* mobile sidebar */
  var menu = document.getElementById('menu-btn'), scrim = document.getElementById('scrim');
  function nav(open) { document.body.classList.toggle('nav-open', open); if (menu) menu.setAttribute('aria-expanded', open); }
  if (menu) menu.addEventListener('click', function () { nav(!document.body.classList.contains('nav-open')); });
  if (scrim) scrim.addEventListener('click', function () { nav(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') nav(false); });

  /* staggered entrance: give each child an index for animation-delay */
  ['main', '.stats', '.feature-grid', 'tbody'].forEach(function (sel) {
    $$(sel).forEach(function (p) { Array.prototype.forEach.call(p.children, function (c, i) { c.style.setProperty('--i', Math.min(i, 10)); }); });
  });

  /* page leave transition */
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    if (a.target === '_blank' || a.origin !== location.origin || a.getAttribute('href').charAt(0) === '#') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    e.preventDefault();
    document.body.classList.add('leaving');
    setTimeout(function () { location.href = a.href; }, 200);
  });
  window.addEventListener('pageshow', function () { document.body.classList.remove('leaving'); });

  /* character counters */
  $$('[data-counter]').forEach(function (el) {
    var out = document.getElementById(el.dataset.counter);
    function upd() { out.textContent = el.value.length + ' / ' + el.getAttribute('maxlength'); }
    el.addEventListener('input', upd); upd();
  });

  /* client-side required check (server validates again) */
  $$('form[data-validate]').forEach(function (f) {
    f.addEventListener('submit', function (e) {
      var bad = $$('[required]', f).some(function (i) { return !i.value.trim(); });
      var box = f.querySelector('.client-error');
      if (bad) { e.preventDefault(); if (box) box.hidden = false; } else if (box) { box.hidden = true; }
    });
  });

  /* copy tracking code */
  $$('[data-copy]').forEach(function (b) {
    b.addEventListener('click', function () {
      var txt = document.querySelector(b.dataset.copy).textContent.trim();
      (navigator.clipboard ? navigator.clipboard.writeText(txt) : Promise.reject()).then(function () {
        var old = b.innerHTML; b.classList.add('copied'); b.lastChild.textContent = 'Copied!';
        setTimeout(function () { b.classList.remove('copied'); b.innerHTML = old; }, 1600);
      }).catch(function () {});
    });
  });

  /* sliding sign in / sign up */
  var box = document.getElementById('auth-box');
  if (box) {
    var login = box.querySelector('.pane-login'), signup = box.querySelector('.pane-signup');
    function show(mode) {
      var su = mode === 'signup';
      box.classList.toggle('signup-active', su);
      login.inert = su; signup.inert = !su;
      document.title = (su ? 'Sign up' : 'Log in') + ' · Campus Voice';
      try { history.replaceState(null, '', su ? '/signup' : '/login'); } catch (e) {}
      setTimeout(function () { var i = (su ? signup : login).querySelector('input'); if (i) i.focus({ preventScroll: true }); }, 450);
    }
    $$('[data-switch]').forEach(function (b) { b.addEventListener('click', function () { show(b.dataset.switch); }); });
  }
})();
