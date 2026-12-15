/* RNG GAUNTLET - manual pack opening.
 * The player unzips the pack by hand (drag / swipe, or tap). The rarity colour is
 * invisible until the first bit of progress, then it leaks out of the opening.
 * Three opening styles: tear (pull strip), zip (zipper slider), peel (foil lid).
 * API: PK.mount(spec) / PK.unmount() / PK.fast() / PK.setFast(b)
 * spec: {key, rr, color, n, total, last, isNew, title, card(): html, next(), skip()}
 */
(function () {
  'use strict';
  var G = window.gsap, RM = false;
  try { RM = matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}
  var PK = window.PK = {}, root = null, st = null, lastStyle = '', ac = null, nz = null;
  var STYLES = ['tear', 'zip', 'peel'];
  var HINT = { tear: 'Hold &amp; drag right to tear', zip: 'Drag the zipper right', peel: 'Swipe up to peel it open' };

  function $(s, r) { return (r || document).querySelector(s); }
  function muted() { return !!(window.S && S.mute); }
  function ctx() {
    if (ac) return ac;
    try {
      ac = new (window.AudioContext || window.webkitAudioContext)();
      var n = ac.createBuffer(1, Math.floor(ac.sampleRate * .6), ac.sampleRate), d = n.getChannelData(0), s = 99;
      for (var i = 0; i < d.length; i++) { s = (s * 1664525 + 1013904223) >>> 0; d[i] = (s / 4294967296) * 2 - 1; }
      nz = n;
    } catch (e) { ac = null; }
    if (ac && ac.state === 'suspended') ac.resume();
    return ac;
  }
  function noise(type, f0, f1, q, dur, g, t) {
    var s = ac.createBufferSource(), f = ac.createBiquadFilter(), v = ac.createGain();
    s.buffer = nz; f.type = type; f.Q.value = q;
    f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(Math.max(40, f1), t + dur);
    v.gain.setValueAtTime(.0001, t); v.gain.exponentialRampToValueAtTime(g, t + .012); v.gain.exponentialRampToValueAtTime(.001, t + dur);
    s.connect(f); f.connect(v); v.connect(ac.destination); s.start(t); s.stop(t + dur + .03);
  }
  function tone(type, f0, f1, dur, g, t) {
    var o = ac.createOscillator(), v = ac.createGain();
    o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
    v.gain.setValueAtTime(.0001, t); v.gain.exponentialRampToValueAtTime(g, t + .008); v.gain.exponentialRampToValueAtTime(.001, t + dur);
    o.connect(v); v.connect(ac.destination); o.start(t); o.stop(t + dur + .03);
  }
  function tick(style, p, v) {
    if (muted() || !ctx()) return;
    var t = ac.currentTime;
    try {
      if (style === 'zip') { tone('square', 2400 + p * 900, 2000 + p * 700, .014, .035, t); noise('highpass', 6500, 6000, .7, .018, .05, t); }
      else if (style === 'tear') noise('bandpass', 1600 + p * 3400, 1200 + p * 2600, 1.3, .08, Math.min(.2, .05 + v * 4), t);
      else noise('lowpass', 500 + p * 900, 380 + p * 500, .8, .13, .11, t);
    } catch (e) {}
    try { if (navigator.vibrate && !RM) navigator.vibrate(style === 'zip' ? 3 : 5); } catch (e) {}
  }
  function popSnd(rr) {
    if (muted() || !ctx()) return;
    var t = ac.currentTime;
    try {
      noise('bandpass', 350, 3800, 1.1, .42, .4, t);                       // whoosh out of the pack
      tone('sine', 260, 1100, .32, .13, t);
      var N = [660, 880, 1100, 1320, 1760];                                // sparkle arpeggio, longer for rarer pulls
      for (var i = 0; i < Math.min(N.length, 2 + rr); i++) tone('sine', N[i], N[i] * 1.01, .22 + i * .03, .07, t + .34 + i * .07);
    } catch (e) {}
  }
  function bass(rr) {
    if (muted() || !window.SF || !SF.hit) return;
    SF.unlock && SF.unlock();
    SF.hit(rr >= 7 ? 'gw' : rr >= 4 ? 'clutch' : 'make3');
    if (rr >= 6) setTimeout(function () { SF.hit('clutch'); }, 180);
  }

  PK.fast = function () { try { return localStorage.getItem('rngPkFast') === '1'; } catch (e) { return false; } };
  PK.setFast = function (b) { try { localStorage.setItem('rngPkFast', b ? '1' : '0'); } catch (e) {} };

  function seal(style) {
    if (style === 'tear') return '<div class="pkseal tear"><div class="sa"></div><div class="sb"></div></div>';
    if (style === 'zip') return '<div class="pkseal zip"><div class="zl"></div><div class="zt"></div><div class="zo"></div><div class="zs"></div></div>';
    return '<div class="pkseal peel"><div class="lidw"><div class="lidf">PEEL ▲</div><div class="lidb"></div></div></div>';
  }
  function html(sp, style) {
    return '<div class="pkhd"><small>' + (sp.total > 1 ? 'Pack ' + sp.n + ' of ' + sp.total : 'Your pack') + '</small><b class="pkh1">Open it</b><div class="pkttl"></div></div>' +
      '<div class="pkst" style="--pc:' + sp.color + '"><div class="pkbg"></div><div class="pkray"></div>' +
      '<div class="pkb"><div class="pkmouth"><div class="pkmg"></div></div><div class="pkbody"><div class="pkband">LEGENDS PACK</div><div class="pkvt">RNG <i>|</i> GAUNTLET</div><div class="pkq">?</div></div>' + seal(style) + '</div><div class="pkln"></div></div>' +
      '<div class="pkhint"><i>›››</i><span>' + HINT[style] + '</span></div><div class="pkpb"><s></s></div>' +
      '<div class="pkact"></div>' +
      '<div class="pkft"><button class="pkfast' + (PK.fast() ? ' on' : '') + '">⚡ FAST · ONLY DIAMOND+</button><button class="pkskip">⏭ SKIP</button></div>';
  }

  PK.mount = function (sp) {
    if (root && st && st.key === sp.key) return;
    PK.unmount();
    var style = window.PKSTYLE || STYLES[Math.floor(Math.random() * 3)];
    if (!window.PKSTYLE && style === lastStyle) style = STYLES[(STYLES.indexOf(style) + 1) % 3];
    lastStyle = style;
    root = document.createElement('div'); root.className = 'pkv'; root.style.setProperty('--pc', sp.color);
    root.innerHTML = html(sp, style);
    document.body.appendChild(root);
    st = { key: sp.key, sp: sp, style: style, tgt: 0, cur: 0, snd: 0, popped: false, dead: false, drag: null, stage: $('.pkst', root) };
    root.addEventListener('pointerdown', down);
    root.addEventListener('pointermove', move);
    root.addEventListener('pointerup', up);
    root.addEventListener('pointercancel', up);
    root.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowRight') { e.preventDefault(); st.tgt = Math.min(1, st.tgt + .12); } });
    st.stage.tabIndex = 0;
    $('.pkfast', root).onclick = function (e) { e.stopPropagation(); PK.setFast(!PK.fast()); this.classList.toggle('on', PK.fast()); };
    $('.pkskip', root).onclick = function (e) { e.stopPropagation(); if (sp.skip) sp.skip(); };
    ctx();
    loop();
  };
  PK.unmount = function () {
    if (st) { st.dead = true; cancelAnimationFrame(st.raf); }
    if (root && root.parentNode) root.parentNode.removeChild(root);
    root = null; st = null;
  };

  function down(e) {
    if (!st || st.popped || e.target.closest('button')) return;
    var w = st.stage.getBoundingClientRect().width || 220;
    st.drag = { id: e.pointerId, x: e.clientX, y: e.clientY, p0: st.tgt, w: w, t: Date.now(), moved: 0 };
    try { root.setPointerCapture(e.pointerId); } catch (x) {}
    ctx();
  }
  function move(e) {
    var d = st && st.drag; if (!d || e.pointerId !== d.id) return;
    var dx = e.clientX - d.x, dy = e.clientY - d.y;
    d.moved = Math.max(d.moved, Math.abs(dx), Math.abs(dy));
    var k = st.style === 'peel' ? Math.max(dx, -dy) : dx;
    st.tgt = Math.max(0, Math.min(1, d.p0 + k / (d.w * .95)));
    st.stage.style.setProperty('--tilt', (Math.max(-1, Math.min(1, dx / 160)) * 3).toFixed(2));
  }
  function up(e) {
    var d = st && st.drag; if (!d || e.pointerId !== d.id) return;
    st.drag = null;
    st.stage.style.setProperty('--tilt', 0);
    if (d.moved < 8 && Date.now() - d.t < 400) st.tgt = Math.min(1, st.tgt + .16);   // tap = small tug
  }

  function apply(p) {
    var s = st.stage, g = Math.min(1, p * 2.4);
    s.style.setProperty('--p', p.toFixed(4));
    s.style.setProperty('--g', st.style === 'peel' && p > 0 ? Math.min(1, p * 2).toFixed(3) : g.toFixed(3));
    s.style.setProperty('--pw', st.style === 'peel' ? (p > 0 ? 1 : 0) : p.toFixed(4));
    root.style.setProperty('--pbp', p.toFixed(3));
    var pb = $('.pkpb', root); if (pb) pb.style.setProperty('--pbp', p.toFixed(3));
    var h = $('.pkh1', root);
    if (h && p > .02 && !st.popped) h.textContent = p < .5 ? 'Something is in there…' : 'Almost…';
  }
  function loop() {
    if (!st || st.dead) return;
    var d = st.tgt - st.cur;
    st.cur += d * .32;
    if (Math.abs(d) < .0006) st.cur = st.tgt;
    apply(st.cur);
    var step = st.style === 'zip' ? .022 : .035;
    if (Math.abs(st.cur - st.snd) >= step) { tick(st.style, st.cur, Math.abs(d)); st.snd = st.cur; }
    if (st.cur >= .985 && !st.popped) { st.cur = st.tgt = 1; apply(1); pop(); return; }
    st.raf = requestAnimationFrame(loop);
  }

  function pop() {
    var sp = st.sp, rr = sp.rr, I = Math.max(1, rr - 2), stage = st.stage;
    st.popped = true; stage.classList.add('go');
    var hint = $('.pkhint', root), pb = $('.pkpb', root); if (hint) hint.style.visibility = 'hidden'; if (pb) pb.style.visibility = 'hidden';
    var h1 = $('.pkh1', root), ttl = $('.pkttl', root); if (h1) h1.style.opacity = 0;
    ttl.textContent = sp.title;
    var card = document.createElement('div'); card.className = 'pkcard'; card.innerHTML = sp.card();
    stage.appendChild(card);
    var fl = document.createElement('div'); fl.className = 'pkflash'; root.appendChild(fl);
    popSnd(rr);
    try { if (navigator.vibrate && !RM) navigator.vibrate([20, 30, 60 + rr * 12]); } catch (e) {}
    var act = $('.pkact', root);
    function finish() {
      var nb = sp.isNew ? '<div class="pknew">✨ NEW · ADDED TO COLLECTION</div>' : '';
      act.innerHTML = nb + '<button class="btn pknx">' + (sp.last ? 'REVEAL BOARD ▶' : 'NEXT PACK ▶') + '</button>';
      $('.pknx', act).onclick = function (e) { e.stopPropagation(); if (sp.next) sp.next(); };
      var sk = $('.pkskip', root); if (sk) sk.style.display = 'none';
    }
    if (!G || RM) {
      $('.pkb', root).style.display = 'none';
      card.style.opacity = 1; card.style.transform = 'translate(-50%,-50%)'; ttl.style.opacity = 1;
      bass(rr); finish(); return;
    }
    G.set(card, { xPercent: -50, yPercent: -50, opacity: 0 });
    var tl = G.timeline();
    tl.to([$('.pkln', root), $('.pkray', root)], { opacity: 0, duration: .45, ease: 'power2.in' }, .05);
    tl.to(fl, { opacity: .95, duration: .1, ease: 'power2.out' }, 0).to(fl, { opacity: 0, duration: .55, ease: 'power2.in' }, .1);
    tl.to($('.pkb', root), { y: '20%', scale: .88, opacity: 0, duration: .5, ease: 'power3.in' }, .08);
    tl.to($('.pkbg', root), { opacity: 1, scale: 1.5, duration: .5 }, 0);
    tl.fromTo(card, { opacity: 0, scale: .35, y: 70, rotation: -7 }, { opacity: 1, scale: 1.16, y: -14, rotation: 0, duration: .5, ease: 'back.out(2.1)' }, .16);
    tl.call(function () {                                           // the slam: bass + shake + shockwave + sparks
      bass(rr);
      shockwave(I); sparks(8 + rr * 5);
      shake(I);
    }, null, .58);
    tl.to(card, { scale: 1, y: 0, duration: .32, ease: 'power2.out' }, .62);
    tl.fromTo(ttl, { opacity: 0, scale: 2.4 }, { opacity: 1, scale: 1, duration: .38, ease: 'back.out(2)' }, .66);
    tl.call(finish, null, 1.05);
  }
  function shockwave(I) {
    for (var i = 0; i < (I >= 3 ? 2 : 1); i++) {
      var r = document.createElement('div'); r.className = 'pkrg'; st.stage.appendChild(r);
      G.fromTo(r, { scale: .3, opacity: .95 }, { scale: 3.2 + I * .7, opacity: 0, duration: .75, delay: i * .12, ease: 'power2.out', onComplete: function () { this.targets()[0].remove(); } });
    }
  }
  function sparks(n) {
    n = Math.min(n, 54);
    for (var i = 0; i < n; i++) {
      var s = document.createElement('div'); s.className = 'pksp' + (i % 3 ? '' : ' w'); st.stage.appendChild(s);
      var a = Math.random() * 6.283, d = 90 + Math.random() * 190;
      G.fromTo(s, { x: 0, y: 0, scale: 1.2, opacity: 1 }, { x: Math.cos(a) * d, y: Math.sin(a) * d - 30, scale: 0, opacity: 0, duration: .7 + Math.random() * .7, ease: 'power3.out', onComplete: function () { this.targets()[0].remove(); } });
    }
  }
  function shake(I) {
    var amp = 6 + I * 5;
    G.fromTo(root, { x: -amp, y: I >= 3 ? amp * .6 : 0 }, { x: 0, y: 0, duration: .75 + I * .08, ease: 'elastic.out(2.6,.13)', clearProps: 'transform' });
    if (I >= 4) G.fromTo(root, { scale: 1.035 }, { scale: 1, duration: .5, ease: 'power3.out', clearProps: 'transform' });
  }
})();
