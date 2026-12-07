/* LUPIX Studio açılış animasyonu + sesi — tek parça, bağımlılık yok.
   Kullanım: oyunun <body> etiketinden hemen sonra  <script src="lupix-intro.js"> satırını ekle
   (ya da dosyanın içeriğini satır içi script olarak yapıştır).
   - Dokunma beklemez: animasyon kendiliğinden oynar. Ses ancak tarayıcı izin veriyorsa çalar.
   - Aynı oturumda tekrar gösterilmez. Adres sonuna #skip eklenirse hiç gösterilmez.
   - Bitince window'a 'lupix-intro-done' olayı gönderir. */
(function () {
  'use strict';
  if (window.__lupixIntro) return;
  window.__lupixIntro = true;
  try {
    if (location.hash === '#skip' || sessionStorage.getItem('lupix_intro') === '1') return;
    sessionStorage.setItem('lupix_intro', '1');
  } catch (e) {}

  var STAR =
    '<path d="M50 0 C54 34 66 46 100 50 C66 54 54 66 50 100 C46 66 34 54 0 50 C34 46 46 34 50 0Z" fill="#fff"/>';
  var CSS =
    '' +
    '#lpi{position:fixed;left:0;top:0;right:0;bottom:0;z-index:2147483000;background:#0b0b0f;display:flex;align-items:center;justify-content:center;transition:opacity .6s;touch-action:none;-webkit-user-select:none;user-select:none;font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}' +
    '#lpi.fade{opacity:0;pointer-events:none}' +
    '#lpi .w{display:flex;flex-direction:column;align-items:center;transform:scale(var(--s,1))}' +
    '#lpi .m{position:relative;width:132px;height:121px}' +
    '#lpi:not(.go) .w *{animation-play-state:paused!important}' +
    '#lpi .py{position:absolute;left:0;top:0;width:100%;height:100%;opacity:0;transform-origin:50% 62%;animation:lpiPy .55s cubic-bezier(.2,1.5,.4,1) .8s both}' +
    '#lpi .xs{stroke-dasharray:1;stroke-dashoffset:1;animation:lpiDr .4s ease-out 1.1s forwards}' +
    '#lpi .xs+.xs{animation-delay:1.25s}' +
    '#lpi .gl{transform:translateX(-140%);animation:lpiGl .6s ease-in-out 1.55s forwards}' +
    '#lpi .sp{position:absolute;left:50%;top:56%;width:170px;height:170px;margin:-85px 0 0 -85px;opacity:0;transform:scale(.1);animation:lpiSp .95s ease-in-out .25s both;filter:drop-shadow(0 0 14px #fff) drop-shadow(0 0 34px #ff2a44)}' +
    '#lpi .rg{position:absolute;left:50%;top:56%;width:40px;height:40px;margin:-20px 0 0 -20px;border-radius:50%;border:3px solid #ff5a6e;opacity:0;animation:lpiRg .55s ease-out .85s forwards}' +
    '#lpi .ap{position:absolute;left:50%;top:3%;width:46px;height:46px;margin:-23px 0 0 -23px;opacity:0;transform:scale(0);animation:lpiAp .7s ease-out 2s both;filter:drop-shadow(0 0 8px #fff)}' +
    '#lpi b{display:flex;margin-top:16px;font-size:44px;font-weight:900;letter-spacing:6px;color:#fff;padding-left:6px}' +
    '#lpi b i{font-style:normal;opacity:0;transform:translateY(14px);animation:lpiLt .45s ease-out both}' +
    '#lpi small{font-size:13px;font-weight:700;color:#e3132c;letter-spacing:4px;opacity:0;animation:lpiLt .5s ease-out 2s both}' +
    '#lpi .gate{position:absolute;left:0;right:0;bottom:14%;text-align:center;font-weight:800;font-size:15px;letter-spacing:3px;color:#8a8a96;animation:lpiPu 1.4s ease-in-out infinite}' +
    '@keyframes lpiSp{0%{opacity:0;transform:scale(.1) rotate(-40deg)}35%{opacity:1;transform:scale(1) rotate(0)}70%{opacity:1;transform:scale(1.05) rotate(0)}100%{opacity:0;transform:scale(.12) rotate(20deg)}}' +
    '@keyframes lpiPy{0%{opacity:0;transform:scale(.2)}100%{opacity:1;transform:scale(1)}}' +
    '@keyframes lpiDr{to{stroke-dashoffset:0}}' +
    '@keyframes lpiGl{0%{transform:translateX(-140%)}100%{transform:translateX(140%)}}' +
    '@keyframes lpiRg{0%{opacity:.9;transform:scale(1)}100%{opacity:0;transform:scale(7)}}' +
    '@keyframes lpiAp{0%{opacity:0;transform:scale(0) rotate(-30deg)}40%{opacity:1;transform:scale(1.15) rotate(0)}100%{opacity:.9;transform:scale(.7)}}' +
    '@keyframes lpiLt{0%{opacity:0;transform:translateY(14px)}100%{opacity:1;transform:none}}' +
    '@keyframes lpiPu{0%,100%{opacity:.35}50%{opacity:1}}';

  var st = document.createElement('style');
  st.textContent = CSS;
  (document.head || document.documentElement).appendChild(st);
  var ov = document.createElement('div');
  ov.id = 'lpi';
  var letters = 'LUPIX'
    .split('')
    .map(function (c, i) {
      return '<i style="animation-delay:' + (1.4 + i * 0.09).toFixed(2) + 's">' + c + '</i>';
    })
    .join('');
  ov.innerHTML =
    '<div class="w"><div class="m">' +
    '<svg class="sp" viewBox="0 0 100 100" aria-hidden="true">' +
    STAR +
    '</svg><div class="rg"></div>' +
    '<svg class="py" viewBox="0 0 100 92" aria-hidden="true"><defs><clipPath id="lpic"><path d="M50 4 L96 88 H4 Z"/></clipPath><linearGradient id="lpig" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".75"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>' +
    '<path d="M50 4 L96 88 H4 Z" fill="#e3132c"/><g clip-path="url(#lpic)"><rect class="gl" x="0" y="0" width="60" height="92" fill="url(#lpig)"/></g>' +
    '<path class="xs" pathLength="1" d="M36 46 L64 78" stroke="#0b0b0f" stroke-width="9" stroke-linecap="round" fill="none"/><path class="xs" pathLength="1" d="M64 46 L36 78" stroke="#0b0b0f" stroke-width="9" stroke-linecap="round" fill="none"/></svg>' +
    '<svg class="ap" viewBox="0 0 100 100" aria-hidden="true">' +
    STAR +
    '</svg></div>' +
    '<b>' +
    letters +
    '</b><small>S T U D I O</small></div><div class="gate" hidden>DOKUN</div>';
  (document.body || document.documentElement).appendChild(ov);
  function fit() {
    var s = Math.max(0.8, Math.min(2, Math.min(window.innerWidth, window.innerHeight) / 390));
    ov.style.setProperty('--s', s);
  }
  fit();
  window.addEventListener('resize', fit);
  ['pointerdown', 'touchstart', 'click', 'keydown'].forEach(function (e) {
    ov.addEventListener(
      e,
      function (ev) {
        ev.stopPropagation();
      },
      false,
    );
  });

  /* ---- ses ---- */
  var AC = window.AudioContext || window.webkitAudioContext,
    ctx = null,
    bus = null,
    nb = null;
  try {
    ctx = new AC();
    var comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -12;
    comp.ratio.value = 4;
    comp.connect(ctx.destination);
    bus = ctx.createGain();
    bus.gain.value = 0.9;
    bus.connect(comp);
    nb = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    var d = nb.getChannelData(0);
    for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  } catch (e) {
    ctx = null;
  }
  function tone(f, dur, type, v, delay, f2) {
    if (!ctx) return;
    var t = ctx.currentTime + (delay || 0),
      o = ctx.createOscillator(),
      g = ctx.createGain();
    o.type = type || 'sine';
    o.frequency.setValueAtTime(f, t);
    if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(v || 0.1, t + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g);
    g.connect(bus);
    o.start(t);
    o.stop(t + dur + 0.03);
  }
  function noise(dur, v, f1, delay, type, f2) {
    if (!ctx) return;
    var t = ctx.currentTime + (delay || 0),
      s = ctx.createBufferSource();
    s.buffer = nb;
    s.playbackRate.value = 0.8 + Math.random() * 0.4;
    var f = ctx.createBiquadFilter();
    f.type = type || 'lowpass';
    f.frequency.setValueAtTime(f1 || 1200, t);
    if (f2) f.frequency.exponentialRampToValueAtTime(f2, t + dur);
    var g = ctx.createGain();
    g.gain.setValueAtTime(v || 0.3, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f);
    f.connect(g);
    g.connect(bus);
    s.start(t);
    s.stop(t + dur + 0.05);
  }
  function sound() {
    if (!ctx || ctx.state !== 'running') return;
    noise(0.7, 0.22, 400, 0.25, 'bandpass', 3600);
    tone(500, 0.55, 'sine', 0.08, 0.3, 2600);
    tone(250, 0.6, 'triangle', 0.05, 0.25, 1300);
    tone(110, 0.45, 'sine', 0.32, 0.85, 48);
    noise(0.25, 0.18, 900, 0.85, 'lowpass', 200);
    [1568, 2093, 2637, 3136, 4186].forEach(function (f, i) {
      tone(f, 1, 'sine', 0.085 - i * 0.008, 0.85 + i * 0.05);
    });
    [0, 1, 2, 3, 4].forEach(function (i) {
      tone(880 + i * 110, 0.18, 'triangle', 0.03, 1.4 + i * 0.09);
    });
    tone(3951, 0.5, 'sine', 0.06, 2.05);
    tone(5274, 0.4, 'sine', 0.035, 2.13);
  }

  /* ---- akış ---- */
  var started = false;
  function finish() {
    ov.classList.add('fade');
    setTimeout(function () {
      if (ov.parentNode) ov.parentNode.removeChild(ov);
      if (st.parentNode) st.parentNode.removeChild(st);
      window.removeEventListener('resize', fit);
      try {
        if (ctx) ctx.close();
      } catch (e) {}
      try {
        window.dispatchEvent(new Event('lupix-intro-done'));
      } catch (e) {}
    }, 650);
  }
  function go() {
    if (started) return;
    started = true;
    ov.querySelector('.gate').hidden = true;
    ov.classList.add('go');
    sound();
    setTimeout(finish, 3500);
  }
  // DOKUN ekranı yok: animasyon kendiliğinden oynar. Takılmasın diye sayfa yüklenip
  // oyunun ilk hazırlığı bitince başlar (o ana kadar siyah ekran).
  function start() {
    if (ctx && ctx.state !== 'running') {
      try { var rp = ctx.resume(); if (rp && rp.catch) rp.catch(function () {}); } catch (e) {}
    }
    requestAnimationFrame(function () { requestAnimationFrame(go); });
  }
  if (document.readyState === 'complete') setTimeout(start, 60);
  else window.addEventListener('load', function () { setTimeout(start, 60); }, { once: true });
})();
