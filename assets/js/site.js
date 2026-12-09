/* Theme toggle, publication filter, the running light on chips and buttons, and the sliding menu underline.
   The site works fully without this script. */
(function () {
  var root = document.documentElement;

  function store(key, value) {
    try { if (value === null) localStorage.removeItem(key); else localStorage.setItem(key, value); } catch (e) {}
  }
  function isDark() {
    var t = root.getAttribute('data-theme');
    if (t) return t === 'dark';
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  }
  function show(el, on) {
    if (on) el.removeAttribute('hidden'); else el.setAttribute('hidden', '');
  }
  function labelButton(btn) {
    var dark = isDark();
    btn.setAttribute('aria-label', dark ? 'Switch to light theme' : 'Switch to dark theme');
    btn.setAttribute('title', dark ? 'Switch to light theme' : 'Switch to dark theme');
    /* The icon shows the theme you switch to: moon in light mode, sun in dark mode. */
    show(btn.querySelector('.i-sun'), dark);
    show(btn.querySelector('.i-moon'), !dark);
  }

  var btn = document.querySelector('.theme-btn');
  if (btn) {
    labelButton(btn);
    btn.addEventListener('click', function () {
      var next = isDark() ? 'light' : 'dark';
      root.setAttribute('data-theme', next);
      store('theme', next);
      labelButton(btn);
    });
    if (window.matchMedia) {
      var mq = window.matchMedia('(prefers-color-scheme: dark)');
      var onChange = function () { labelButton(btn); };
      if (mq.addEventListener) mq.addEventListener('change', onChange); else if (mq.addListener) mq.addListener(onChange);
    }
  }

  /* Publication filter */
  var filters = document.querySelectorAll('.filter');
  if (!filters.length) return;
  var pubs = document.querySelectorAll('.pub');
  var groups = document.querySelectorAll('[data-pub-group]');
  var count = document.querySelector('.filter-count');

  function apply(topic) {
    var shown = 0;
    pubs.forEach(function (p) {
      var ok = topic === 'all' || (' ' + p.getAttribute('data-tags') + ' ').indexOf(' ' + topic + ' ') !== -1;
      p.hidden = !ok;
      if (ok) shown++;
    });
    groups.forEach(function (g) {
      g.hidden = !g.querySelector('.pub:not([hidden])');
    });
    filters.forEach(function (f) { f.setAttribute('aria-pressed', f.getAttribute('data-topic') === topic ? 'true' : 'false'); });
    if (count) count.textContent = topic === 'all' ? '' : 'Showing ' + shown + ' of ' + pubs.length;
  }
  filters.forEach(function (f) {
    f.addEventListener('click', function () { apply(f.getAttribute('data-topic')); });
  });
})();

/* Running light on the gradient chips and buttons (dark mode; see "gradient look" in style.css).
   It always runs on the research interests, and on links and buttons only while they are pointed at.
   Each light is timed by the size of its chip, so all of them move at the same speed. */
(function () {
  function addBeam(el, i, speed) {
    var beam = document.createElement('span');
    beam.className = 'beam';
    beam.setAttribute('aria-hidden', 'true');
    el.appendChild(beam);
    var w = el.offsetWidth, h = el.offsetHeight;
    if (!w) return;
    var seconds = Math.max(2, (2 * w + 1.14 * h) / speed);   /* outline length / pixels per second */
    beam.style.setProperty('--beam-dur', seconds.toFixed(2) + 's');
    beam.style.setProperty('--beam-delay', (-((i * 0.37) % 1) * seconds).toFixed(2) + 's');
  }
  document.querySelectorAll('.interests li').forEach(function (el, i) { addBeam(el, i, 120); });
  document.querySelectorAll('.chip-link, .filter, .btn, .nav a.cv').forEach(function (el, i) { addBeam(el, i, 170); });
})();

/* Menu: while you point at the menu (or move through it with the Tab key), the gradient underline slides
   from the current page to the item you are on, and slides back when you leave. At rest, the normal
   underline from style.css is shown, so without this script nothing changes. */
(function () {
  var nav = document.querySelector('.nav');
  if (!nav) return;
  var line = document.createElement('span');
  line.className = 'nav-ind';
  line.setAttribute('aria-hidden', 'true');
  nav.appendChild(line);
  var current = nav.querySelector('a[aria-current="page"]');
  var timer = null;

  function setPos(a) {   /* same size and place as the underline in style.css: 10px in from each side, 1px above the bottom */
    var r = a.getBoundingClientRect(), n = nav.getBoundingClientRect();
    line.style.width = (r.width - 20) + 'px';
    line.style.left = (r.left - n.left + 10) + 'px';
    line.style.top = (r.bottom - n.top - 3) + 'px';
  }
  function go(a) {
    clearTimeout(timer);
    if (!line.classList.contains('on')) {   /* take over from the normal underline, right where it is */
      line.style.transition = 'none';
      setPos(current || a);
      line.classList.add('on');
      nav.classList.add('sliding');
      void line.offsetWidth;
      line.style.transition = '';
    }
    setPos(a);
  }
  function back() {
    if (!line.classList.contains('on')) return;
    clearTimeout(timer);
    if (current) setPos(current);
    timer = setTimeout(function () {   /* once it is home, hand back to the normal underline */
      line.classList.remove('on');
      nav.classList.remove('sliding');
    }, current ? 420 : 0);
  }
  nav.querySelectorAll('a:not(.cv)').forEach(function (a) {
    a.addEventListener('pointerenter', function (e) { if (e.pointerType !== 'touch') go(a); });
    a.addEventListener('focus', function () { go(a); });
  });
  nav.querySelectorAll('a.cv, .theme-btn').forEach(function (el) {
    el.addEventListener('pointerenter', back);
    el.addEventListener('focus', back);
  });
  nav.addEventListener('pointerleave', function (e) { if (e.pointerType !== 'touch') back(); });
  nav.addEventListener('focusout', function (e) { if (!nav.contains(e.relatedTarget)) back(); });
  window.addEventListener('resize', function () { clearTimeout(timer); line.classList.remove('on'); nav.classList.remove('sliding'); });
  nav.classList.add('has-ind');
})();
