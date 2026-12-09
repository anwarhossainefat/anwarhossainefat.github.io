/* Theme toggle, publication filter, the running light on chips and buttons, the sliding menu underline,
   and the page openers. The site works fully without this script. */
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

/* Page openers: a short animation the first time each page is opened during a visit.
   Each page names its opener in its first line, <html ... data-opener="research">; the small script in
   each page's <head> decides whether to play it (not again in this visit, and never for visitors who turn
   animations off). To turn a page's opener off, remove data-opener from that page. */
(function () {
  var root = document.documentElement, name = root.getAttribute('data-opener');
  if (!name || !root.classList.contains('opening')) return;

  function countUp(el, from, to, ms, unit) {
    var t0 = performance.now();
    (function tick(t) {
      var k = Math.min(1, ((t || t0) - t0) / ms), e = 1 - Math.pow(1 - k, 2);
      el.textContent = Math.round(from + (to - from) * e) + (unit || '');
      if (k < 1) requestAnimationFrame(tick);
    })();
  }
  function heartTrace(bpm, width, base) {   /* beats are spaced by the heart rate */
    var gap = width / (bpm * 2.4 / 60), pts = [[0, base]], x = gap * 0.45;
    while (x + 34 < width) {
      pts.push([x - 16, base], [x - 12, base - 4], [x - 8, base], [x - 2, base], [x, base + 3], [x + 4, base - 27], [x + 8, base + 19],
               [x + 11, base], [x + 20, base], [x + 26, base - 7], [x + 32, base]);
      x += gap;
    }
    pts.push([width, base]);
    return pts;
  }

  var openers = {
    index: { ms: 1300,
      html: '<div class="ld-stage"><div class="ld-hello"><span class="en ld-grad"><span class="txt"></span><span class="caret"></span></span><span class="bn ld-grad" lang="bn">স্বাগতম</span></div></div>' +
            '<div class="ld-cap ld-fade" style="--d:.65s"><span>Anwar Hossain Efat</span></div>',
      start: function (el) {
        var txt = el.querySelector('.txt'), word = 'Welcome', i = 0;
        var typing = setInterval(function () { txt.textContent = word.slice(0, ++i); if (i >= word.length) clearInterval(typing); }, 55);
        setTimeout(function () { el.querySelector('.ld-hello').classList.add('swap'); }, 620);
      } },
    research: { ms: 1250,
      html: '<div class="ld-stage"><div class="ld-ecg"><svg width="260" height="64" viewBox="0 0 260 64"><polyline/></svg><span class="dot"></span></div></div>' +
            '<div class="ld-title">Current Research</div>' +
            '<div class="ld-cap"><span class="heart">♥</span><span>heart rate</span><b class="n">–</b></div>',
      start: function (el) {
        var last = 0; try { last = +localStorage.getItem('last-bpm') || 0; } catch (e) {}
        var bpm; do { bpm = 62 + Math.floor(Math.random() * 37); } while (Math.abs(bpm - last) < 5);   /* 62–98, never close to the last one */
        try { localStorage.setItem('last-bpm', bpm); } catch (e) {}
        var pts = heartTrace(bpm, 260, 36), line = el.querySelector('polyline');
        line.setAttribute('points', pts.map(function (p) { return p.join(','); }).join(' '));
        line.style.setProperty('--len', Math.ceil(line.getTotalLength()));
        el.querySelector('.dot').style.offsetPath = 'path("M' + pts.map(function (p) { return p.join(' '); }).join(' L') + '")';
        el.querySelector('.heart').style.setProperty('--beat', (60 / bpm).toFixed(2) + 's');
        countUp(el.querySelector('.n'), 40, bpm, 1000, ' bpm');
      } },
    publications: { ms: 1250,
      html: '<div class="ld-stage"><div class="ld-pile">' +
              '<span class="sheet" style="--i:0;--r:-5deg;--x:-6px"></span><span class="sheet" style="--i:1;--r:3deg;--x:5px"></span>' +
              '<span class="sheet" style="--i:2;--r:-2deg;--x:-3px"></span><span class="sheet" style="--i:3;--r:4deg;--x:4px"></span>' +
              '<span class="sheet" style="--i:4;--r:-3deg;--x:-2px"></span><span class="sheet" style="--i:5;--r:1deg;--x:1px"></span></div></div>' +
            '<div class="ld-title">Publications</div>' +
            '<div class="ld-cap"><b class="n">0</b><span>papers</span></div>',
      start: function (el) { countUp(el.querySelector('.n'), 0, document.querySelectorAll('.pub').length, 1000); } },
    projects: { ms: 1400,
      html: '<div class="ld-stage"><svg class="ld-fsm" viewBox="0 0 300 80" width="300" height="80">' +
              '<defs><marker id="ld-arrow" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto"><path class="arrow" d="M0 0 L8 4 L0 8 z"/></marker></defs>' +
              '<path class="edge" d="M6 40 H20" marker-end="url(#ld-arrow)"/><path class="edge" d="M58 40 H94" marker-end="url(#ld-arrow)"/>' +
              '<path class="edge" d="M133 40 H169" marker-end="url(#ld-arrow)"/><path class="edge" d="M208 40 H244" marker-end="url(#ld-arrow)"/>' +
              '<text class="sym" x="77" y="30" style="--d:.25s">A</text><text class="sym" x="152" y="30" style="--d:.6s">H</text><text class="sym" x="227" y="30" style="--d:.95s">E</text>' +
              '<circle class="st" cx="40" cy="40" r="17" style="--d:0s"/><circle class="st" cx="115" cy="40" r="17" style="--d:.37s"/>' +
              '<circle class="st" cx="190" cy="40" r="17" style="--d:.72s"/><circle class="st" cx="265" cy="40" r="17" style="--d:1.07s"/>' +
              '<circle class="acc-ring" cx="265" cy="40" r="13" style="--d:1.07s"/>' +
              '<text class="lbl" x="40" y="44">q0</text><text class="lbl" x="115" y="44">q1</text><text class="lbl" x="190" y="44">q2</text><text class="lbl" x="265" y="44">q3</text>' +
              '<circle class="tok" cx="40" cy="64" r="4"/></svg></div>' +
            '<div class="ld-title">Projects</div>' +
            '<div class="ld-cap"><span>reading</span><span class="tape"><i style="--d:.25s">A</i><i style="--d:.6s">H</i><i style="--d:.95s">E</i></span><span class="ld-ok ld-fade" style="--d:1.1s">accepted ✓</span></div>' },
    teaching: { ms: 1250,
      html: '<div class="ld-stage"><div class="ld-code"><div class="bar"><i></i><i></i><i></i><span>hello.cpp</span></div>' +
              '<pre><span class="typed"><span class="k">cout</span> &lt;&lt; <span class="s">"Hello, class!"</span>;</span><span class="caret"></span><span class="out">Hello, class!</span></pre></div></div>' +
            '<div class="ld-title">Teaching</div>' +
            '<div class="ld-cap"><span>compiling…</span><span class="ld-ok ld-fade" style="--d:.82s">✓ run</span></div>' },
    awards: { ms: 1200,
      html: '<div class="ld-stage"><svg class="ld-medal" width="84" height="118" viewBox="0 0 84 118">' +
              '<defs><clipPath id="ld-clip"><circle cx="42" cy="80" r="30"/></clipPath>' +
              '<linearGradient id="ld-shine" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".75"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>' +
              '<path class="strap-a" d="M14 0 H36 L52 54 H30 Z"/><path class="strap-b" d="M70 0 H48 L32 54 H54 Z"/>' +
              '<circle class="disc" cx="42" cy="80" r="30"/>' +
              '<path class="star" d="M42 63 L46.9 73.3 L58.2 74.6 L49.8 82.3 L52.1 93.4 L42 87.8 L31.9 93.4 L34.2 82.3 L25.8 74.6 L37.1 73.3 Z"/>' +
              '<g clip-path="url(#ld-clip)"><rect class="shine" x="22" y="40" width="22" height="80" fill="url(#ld-shine)" transform="rotate(20 42 80)"/></g></svg></div>' +
            '<div class="ld-title">Awards</div>' +
            '<div class="ld-cap"></div>' },
    service: { ms: 1200,
      html: '<div class="ld-stage"><div class="ld-review"><span class="stamp">REVIEWED ✓</span></div></div>' +
            '<div class="ld-title">Service</div>' +
            '<div class="ld-cap ld-fade" style="--d:.5s"><span class="what">peer review</span></div>',
      start: function (el) {   /* counted from the Peer review list on this page */
        var n = document.querySelectorAll('[aria-labelledby="review"] .deflist > div').length;
        if (n) el.querySelector('.what').textContent = 'peer review · ' + n + (n === 1 ? ' journal' : ' journals');
      } }
  };

  var spec = openers[name];
  if (!spec) { root.classList.remove('opening'); return; }
  try { sessionStorage.setItem('opened-' + name, '1'); } catch (e) {}
  var el = document.createElement('div');
  el.className = 'ld';
  el.setAttribute('aria-hidden', 'true');
  el.innerHTML = '<div class="ld-inner">' + spec.html + '</div>';
  document.body.appendChild(el);
  if (spec.start) spec.start(el);

  var finished = false, timer = setTimeout(finish, spec.ms + 150);
  function finish() {   /* fade the opener out and show the page; a click or any key skips straight here */
    if (finished) return;
    finished = true;
    clearTimeout(timer);
    root.classList.remove('opening');
    el.classList.add('done');
    document.removeEventListener('keydown', finish);
    setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 450);
  }
  el.addEventListener('click', finish);
  document.addEventListener('keydown', finish);
})();
