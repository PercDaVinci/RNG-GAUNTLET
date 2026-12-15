/*
 * RNG GAUNTLET - FX layer (GSAP + Lottie)
 * ---------------------------------------------------------------
 * Progressive enhancement only. If GSAP / lottie-web / the JSON files are
 * missing (or the page is opened from file://, where fetch() is blocked),
 * the game keeps working with its original CSS animations.
 *
 * Gameplay code never depends on this file. It only:
 *   - exposes  window.FX.tag()  (inline Lottie placeholders)
 *   - exposes  window.FX.post() (called at the end of render())
 *   - reads    S.fxSlam / S.rev / S.rv / S.ph / S.tab / S.modal (read only,
 *              except S.fxSlam which it clears)
 * It uses its OWN RNG so Math.random() sequences used by the game are untouched.
 */
(function () {
  'use strict';
  var G = window.gsap, LT = window.lottie;
  var script = document.currentScript;
  var BASE = script && script.src ? script.src.replace(/js\/[^\/]*$/, '') : 'assets/';
  var ANIM = BASE + 'animations/';
  if (LT && location.protocol === 'file:') {   // fetch() of local JSON is blocked on file:// - skip quietly
    console.info('[FX] Lottie disabled on file:// (serve over http(s) to enable); GSAP effects still run.');
    LT = null;
  }
  var FX = (window.FX = { ok: !!G, lottie: !!LT, version: '1.0' });
  var RM = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  FX.reducedMotion = RM;
  if (window.matchMedia) { try { matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', function (e) { RM = e.matches; FX.reducedMotion = RM; }); } catch (e) {} }

  /* private RNG (mulberry32) - never touches Math.random */
  var seed = (Date.now() ^ ((performance.now() * 1000) | 0)) >>> 0;
  function rnd() {
    seed = (seed + 0x6d2b79f5) | 0;
    var t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  FX.rnd = rnd;

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* ---------- CSS (injected so the HTML needs no edits) ---------- */
  var css = document.createElement('style');
  css.textContent = [
    '.lt{display:inline-block;vertical-align:middle;line-height:1;position:relative}',
    '.lt>div{width:100%;height:100%}.lt svg{display:block}',
    '.fxr h1,.fxr .rvc{animation:none!important}',
    '.fxr{background:radial-gradient(circle,#000e,#000f)!important;backdrop-filter:blur(3px)}.fxr h1,.fxr>.btn{position:relative;z-index:3}.fxr .stage{z-index:2}',
    '.fxr .stage{position:relative;width:260px;height:340px;perspective:1100px}',
    '.fxr .flip{position:absolute;inset:0;transform-style:preserve-3d}',
    '.fxr .rvc,.fxr .bk{backface-visibility:hidden;-webkit-backface-visibility:hidden}',
    '.fxr .rvc{position:absolute;inset:0;width:auto!important;min-height:0!important}',
    '.fxr .bk{position:absolute;inset:0;transform:rotateY(180deg);border-radius:12px;border:2px solid var(--rc);display:grid;place-items:center;font:900 80px system-ui;color:var(--rc);',
    'background:repeating-linear-gradient(45deg,#0b1220 0 10px,#111b30 10px 20px);box-shadow:0 0 40px -6px var(--rc)}',
    '.fxr .pk3{position:absolute;left:50%;top:50%;width:200px;height:290px;margin:-145px 0 0 -100px;border-radius:14px;',
    'background:linear-gradient(160deg,var(--rc),#0b1220 70%);border:2px solid #fff6;box-shadow:0 0 50px -4px var(--rc);',
    'display:grid;place-items:center;font:900 28px system-ui;letter-spacing:3px;color:#fff;text-shadow:0 2px 10px #0008}',
    '.fxr .pk3{pointer-events:none}'+
    '.fxr .pk3.t{clip-path:inset(0 0 50% 0)}.fxr .pk3.b{clip-path:inset(50% 0 0 0)}',
    '.fxr .rays{position:absolute;left:50%;top:50%;width:900px;height:900px;margin:-450px 0 0 -450px;pointer-events:none;border-radius:50%;opacity:0;',
    'background:repeating-conic-gradient(from 0deg,var(--rc) 0 6deg,transparent 6deg 18deg);',
    '-webkit-mask:radial-gradient(circle,#000 0,transparent 52%);mask:radial-gradient(circle,#000 0,transparent 52%)}',
    '.fxr .dot{position:absolute;left:50%;top:50%;width:8px;height:8px;margin:-4px;border-radius:50%;background:var(--rc);box-shadow:0 0 10px var(--rc);pointer-events:none}',
    '.fxflash{position:fixed;inset:0;background:#fff;opacity:0;pointer-events:none;z-index:40}',
    '.fxring{position:fixed;border:3px solid var(--rc,#fff);border-radius:50%;pointer-events:none;z-index:25;box-shadow:0 0 18px var(--rc,#fff)}',
    '.fxconf{position:fixed;inset:0;pointer-events:none;z-index:35;overflow:hidden}',
    '.fxconf i{position:absolute;top:-20px;width:9px;height:14px;border-radius:2px}',
    '.fxov{position:fixed;pointer-events:none;z-index:36}',
    '.c.fxt{will-change:transform}'
  ].join('');
  document.head.appendChild(css);

  /* ---------- Lottie JSON loading (local files only) ---------- */
  var cache = {}, warned = false;
  function load(name) {
    if (!LT) return Promise.reject(new Error('lottie missing'));
    if (cache[name]) return cache[name];
    cache[name] = fetch(ANIM + name + '.json').then(function (r) {
      if (!r.ok) throw new Error(name + ' HTTP ' + r.status);
      return r.json();
    }).catch(function (e) {
      if (!warned) { warned = true; console.warn('[FX] Lottie animations unavailable (' + e.message + '); using fallbacks. Serve the folder over http(s) to enable them.'); }
      delete cache[name];
      throw e;
    });
    return cache[name];
  }
  FX.preload = function () { ['loading-ball', 'check-pop', 'glow-pulse', 'sparkle-burst', 'confetti'].forEach(function (n) { load(n).catch(function () {}); }); };
  if (LT) FX.preload();

  /* ---------- keyed in-DOM Lottie hosts (survive render() rewrites) ---------- */
  var hosts = {};          // key -> {box, anim, name}
  var seen = {};           // per-render ordinal counter
  FX.tag = function (name, o) {
    o = o || {};
    var n = (seen[name] = (seen[name] || 0) + 1);
    var sz = o.size || 32, fb = o.fallback == null ? '' : o.fallback;
    return '<span class="lt" data-lottie="' + name + '" data-k="' + name + '#' + n + '" data-loop="' + (o.loop ? 1 : 0) +
      '" style="width:' + sz + 'px;height:' + sz + 'px;font-size:' + Math.round(sz * 0.8) + 'px">' + fb + '</span>';
  };
  function seat() {
    var live = {};
    $$('.lt[data-lottie]').forEach(function (el) {
      var key = el.getAttribute('data-k'), name = el.getAttribute('data-lottie'), rec = hosts[key];
      live[key] = 1;
      if (!LT) return;                              // fallback text stays
      if (!rec || rec.name !== name) {
        if (rec) destroyHost(key);
        rec = hosts[key] = { name: name, box: document.createElement('div'), anim: null, dead: false };
        var loop = el.getAttribute('data-loop') === '1', box = rec.box;
        load(name).then(function (data) {
          if (rec.dead) return;
          rec.anim = LT.loadAnimation({ container: box, renderer: 'svg', loop: loop, autoplay: !RM, animationData: data,
            rendererSettings: { preserveAspectRatio: 'xMidYMid meet' } });
          if (RM) rec.anim.goToAndStop(loop ? 10 : 9999, true);
          else if (name === 'check-pop') rec.anim.goToAndPlay(5, true);   // skip the bare first frames
          el.__fb = null;
          rec.ready = true;
          var host = box.parentNode;
          if (host) { Array.prototype.slice.call(host.childNodes).forEach(function (c) { if (c !== box) host.removeChild(c); }); }
        }).catch(function () {});
      }
      if (el.firstChild !== rec.box || el.childNodes.length !== 1) {
        if (rec.ready) el.textContent = '';
        el.appendChild(rec.box);
      }
    });
    Object.keys(hosts).forEach(function (k) { if (!live[k]) destroyHost(k); });
  }
  function destroyHost(k) {
    var r = hosts[k]; if (!r) return;
    r.dead = true; try { r.anim && r.anim.destroy(); } catch (e) {}
    delete hosts[k];
  }

  /* ---------- one-shot overlay Lottie ---------- */
  FX.play = function (name, o) {
    o = o || {};
    if (!LT || RM) return;
    load(name).then(function (data) {
      var el = document.createElement('div');
      el.className = 'fxov' + (o.parent ? ' in' : '');
      var w = o.w || 160, h = o.h || w;
      el.style.cssText = 'left:' + ((o.x || 0) - w / 2) + 'px;top:' + ((o.y || 0) - h / 2) + 'px;width:' + w + 'px;height:' + h + 'px';
      if (o.full) el.style.cssText = 'left:0;top:0;width:100%;height:60%;opacity:.85';       // confetti: top 60% of screen, not stretched
      if (o.parent) { el.style.cssText = 'position:absolute;left:50%;top:50%;margin:' + (-h / 2) + 'px 0 0 ' + (-w / 2) + 'px;width:' + w + 'px;height:' + h + 'px;z-index:0'; o.parent.insertBefore(el, o.parent.firstChild); }
      else document.body.appendChild(el);
      var a = LT.loadAnimation({ container: el, renderer: 'svg', loop: !!o.loop, autoplay: true, animationData: data,
        rendererSettings: { preserveAspectRatio: 'xMidYMid meet' } });
      var end = function () { try { a.destroy(); } catch (e) {} el.remove(); };
      if (!o.loop) a.addEventListener('complete', end);
      el.__kill = end;
      if (o.full && G) G.to(el, { opacity: 0, delay: 1.5, duration: .6, onComplete: end });
      if (o.keepRef) o.keepRef(el);
    }).catch(function () {});
  };

  /* ---------- confetti (Lottie, GSAP fallback) ---------- */
  var COLORS = ['#fbbf24', '#f97316', '#38bdf8', '#a855f7', '#22c55e', '#f43f5e', '#fff'];
  FX.confetti = function () {
    if (RM) return;
    if (!LT) { fallbackConfetti(); return; }
    load('confetti').then(function () { FX.play('confetti', { full: true }); }).catch(fallbackConfetti);
  };
  function fallbackConfetti() {
    if (!G) return;
    var box = document.createElement('div'); box.className = 'fxconf'; document.body.appendChild(box);
    for (var i = 0; i < 46; i++) {
      var p = document.createElement('i');
      p.style.left = rnd() * 100 + '%'; p.style.background = COLORS[(rnd() * COLORS.length) | 0]; box.appendChild(p);
      G.to(p, { y: innerHeight + 60, x: (rnd() - .5) * 160, rotation: rnd() * 720, duration: 1.6 + rnd() * 1.4, delay: rnd() * .5, ease: 'power1.in' });
    }
    G.delayedCall(3.6, function () { box.remove(); });
  }

  /* ---------- draft slam (rarity specific, all cards at once) ---------- */
  var SLAM = [ // y, rot, scale, dur, ease
    [-60, 0, 1, .35, 'back.out(2)'], [-90, -3, 1, .4, 'back.out(2.4)'], [-130, 0, 1.1, .42, 'power3.in'],
    [-170, 4, 1.15, .45, 'bounce.out'], [-240, 0, 1.3, .55, 'bounce.out'], [-240, 0, 1.3, .55, 'bounce.out'] /* emerald = diamond */, [-300, -6, 1.45, .6, 'bounce.out'], [-360, 0, 1.7, .7, 'bounce.out']
  ];
  function slam() {
    var cards = $$('#bd .c');
    if (!cards.length) return;
    var maxr = 0, shake = false;
    cards.forEach(function (c) {
      if (c.classList.contains('lk')) return;
      var m = /\br(\d)\b/.exec(c.className), rr = m ? +m[1] : 0, P = SLAM[rr];
      maxr = Math.max(maxr, rr);
      var small = innerWidth < 500, Y = small ? Math.max(P[0], -150) : P[0], Sc = small ? Math.min(P[2], 1.25) : P[2];
      c.style.zIndex = 5 + rr;
      G.from(c, { y: Y, rotation: P[1], scale: Sc, opacity: 0, duration: P[3], ease: P[4], clearProps: 'transform,opacity,zIndex' });
      if (rr >= 3) {
        G.delayedCall(P[3] * .7, function () { ring(c, rr); });
      }
      if (rr >= 6 && !shake) shake = true;
    });
    if (shake) G.delayedCall(.5, function () {
      G.fromTo('#app', { x: -7 }, { x: 0, duration: .5, ease: 'elastic.out(2,.15)', clearProps: 'transform' });
    });
  }
  function ring(c, rr) {
    if (!document.body.contains(c)) return;
    var b = c.getBoundingClientRect(), r = document.createElement('div');
    r.className = 'fxring';
    r.style.cssText = 'left:' + (b.left + b.width / 2 - 30) + 'px;top:' + (b.top + b.height / 2 - 30) + 'px;width:60px;height:60px;--rc:' + (c.style.getPropertyValue('--rc') || '#fff');
    document.body.appendChild(r);
    G.to(r, { scale: 3 + rr * .4, opacity: 0, duration: .55, ease: 'power2.out', onComplete: function () { r.remove(); } });
    if (rr >= 6) FX.play('sparkle-burst', { x: b.left + b.width / 2, y: b.top + b.height / 2, w: 150 });
  }

  /* ---------- cinematic reveal: pack -> tear -> 3D flip ---------- */
  var revKey = null;
  function reveal() {
    var rv = $('.rv.fxr');
    if (!rv) { revKey = null; return; }
    var key = (S.rv | 0) + ':' + (S.rev || []).join(',');
    var replay = key !== revKey;   // a re-render of the same pull (e.g. mute toggle) must not replay the pack
    revKey = key;
    var card = $('.rvc', rv), h1 = $('h1', rv), btn = $('.btn', rv);
    var rc = card.style.getPropertyValue('--rc') || '#fff';
    var rr = +((/\br(\d)\b/.exec(card.className) || [0, 4])[1]);
    rv.style.setProperty('--rc', rc);
    var stage = document.createElement('div'); stage.className = 'stage';
    var flip = document.createElement('div'); flip.className = 'flip';
    var bk = document.createElement('div'); bk.className = 'bk'; bk.textContent = '?';
    var rays = document.createElement('div'); rays.className = 'rays';
    card.parentNode.insertBefore(stage, card);
    stage.appendChild(rays); stage.appendChild(flip); flip.appendChild(card); flip.appendChild(bk);
    if (RM || !replay) { return; }
    var t = rr >= 7 ? 'LEGENDARY' : rr == 6 ? 'GALAXY' : rr == 5 ? 'EMERALD' : 'DIAMOND';
    var top = document.createElement('div'), bot = document.createElement('div');
    top.className = 'pk3 t'; bot.className = 'pk3 b'; top.textContent = bot.textContent = t;
    stage.appendChild(top); stage.appendChild(bot);
    G.set(flip, { rotationY: 180, scale: .7, opacity: 0 });
    G.set([h1, btn], { opacity: 0 });
    var flash = document.createElement('div'); flash.className = 'fxflash'; document.body.appendChild(flash);
    var tl = G.timeline({ onComplete: function () { flash.remove(); top.remove(); bot.remove(); tilt(stage, flip); } });
    rv.__tl = tl;
    tl.fromTo([top, bot], { y: -520, rotation: -8 }, { y: 0, rotation: 0, duration: .55, ease: 'bounce.out' })
      .to([top, bot], { x: '+=10', yoyo: true, repeat: 5, duration: .05, ease: 'none' }, '+=.05')
      .to([top, bot], { scale: 1.08, duration: .25, ease: 'power2.in' })
      .to(top, { y: -40, rotation: -5, duration: .22, ease: 'power2.out' })
      .to(bot, { y: 40, rotation: 5, duration: .22, ease: 'power2.out' }, '<')
      .to(flash, { opacity: .6, duration: .1 }, '>-0.05')
      .to([top, bot], { opacity: 0, y: function (i) { return i ? 200 : -200; }, duration: .35, ease: 'power2.in' }, '<')
      .to(flash, { opacity: 0, duration: .35 })
      .set(flip, { opacity: 1 }, '<')
      .to(rays, { opacity: .32, duration: .4 }, '<')
      .to(rays, { rotation: 120, duration: 4, ease: 'none' }, '<')
      .to(flip, { rotationY: 0, scale: 1, duration: .9, ease: 'back.out(1.5)' }, '<.05')
      .call(function () { burst(stage, rr); }, null, '<.45')
      .fromTo(h1, { opacity: 0, scale: .3, letterSpacing: '30px' }, { opacity: 1, scale: 1, letterSpacing: '4px', duration: .6, ease: 'back.out(2)' }, '<.2')
      .to(btn, { opacity: 1, duration: .4 }, '>-0.1');
    // reveal the two halves flying off while the flash is up

    rv.addEventListener('click', function (e) { if (e.target.closest('.btn')) return; tl.progress(1); }, { once: true });
  }
  function burst(stage, rr) {
    var n = 14 + rr * 4;
    for (var i = 0; i < n; i++) {
      var d = document.createElement('div'); d.className = 'dot'; stage.appendChild(d);
      var a = rnd() * 6.283, r = 120 + rnd() * 200;
      G.fromTo(d, { x: 0, y: 0, scale: 1.2, opacity: 1 }, { x: Math.cos(a) * r, y: Math.sin(a) * r, scale: 0, opacity: 0, duration: .8 + rnd() * .6, ease: 'power3.out', onComplete: function () { this.targets()[0].remove(); } });
    }
    var b = stage.getBoundingClientRect();
    FX.play('sparkle-burst', { parent: stage, w: 340 });
    if (rr >= 7) FX.play('glow-pulse', { parent: stage, w: 520, loop: false });
  }
  function tilt(stage, flip) {
    if (!document.body.contains(stage)) return;
    stage.addEventListener('mousemove', function (e) {
      var b = stage.getBoundingClientRect(), x = (e.clientX - b.left) / b.width - .5, y = (e.clientY - b.top) / b.height - .5;
      G.to(flip, { rotationY: x * 24, rotationX: -y * 24, duration: .3, ease: 'power2.out' });
    });
    stage.addEventListener('mouseleave', function () { G.to(flip, { rotationY: 0, rotationX: 0, duration: .5, ease: 'power2.out' }); });
  }

  /* ---------- menu / modal transitions ---------- */
  var lastKey = null;
  function menu() {
    var m = S.modal, key = S.tab + '|' + S.ph + '|' + (m ? (m === 'squad' ? 'squad' : 'box' + m.box) : '') + '|' + !!(S.rev && S.rv < S.rev.length);
    var first = lastKey === null, changed = key !== lastKey;
    lastKey = key;
    if (first || !changed || RM) return;
    var kids = $$('#app > *:not(.tabs):not(.rv):not(.mo):not(.toast)');
    if (kids.length) G.from(kids, { opacity: 0, y: 16, duration: .32, stagger: .035, ease: 'power2.out', clearProps: 'transform,opacity' });
    var mo = $('.mo > div');
    if (mo) G.from(mo, { opacity: 0, scale: .94, y: 20, duration: .3, ease: 'back.out(1.6)', clearProps: 'transform,opacity' });
  }

  /* ---------- hover tilt for cards ---------- */
  function hoverTilt() {
    if (RM || !G) return;
    document.addEventListener('mousemove', function (e) {
      var c = e.target.closest && e.target.closest('.c');
      if (!c || c.closest('.rolling') || c.closest('.rv') || c.closest('.mo')) return;
      if (typeof S !== 'undefined' && S.ph === 'draft' && !S.paused) return;      // never during the spin
      var b = c.getBoundingClientRect(), x = (e.clientX - b.left) / b.width - .5, y = (e.clientY - b.top) / b.height - .5;
      G.to(c, { rotationY: x * 14, rotationX: -y * 14, transformPerspective: 700, duration: .25, ease: 'power2.out', overwrite: 'auto' });
    }, { passive: true });
    document.addEventListener('mouseout', function (e) {
      var c = e.target.closest && e.target.closest('.c');
      if (c && !c.contains(e.relatedTarget)) G.to(c, { rotationX: 0, rotationY: 0, duration: .35, ease: 'power2.out', clearProps: 'transform' });
    }, { passive: true });
  }
  if (G) hoverTilt();

  /* ---------- one-shot triggers keyed on game phase ---------- */
  var fired = {};
  function phase() {
    var k = S.ph === 'won' ? 'won' + S.stage : S.ph === 'champ' ? 'champ' + (S.endless ? 'e' : '') : null;
    if (k && !fired[k]) { fired[k] = 1; FX.confetti(); }
  }

  /* ---------- entry point called at the end of render() ---------- */
  FX.post = function () {
    try {
      seat();
      seen = {};
      if (!G || typeof S === 'undefined') return;
      menu();
      reveal();
      phase();
      if (S.fxSlam && !(S.rev && S.rv < S.rev.length)) { S.fxSlam = 0; if (!RM) slam(); }
    } catch (e) { console.warn('[FX]', e); }
  };
  FX.reset = function () { fired = {}; };
})();
