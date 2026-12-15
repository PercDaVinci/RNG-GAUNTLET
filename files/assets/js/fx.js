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
    '.fxr .pk3{background:linear-gradient(160deg,var(--pc,#64748b),#0b1220 70%)!important}',
    '.fxc{position:absolute;inset:0;pointer-events:none;z-index:1}',
    '.fxvig{position:absolute;inset:0;pointer-events:none;opacity:0;background:radial-gradient(ellipse at 50% 50%,transparent 38%,var(--rc) 150%);mix-blend-mode:screen;z-index:0}',
    '.fxr.busy{cursor:pointer}',
    '.fxname{position:absolute;left:0;right:0;top:50%;margin-top:-34px;text-align:center;font:900 clamp(30px,9vw,56px) system-ui;color:#fff;z-index:5;pointer-events:none;text-shadow:0 0 18px var(--rc),0 0 46px var(--rc),0 4px 0 #0008;white-space:nowrap}',
    '.fxsil{position:absolute;inset:0;--sg:0;pointer-events:none;filter:drop-shadow(0 0 calc(10px + 26px*var(--sg)) var(--rc))}',
    '.fxsil .c.cv{position:absolute;inset:0;width:auto!important;height:auto!important;min-height:0!important}',
    '.fxpil{position:absolute;left:50%;top:-60%;width:140px;height:220%;margin-left:-70px;transform-origin:50% 50%;background:linear-gradient(90deg,transparent,var(--rc),#fff,var(--rc),transparent);filter:blur(10px);mix-blend-mode:screen;pointer-events:none;transform:scaleY(.2);z-index:0}',
    '.fxnew{position:relative;z-index:3;font:800 12px system-ui;letter-spacing:2px;color:#fff;background:linear-gradient(90deg,#ef4444,#f59e0b);padding:5px 14px;border-radius:99px;box-shadow:0 0 18px #ef4444aa;margin-top:10px}',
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
  /* ---------- canvas particle layer (own RNG, additive glow, auto-stops) ---------- */
  var Part = (function () {
    function mk(cv) {
      var ctx = cv.getContext('2d'), L = [], raf = 0, W = 0, H = 0, dpr = Math.min(2, window.devicePixelRatio || 1), last = 0, dead = false;
      function size() { var b = cv.parentNode.getBoundingClientRect(); W = b.width; H = b.height; cv.width = W * dpr; cv.height = H * dpr; cv.style.width = W + 'px'; cv.style.height = H + 'px'; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
      size();
      var o = {
        cx: function () { return W / 2; }, cy: function () { return H * .5; },
        add: function (q) { if (L.length < 420) L.push(q); },
        /* motes spawn on a wide ring and spiral into the pack: the "energy buildup" */
        converge: function (n, col, cx, cy) {
          for (var i = 0; i < n; i++) {
            var a = rnd() * 6.283, d = Math.max(W, H) * (.45 + rnd() * .35);
            o.add({ k: 'c', x: cx + Math.cos(a) * d, y: cy + Math.sin(a) * d, tx: cx, ty: cy, a: a, d: d, sp: .55 + rnd() * .5, r: 1 + rnd() * 2.2, col: col, life: 1, age: 0, w: (rnd() - .5) * 2 });
          }
        },
        burst: function (n, col, cx, cy, pow, grav) {
          for (var i = 0; i < n; i++) {
            var a = rnd() * 6.283, v = (pow || 380) * (.25 + rnd() * .75);
            o.add({ k: 'b', x: cx, y: cy, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 30, g: grav == null ? 260 : grav, r: 1.2 + rnd() * 2.8, col: col, life: 1, dec: .55 + rnd() * .9, tr: [] });
          }
        },
        ring: function (col, cx, cy, mx, dur) { o.add({ k: 'r', x: cx, y: cy, r0: 10, r1: mx, col: col, life: 1, dec: 1 / (dur || .8) }); },
        rise: function (n, col) { for (var i = 0; i < n; i++) o.add({ k: 'e', x: rnd() * W, y: H + 10, vy: -(40 + rnd() * 90), vx: (rnd() - .5) * 30, r: .8 + rnd() * 2, col: col, life: 1, dec: .25 + rnd() * .3 }); },
        stars: function (n) { for (var i = 0; i < n; i++) o.add({ k: 's', x: rnd() * W, y: rnd() * H, r: .6 + rnd() * 1.6, col: rnd() < .5 ? '#fff' : '#c4b5fd', ph: rnd() * 6.28, life: 1, dec: .2 + rnd() * .25 }); },
        clear: function () { L.length = 0; ctx.clearRect(0, 0, W, H); },
        stop: function () { dead = true; cancelAnimationFrame(raf); L.length = 0; if (cv.parentNode) ctx.clearRect(0, 0, W, H); },
        draw: function (now) {
          if (dead || !document.body.contains(cv)) { dead = true; return; }
          var dt = Math.min(.05, (now - (last || now)) / 1000); last = now;
          ctx.clearRect(0, 0, W, H); ctx.globalCompositeOperation = 'lighter';
          for (var i = L.length - 1; i >= 0; i--) {
            var q = L[i];
            if (q.k === 'c') {                       // accelerate toward centre with a swirl
              q.age += dt * q.sp; var t = Math.min(1, q.age / 1.5), e = t * t;
              var rad = q.d * (1 - e), an = q.a + q.w * t * 2.2;
              q.x = q.tx + Math.cos(an) * rad; q.y = q.ty + Math.sin(an) * rad;
              var al = Math.min(1, t * 3) * (1 - Math.max(0, t - .85) / .15);
              glow(q.x, q.y, q.r * (1 + t * 1.2), q.col, al);
              if (t >= 1) L.splice(i, 1);
            } else if (q.k === 'b') {
              q.vy += q.g * dt; q.vx *= .992; q.x += q.vx * dt; q.y += q.vy * dt; q.life -= q.dec * dt;
              q.tr.push(q.x, q.y); if (q.tr.length > 12) q.tr.splice(0, 2);
              ctx.strokeStyle = q.col; ctx.lineWidth = q.r * .7; ctx.globalAlpha = Math.max(0, q.life) * .5; ctx.beginPath();
              for (var k = 0; k < q.tr.length; k += 2) k ? ctx.lineTo(q.tr[k], q.tr[k + 1]) : ctx.moveTo(q.tr[k], q.tr[k + 1]); ctx.stroke();
              glow(q.x, q.y, q.r, q.col, Math.max(0, q.life));
              if (q.life <= 0) L.splice(i, 1);
            } else if (q.k === 'r') {
              q.life -= q.dec * dt; var u = 1 - Math.max(0, q.life), rr = q.r0 + (q.r1 - q.r0) * (1 - Math.pow(1 - u, 3));
              ctx.globalAlpha = Math.max(0, q.life); ctx.strokeStyle = q.col; ctx.lineWidth = 3 + 8 * q.life; ctx.beginPath(); ctx.arc(q.x, q.y, rr, 0, 6.283); ctx.stroke();
              if (q.life <= 0) L.splice(i, 1);
            } else if (q.k === 'e') {
              q.x += q.vx * dt; q.y += q.vy * dt; q.life -= q.dec * dt; glow(q.x, q.y, q.r, q.col, Math.max(0, q.life) * .8);
              if (q.life <= 0 || q.y < -10) L.splice(i, 1);
            } else if (q.k === 's') {
              q.ph += dt * 3; q.life -= q.dec * dt * .2; glow(q.x, q.y, q.r, q.col, Math.max(0, q.life) * (.4 + .6 * Math.abs(Math.sin(q.ph))));
              if (q.life <= 0) L.splice(i, 1);
            }
          }
          ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
          raf = requestAnimationFrame(o.draw);
        }
      };
      function glow(x, y, r, col, al) {
        var g = ctx.createRadialGradient(x, y, 0, x, y, r * 4); g.addColorStop(0, col); g.addColorStop(1, 'transparent');
        ctx.globalAlpha = Math.max(0, Math.min(1, al)); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r * 4, 0, 6.283); ctx.fill();
      }
      o.start = function () { raf = requestAnimationFrame(o.draw); };
      return o;
    }
    return { make: mk };
  })();
  FX.Part = Part;

  /* ---------- gacha opening: pack -> energy -> rarity -> silhouette -> card -> flip -> presentation -> collection ---------- */
  var TIER = { 4: 'DIAMOND', 5: 'EMERALD', 6: 'GALAXY OPAL', 7: 'DARK MATTER' };
  function reveal() {
    var rv = $('.rv.fxr');
    if (!rv) { revKey = null; return; }
    var key = (S.rv | 0) + ':' + (S.rev || []).join(',');
    var replay = key !== revKey;   // a re-render of the same pull (e.g. mute toggle) must not replay the pack
    revKey = key;
    var card = $('.rvc', rv), h1 = $('h1', rv), btn = $('.btn', rv);
    var rc = card.style.getPropertyValue('--rc') || '#fff';
    var rr = +((/\br(\d)\b/.exec(card.className) || [0, 4])[1]);
    var I = Math.max(1, rr - 3);                         // intensity 1..4
    var pl = S.sl && S.rev ? S.sl[S.rev[S.rv]] : null;
    var ovr = pl ? ev(pl) : null;
    var isNew = !!(S.rvNew && S.rvNew[S.rv]);
    rv.style.setProperty('--rc', rc);
    var stage = document.createElement('div'); stage.className = 'stage';
    var flip = document.createElement('div'); flip.className = 'flip';
    var bk = document.createElement('div'); bk.className = 'bk'; bk.textContent = '?';
    var rays = document.createElement('div'); rays.className = 'rays';
    card.parentNode.insertBefore(stage, card);
    stage.appendChild(rays); stage.appendChild(flip); flip.appendChild(card); flip.appendChild(bk);
    var ovEl = $('.cv-ovr', card);
    function setOvr(v) { if (!ovEl) return; ovEl.textContent = v; ovEl.classList.remove('q'); }
    if (RM || !replay) { if (ovr != null) setOvr(ovr); if (isNew) { var nb0 = document.createElement('div'); nb0.className = 'fxnew'; nb0.innerHTML = '✨ NEW · ADDED TO COLLECTION'; rv.insertBefore(nb0, btn); } return; }

    /* extra layers */
    var cvs = document.createElement('canvas'); cvs.className = 'fxc'; rv.insertBefore(cvs, rv.firstChild);
    var vig = document.createElement('div'); vig.className = 'fxvig'; rv.insertBefore(vig, rv.firstChild);
    var pillar = document.createElement('div'); pillar.className = 'fxpil'; stage.insertBefore(pillar, flip);
    var name = document.createElement('div'); name.className = 'fxname'; name.textContent = TIER[rr] || 'PULL'; rv.appendChild(name);
    var sil = document.createElement('div'); sil.className = 'fxsil';
    sil.innerHTML = (window.CV ? '<div class="c cv r' + rr + '" style="--rc:' + rc + '"><i class="cv-bg"></i><div class="cv-art">' + CV.art(pl, rr, true) + '</div></div>' : '');
    stage.appendChild(sil);
    var top = document.createElement('div'), bot = document.createElement('div');
    top.className = 'pk3 t'; bot.className = 'pk3 b'; top.textContent = bot.textContent = '?';
    stage.appendChild(top); stage.appendChild(bot);
    var P_ = Part.make(cvs); P_.start();
    var flash = document.createElement('div'); flash.className = 'fxflash'; document.body.appendChild(flash);
    G.set(flip, { rotationY: 180, scale: .7, opacity: 0 });
    G.set([h1, btn, name, sil, pillar], { opacity: 0 });
    G.set([top, bot], { '--pc': '#64748b' });
    btn.style.pointerEvents = 'none';
    rv.classList.add('busy');
    var done = false;
    function ctr() { var b = stage.getBoundingClientRect(), r = rv.getBoundingClientRect(); return [b.left - r.left + b.width / 2, b.top - r.top + b.height / 2]; }
    function finish() {
      if (done) return; done = true;
      rv.classList.remove('busy'); btn.style.pointerEvents = '';
      shk.forEach(function (t) { t.kill(); }); if (spin) spin.kill();
      flash.remove(); top.remove(); bot.remove(); name.remove(); sil.remove();
      G.set([h1, btn], { opacity: 1 }); G.set(flip, { rotationY: 0, rotationX: 0, scale: 1, opacity: 1 });
      G.set(rays, { opacity: .32 }); G.to(pillar, { opacity: rr >= 7 ? .4 : rr >= 6 ? .25 : 0, duration: .4 }); G.set(stage, { x: 0, y: 0 }); G.set(vig, { opacity: rr >= 6 ? .5 : .32 });
      if (ovr != null) setOvr(ovr);
      if (isNew && !$('.fxnew', rv)) { var nb = document.createElement('div'); nb.className = 'fxnew'; nb.innerHTML = '✨ NEW · ADDED TO COLLECTION'; rv.insertBefore(nb, btn); }
      P_.clear(); if (rr >= 6) { P_.stars(rr >= 7 ? 60 : 36); } P_.rise(rr >= 7 ? 40 : 14, rc);
      tilt(stage, flip);
    }
    var spin = null, tl = G.timeline({ onComplete: finish });
    rv.__tl = tl;
    var C = ctr(), cx = C[0], cy = C[1];
    var shk = [];
    var shake = function (amp, n, d) { shk.push(G.fromTo(stage, { x: -amp / 2, y: -amp / 4 }, { x: amp / 2, y: amp / 4, yoyo: true, repeat: n | 1, duration: d || .04, ease: 'none', onComplete: function () { G.set(stage, { x: 0, y: 0 }); } })); };
    var buildT = .8 + .3 * I;
    /* 1 pack activation */
    tl.fromTo([top, bot], { y: -520, rotation: -8 }, { y: 0, rotation: 0, duration: .55, ease: 'bounce.out' })
      .to(vig, { opacity: .5, duration: .5 }, '<.2')
      /* 2 energy build-up: colour bleeds into the pack, motes converge, shake escalates */
      .call(function () { P_.converge(40 + I * 22, rc, cx, cy); P_.ring(rc, cx, cy, 240, .9); }, null, '>')
      .to([top, bot], { '--pc': rc, duration: buildT, ease: 'power1.in' }, '<')
      .to([top, bot], { scale: 1.1, duration: buildT, ease: 'power2.in' }, '<')
      .add(function () { shake(4, 8, .05); }, '<.05')
      .call(function () { P_.converge(30 + I * 20, rc, cx, cy); P_.ring(rc, cx, cy, 300, .7); }, null, '<' + (buildT * .45))
      .add(function () { shake(8 + I * 2, 10, .04); }, '<')
      .call(function () { P_.converge(30 + I * 20, '#fff', cx, cy); }, null, '<' + (buildT * .35))
      .add(function () { shake(14 + I * 3, 12, .03); }, '<')
      .to(vig, { opacity: .85, duration: buildT * .5, yoyo: true, repeat: 1 }, '<')
      /* 3 rarity reveal: pack tears, name slams in */
      .to([top, bot], { scale: 1.16, duration: .15, ease: 'power2.in' })
      .to(top, { y: -50, rotation: -6, duration: .22, ease: 'power3.out' })
      .to(bot, { y: 50, rotation: 6, duration: .22, ease: 'power3.out' }, '<')
      .to(flash, { opacity: .85, duration: .08 }, '<')
      .call(function () { P_.ring(rc, cx, cy, 520, 1); P_.burst(50 + I * 25, rc, cx, cy, 520, 160); }, null, '<')
      .to([top, bot], { opacity: 0, y: function (i) { return i ? 260 : -260; }, duration: .4, ease: 'power2.in' }, '<.1')
      .to(flash, { opacity: 0, duration: .4 }, '<')
      .fromTo(name, { opacity: 0, scale: 3.4, letterSpacing: '34px' }, { opacity: 1, scale: 1, letterSpacing: '8px', duration: .45, ease: 'expo.out' }, '<.05')
      .to(rays, { opacity: .3, duration: .5 }, '<')
      .add(function () { shake(10 + I * 4, 8, .03); }, '<')
      .to(pillar, { opacity: rr >= 7 ? .9 : rr >= 6 ? .6 : 0, scaleY: 1, duration: .4, ease: 'power2.out' }, '<')
      .to({}, { duration: .3 + .1 * I })
      /* 4 silhouette: dark bust fades in, name lifts away */
      .to(name, { opacity: 0, y: -170, scale: .55, duration: .35, ease: 'power2.in' })
      .fromTo(sil, { opacity: 0, scale: .82 }, { opacity: 1, scale: 1, duration: .5, ease: 'power2.out' }, '<.05')
      .to(sil, { '--sg': 1, duration: .6 + .2 * I, ease: 'sine.inOut' }, '<')
      .call(function () { P_.rise(18 + I * 8, rc); }, null, '<')
      .to({}, { duration: .25 + .14 * I })
      /* 5-6 cinematic card entrance + flip */
      .set(flip, { opacity: 1 })
      .to(sil, { opacity: 0, scale: 1.15, duration: .45, ease: 'power2.in' })
      .to(flip, { rotationY: 0, scale: 1, duration: .95, ease: 'back.out(1.4)' }, '<')
      .to(flash, { opacity: .55, duration: .08 }, '<.55')
      .to(flash, { opacity: 0, duration: .35 })
      .call(function () { burst(stage, rr); var c = ctr(); P_.burst(60 + I * 30, rc, c[0], c[1], 460, 220); P_.ring('#fff', c[0], c[1], 380, .7); if (rr >= 6) P_.burst(40, '#fff', c[0], c[1], 360, 200); }, null, '<-.2')
      .add(function () { shake(6 + I * 2, 6, .03); }, '<')
      /* 7 final presentation: rating counts up, title and button arrive */
      .fromTo(h1, { opacity: 0, scale: .3, letterSpacing: '30px' }, { opacity: 1, scale: 1, letterSpacing: '4px', duration: .6, ease: 'back.out(2)' }, '>-.25');
    spin = G.to(rays, { rotation: 160, duration: 10, ease: 'none' });
    var cnt = { v: 40 };
    if (ovr != null) tl.to(cnt, { v: ovr, duration: .9 + .15 * I, ease: 'power2.out', onUpdate: function () { setOvr(Math.round(cnt.v)); } }, '<.1')
      .fromTo(ovEl, { scale: 1.5 }, { scale: 1, duration: .45, ease: 'back.out(3)', transformOrigin: '0 0' }, '>-.4');
    tl.add(function () { if (isNew && !$('.fxnew', rv)) { var nb = document.createElement('div'); nb.className = 'fxnew'; nb.innerHTML = '✨ NEW · ADDED TO COLLECTION'; rv.insertBefore(nb, btn); G.from(nb, { opacity: 0, y: 14, duration: .4, ease: 'back.out(2)' }); } }, '>-.2')
      .to(btn, { opacity: 1, duration: .4, onStart: function () { btn.style.pointerEvents = ''; rv.classList.remove('busy'); } }, '>-.1');

    /* skip: first tap finishes the show instantly (no replay of bursts) */
    rv.addEventListener('click', function (e) { if (done || e.target.closest('.btn')) return; tl.progress(1); finish(); });

    /* 8 collection acquisition: card shrinks into the Collection tab, which pulses */
    rv.addEventListener('click', function (e) {
      var b = e.target.closest('.btn'); if (!b || b.__go || !done || !window.CV) return;
      var tab = $$('.tabs button').filter(function (x) { return /Collection/.test(x.textContent); })[0];
      if (!tab) return;
      e.stopPropagation(); e.preventDefault(); b.__go = 1; b.style.pointerEvents = 'none';
      var from = card.getBoundingClientRect(), to = tab.getBoundingClientRect();
      var ghost = card.cloneNode(true); ghost.classList.add('fxghost');
      ghost.style.cssText += ';position:fixed;z-index:60;margin:0;left:' + from.left + 'px;top:' + from.top + 'px;width:' + from.width + 'px;height:' + from.height + 'px;transform-origin:0 0;pointer-events:none';
      document.body.appendChild(ghost);
      G.set(flip, { opacity: 0 }); G.to([h1, b, $('.fxnew', rv)], { opacity: 0, duration: .25 });
      var s = Math.max(.08, to.width / from.width * .7);
      G.timeline({ onComplete: function () { ghost.remove(); b.click(); } })
        .to(ghost, { rotation: -6, scale: .9, duration: .12, ease: 'power1.out' })
        .to(ghost, { x: to.left + to.width / 2 - from.left - from.width * s / 2, y: to.top + to.height / 2 - from.top - from.height * s / 2, scale: s, rotation: 14, opacity: .85, duration: .6, ease: 'power3.in' })
        .fromTo(tab, { scale: 1 }, { scale: 1.22, duration: .14, yoyo: true, repeat: 1, ease: 'power2.out', boxShadow: '0 0 26px ' + rc, clearProps: 'transform,boxShadow' }, '>-.02')
        .to(ghost, { opacity: 0, duration: .1 }, '<');
    }, true);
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
      c.style.setProperty('--mx', ((x + .5) * 100).toFixed(0) + '%'); c.style.setProperty('--my', ((y + .5) * 100).toFixed(0) + '%');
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
