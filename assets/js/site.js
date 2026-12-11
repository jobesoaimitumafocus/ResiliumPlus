/* Resilium+ · script unico del sito (tema, FAQ, vaso, CTA fissa).
   Nessuna richiesta esterna, nessun cookie. Memoria locale: "rp-theme" (tema scelto); le pagine legali usano anche "rp-lang". */
(function () {
  // Niente pagine altrui che incorniciano il sito (GitHub Pages non permette l'header X-Frame-Options).
  if (window.top !== window.self) { try { window.top.location = window.location.href; } catch (e) {} }
  var d = document.documentElement;
  var TK = 'rp-theme';
  d.classList.add('js');

  // Vecchi link del sito precedente (/?lang=en, /?lang=es): porta alla pagina vera della lingua.
  var old = location.pathname === '/' && /[?&]lang=(en|es)\b/.exec(location.search);
  if (old) { location.replace('/' + old[1] + '/' + location.hash); return; }

  // Tema: scuro (lacca) è il predefinito; chiaro solo se scelto dalla persona.
  var saved = null;
  try { saved = localStorage.getItem(TK); } catch (e) {}
  setTheme(saved === 'light' ? 'light' : 'dark');

  function setTheme(t) {
    d.setAttribute('data-theme', t);
    var m = document.querySelector('meta[name="theme-color"]');
    if (m) m.setAttribute('content', t === 'light' ? '#F6F3EA' : '#0B0A08');
  }

  function ready(fn) {
    if (document.readyState !== 'loading') fn();
    else document.addEventListener('DOMContentLoaded', fn);
  }

  ready(function () {
    setTheme(d.getAttribute('data-theme'));

    // Pulsante tema
    var tb = document.querySelector('.theme-btn');
    if (tb) {
      var sync = function () { tb.setAttribute('aria-pressed', d.getAttribute('data-theme') === 'light' ? 'true' : 'false'); };
      sync();
      tb.addEventListener('click', function () {
        var n = d.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
        setTheme(n);
        try { localStorage.setItem(TK, n); } catch (e) {}
        sync();
      });
    }

    // FAQ: se l'indirizzo punta a una domanda, aprila
    function openFromHash() {
      if (!location.hash) return;
      var id = location.hash.slice(1);
      try { id = decodeURIComponent(id); } catch (e) {}
      var t = document.getElementById(id);
      if (t && t.tagName === 'DETAILS') t.open = true;
    }
    openFromHash();
    window.addEventListener('hashchange', openFromHash);

    var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    var hasIO = 'IntersectionObserver' in window;

    // Crepe d'oro: si disegnano quando entrano nello schermo (vaso) o subito (apertura).
    // Le lunghezze si misurano qui (getTotalLength), così funziona uguale su Safari, Chrome e Firefox.
    function arm(svg) {
      var ok = true;
      svg.querySelectorAll('.crack').forEach(function (p) {
        try { p.style.setProperty('--len', Math.ceil(p.getTotalLength()) + 1); } catch (e) { ok = false; }
      });
      if (ok) svg.classList.add('armed');
      return ok;
    }
    function draw(svg) {
      // due frame di attesa: il browser registra lo stato iniziale prima della transizione
      requestAnimationFrame(function () { requestAnimationFrame(function () { svg.classList.add('is-drawn'); }); });
    }
    if (!reduce && hasIO && window.requestAnimationFrame) {
      document.querySelectorAll('[data-draw-now]').forEach(function (v) { if (arm(v)) draw(v); });
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) { draw(en.target); io.unobserve(en.target); }
        });
      }, { threshold: 0.45 });
      document.querySelectorAll('[data-draw]').forEach(function (v) { if (arm(v)) io.observe(v); });
    }

    // CTA fissa su telefono: compare dopo l'apertura, sparisce sulla chiusura e sul piè di pagina
    var sticky = document.querySelector('.sticky-cta');
    var hero = document.querySelector('[data-hero]');
    if (sticky && hero && hasIO) {
      var state = { hero: true, end: false };
      var ends = document.querySelectorAll('[data-cta-end]');
      var upd = function () { sticky.classList.toggle('show', !state.hero && !state.end); };
      new IntersectionObserver(function (e) { state.hero = e[0].isIntersecting; upd(); }).observe(hero);
      var seen = new Map();
      var eo = new IntersectionObserver(function (es) {
        es.forEach(function (x) { seen.set(x.target, x.isIntersecting); });
        state.end = false;
        seen.forEach(function (v) { if (v) state.end = true; });
        upd();
      });
      ends.forEach(function (x) { eo.observe(x); });
    }
  });
})();
