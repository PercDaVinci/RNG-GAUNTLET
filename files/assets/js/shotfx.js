/*
 * RNG GAUNTLET - shot FX: satisfying make/miss glyphs, synthesized bass hits, screen effects
 * and a player-name HUD (modelled on the "every tornado of 1957" style data-map videos:
 * dots pop on a dark map with ripples, callout pills, a big headline and live tally bars).
 * Display/audio only. No gameplay state is touched and Math.random is never used.
 * Sound is synthesized with the Web Audio API (no audio files, nothing to license).
 */
(function () {
  'use strict';
  var SF = (window.SF = {});
  var RM = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  var ZN = ['PAINT', 'MID-RANGE', 'CORNER 3', 'ABOVE-BREAK 3'];
  function zb(z) { return z === 4 ? 0 : z === 3 ? 1 : z < 2 ? 2 : 3; }
  function f2(n) { return (+n).toFixed(2); }
  function eob(t) { var c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); }
  function eo(t) { return 1 - Math.pow(1 - t, 3); }
  function ln(n) { return (window.lastN ? lastN(n) : String(n).split(' ').pop()); }
  function clock(t) { var q = Math.floor(t / 720), rem = Math.max(0, 720 - (t % 720)); return (q > 3 ? 'OT' : 'Q' + (q + 1)) + ' ' + Math.floor(rem / 60) + ':' + String(Math.round(rem % 60)).padStart(2, '0'); }

  /* ================= audio: synthesized bass ================= */
  var ac = null, bus = null, noise = null, lastT = -1;
  function ctx() {
    if (ac) return ac;
    try {
      ac = new (window.AudioContext || window.webkitAudioContext)();
      var comp = ac.createDynamicsCompressor(); comp.threshold.value = -16; comp.knee.value = 8; comp.ratio.value = 10; comp.attack.value = .002; comp.release.value = .14;
      var master = ac.createGain(); master.gain.value = .95;
      var sh = ac.createWaveShaper(), c = new Float32Array(512), k = 3.2;
      for (var i = 0; i < 512; i++) { var x = i / 256 - 1; c[i] = (1 + k) * x / (1 + k * Math.abs(x)); }
      sh.curve = c; sh.oversample = '2x';
      bus = ac.createGain(); bus.gain.value = 1; bus.connect(sh); sh.connect(master); master.connect(comp); comp.connect(ac.destination);
      var n = ac.createBuffer(1, Math.floor(ac.sampleRate * .35), ac.sampleRate), d = n.getChannelData(0), seed = 1337;
      for (var j = 0; j < d.length; j++) { seed = (seed * 1664525 + 1013904223) >>> 0; d[j] = (seed / 4294967296) * 2 - 1; }
      noise = n;
    } catch (e) { ac = null; }
    return ac;
  }
  SF.unlock = function () { var a = ctx(); if (a && a.state === 'suspended') a.resume(); };
  function osc(type, f0, f1, d, g, t, dest) {
    var o = ac.createOscillator(), v = ac.createGain();
    o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(10, f1), t + d * .92);
    v.gain.setValueAtTime(0.0001, t); v.gain.exponentialRampToValueAtTime(Math.max(.001, g), t + .005); v.gain.exponentialRampToValueAtTime(.001, t + d);
    o.connect(v); v.connect(dest || bus); o.start(t); o.stop(t + d + .03);
  }
  function nz(type, freq, q, d, g, t) {
    var s = ac.createBufferSource(), f = ac.createBiquadFilter(), v = ac.createGain();
    s.buffer = noise; f.type = type; f.frequency.value = freq; f.Q.value = q;
    v.gain.setValueAtTime(g, t); v.gain.exponentialRampToValueAtTime(.001, t + d);
    s.connect(f); f.connect(v); v.connect(bus); s.start(t); s.stop(t + d + .02);
  }
  /* kinds: make2, make3, miss, ft, clutch */
  SF.hit = function (kind) {
    if (window.S && S.mute) return;
    var a = ctx(); if (!a) return; if (a.state === 'suspended') a.resume();
    var t = a.currentTime + .005, crowd = t - lastT < .06 ? .6 : 1; lastT = t;
    try {
      if (kind === 'miss') {                      // duller, shorter, lower: a heavy "thud" with no ring
        osc('sine', 66, 40, .3, .62 * crowd, t); osc('triangle', 96, 52, .1, .32 * crowd, t); nz('lowpass', 420, .7, .07, .35 * crowd, t);
      } else if (kind === 'ft') {
        osc('sine', 120, 64, .16, .4 * crowd, t); nz('bandpass', 2200, 2, .03, .18 * crowd, t);
      } else if (kind === 'clutch') {             // the big one: long sub drop, body, rumble, crack
        osc('sine', 62, 20, 1.35, 1.25 * crowd, t); osc('sine', 124, 38, .5, .7 * crowd, t); osc('triangle', 190, 70, .16, .6 * crowd, t);
        nz('lowpass', 160, .5, 1.1, .7 * crowd, t); nz('bandpass', 1600, 1.2, .12, .55 * crowd, t); osc('sine', 880, 1760, .14, .1 * crowd, t + .02);
        osc('sine', 46, 24, 1, .8 * crowd, t + .11);
      } else if (kind === 'gwpre') {              // rising dread while time crawls
        osc('sine', 38, 150, 2.4, .55 * crowd, t); osc('triangle', 52, 210, 2.4, .22 * crowd, t); nz('lowpass', 260, .8, 2.4, .25 * crowd, t);
      } else if (kind === 'gw') {                 // THE biggest hit: sub quake, body slam, crack, arena roar
        osc('sine', 50, 13, 3.2, 1.7 * crowd, t); osc('sine', 33, 12, 2.8, 1.4 * crowd, t + .04); osc('sine', 110, 28, .9, 1.1 * crowd, t);
        osc('triangle', 240, 44, .34, .95 * crowd, t); osc('sawtooth', 130, 36, .4, .35 * crowd, t);
        nz('lowpass', 140, .5, 2.6, 1.0 * crowd, t); nz('bandpass', 2600, 1.1, .22, .8 * crowd, t); nz('highpass', 4200, .7, .5, .22 * crowd, t);
        nz('bandpass', 900, .8, 1.9, .5 * crowd, t + .22); nz('lowpass', 1200, .6, 2.2, .35 * crowd, t + .4);
        osc('sine', 880, 2200, .35, .12 * crowd, t + .03); osc('sine', 62, 18, 1.8, 1.0 * crowd, t + .35);
      } else if (kind === 'make3') {              // deeper boom + bright sparkle
        osc('sine', 92, 31, .85, 1.05 * crowd, t); osc('triangle', 210, 66, .15, .55 * crowd, t); nz('bandpass', 1800, 1.4, .06, .45 * crowd, t);
        osc('sine', 1320, 1980, .12, .09 * crowd, t + .01); osc('sine', 1760, 2640, .1, .06 * crowd, t + .05);
      } else {                                    // make2: punchy sub boom
        osc('sine', 78, 34, .62, .98 * crowd, t); osc('triangle', 150, 60, .13, .5 * crowd, t); nz('bandpass', 1500, 1.2, .05, .38 * crowd, t);
      }
    } catch (e) {}
    try { if (navigator.vibrate && !RM) navigator.vibrate(kind === 'gw' ? [60, 30, 140, 40, 260] : kind === 'clutch' ? [30, 20, 60] : kind === 'make3' ? 14 : kind === 'make2' ? 9 : 4); } catch (e) {}
  };

  /* ================= glyphs ================= */
  /* cx,cy in the host SVG; u = unit scale (live court viewBox 100 wide => 1, 94 ft court => .62);
     age in ms since the shot (Infinity = settled) */
  SF.glyph = function (cx, cy, u, e, age, col) {
    var st = age > 2600;
    if (st && e._s && e._su === u) return e._s;
    var h = '', m = e.m, t3 = e.z < 3, hu = m && (e.ck === 'h' || e.bz || e.gw), cu = m && e.ck === 'c';
    var C = function (r, fill, stroke, sw, op) {
      return '<circle cx="' + f2(cx) + '" cy="' + f2(cy) + '" r="' + f2(r) + '" fill="' + (fill || 'none') + '"' + (stroke ? ' stroke="' + stroke + '" stroke-width="' + f2(sw) + '"' : '') + (op != null && op < 1 ? ' opacity="' + f2(op) + '"' : '') + '/>';
    };
    if (m) {
      var pk = age < 300 ? eob(age / 300) : 1, r = (t3 ? 2.15 : 1.8) * u * Math.max(.01, pk);
      if (!st) {
        var nr = hu ? 3 : t3 ? 3 : 2, dur = t3 ? 1500 : 1100;
        for (var i = 0; i < nr; i++) { var a = (age - i * 170) / dur; if (a > 0 && a < 1) h += C((1.4 + eo(a) * (t3 ? 10.5 : 7.2)) * u, null, col, (1.4 * (1 - a) + .12) * u, (1 - a) * .9); }
        if (age < 240) h += C((2.4 + age / 28) * u, '#fff', null, 0, (1 - age / 240) * .62);
        if (t3 && age < 650) {                    // 3-pointer starburst
          var q = eo(age / 650), rays = '';
          for (var k = 0; k < 10; k++) { var an = k / 10 * 6.2832 + .3, r0 = (2.4 + q * 2.2) * u, r1 = (3.6 + q * 7) * u; rays += 'M' + f2(cx + Math.cos(an) * r0) + ' ' + f2(cy + Math.sin(an) * r0) + 'L' + f2(cx + Math.cos(an) * r1) + ' ' + f2(cy + Math.sin(an) * r1); }
          h += '<path d="' + rays + '" stroke="#fde047" stroke-width="' + f2(.4 * u) + '" stroke-linecap="round" opacity="' + f2(1 - q) + '" fill="none"/>';
        }
      }
      var gl = st ? .16 : .3;
      h += C(r * 3.6, col, null, 0, gl * .45) + C(r * 2.3, col, null, 0, gl);
      h += C(r, col, '#fff', .34 * u, 1) + C(r * .44, '#fff', null, 0, .95);
      if (t3) h += C(r * 1.8, null, '#fde047', .26 * u, st ? .65 : 1);
      if (!st && age < 1100) {
        var fa = 1 - age / 1100;
        h += '<text x="' + f2(cx) + '" y="' + f2(cy - (2.8 + age / 95) * u) + '" font-size="' + f2((t3 ? 3.6 : 3) * u) + '" font-weight="900" text-anchor="middle" fill="#fff" stroke="' + col + '" stroke-width="' + f2(.55 * u) + '" paint-order="stroke" opacity="' + f2(fa) + '" font-family="system-ui">+' + (t3 ? 3 : 2) + '</text>';
      }
    } else {
      var d = (age < 170 ? age / 170 * 1.3 : age < 320 ? 1.3 - (age - 170) / 150 * .3 : 1) * .8 * u, sx = age < 340 ? Math.sin(age / 18) * (1 - age / 340) * .7 * u : 0, X = cx + sx;
      if (age < 440) h += C((8.5 * (1 - age / 440) + 1.5) * u, null, '#ef4444', .55 * u, age / 440 * .85);
      if (age < 280) h += C(2.8 * u, '#ef4444', null, 0, (1 - age / 280) * .5);
      var op = st ? .5 : Math.max(.5, .95 - age / 3200), p = 'M' + f2(X - d) + ' ' + f2(cy - d) + 'L' + f2(X + d) + ' ' + f2(cy + d) + 'M' + f2(X + d) + ' ' + f2(cy - d) + 'L' + f2(X - d) + ' ' + f2(cy + d);
      h += '<path d="' + p + '" stroke="#05080f" stroke-opacity=".8" stroke-width="' + f2(.95 * u) + '" stroke-linecap="round" fill="none" opacity="' + f2(op) + '"/><path d="' + p + '" stroke="' + col + '" stroke-width="' + f2(.5 * u) + '" stroke-linecap="round" fill="none" opacity="' + f2(op) + '"/>';
    }
    if (m && e.gw) {
      if (age < 2800) {
        var cols = ['#fde047', '#ffffff', '#ef4444', '#fb923c'];
        for (var gi = 0; gi < 4; gi++) { var ga = (age - gi * 230) / 2200; if (ga > 0 && ga < 1) h += C((2 + eo(ga) * 38) * u, null, cols[gi], (3.2 * (1 - ga) + .2) * u, (1 - ga) * .95); }
        if (age < 1000) { var gq = eo(age / 1000), gr = ''; for (var gk = 0; gk < 20; gk++) { var gan = gk / 20 * 6.2832, g0 = (3 + gq * 5) * u, g1 = (7 + gq * 26 * (gk % 2 ? .7 : 1)) * u; gr += 'M' + f2(cx + Math.cos(gan) * g0) + ' ' + f2(cy + Math.sin(gan) * g0) + 'L' + f2(cx + Math.cos(gan) * g1) + ' ' + f2(cy + Math.sin(gan) * g1); } h += '<path d="' + gr + '" stroke="#fde047" stroke-width="' + f2(.8 * u) + '" stroke-linecap="round" opacity="' + f2(1 - gq) + '" fill="none"/>'; }
        if (age < 420) h += C((4 + age / 6) * u, '#fff', null, 0, (1 - age / 420) * .9);
      }
      h += C(7.4 * u, null, '#fde047', .6 * u, .95) + C(9.2 * u, null, '#fde047', .2 * u, .45) + '<text x="' + f2(cx) + '" y="' + f2(cy - 10.4 * u) + '" font-size="' + f2(3.4 * u) + '" font-weight="900" text-anchor="middle" fill="#fde047" stroke="#05080f" stroke-width="' + f2(.6 * u) + '" paint-order="stroke" font-family="system-ui">★ GAME WINNER</text>';
    }
    if (hu) {
      var a2 = Math.min(1, age / 2400);
      h += C(4 * u, '#ef444428', '#ef4444', .5 * u) + C(5.4 * u, null, '#ef4444', .2 * u, .4);
      if (age < 2400) h += C((2 + age / 62) * u, null, '#ef4444', (1.3 * (1 - a2) + .1) * u, 1 - a2) + C((1.5 + age / 130) * u, '#ef4444', null, 0, .45 * (1 - a2));
    } else if (cu) {
      var a3 = Math.min(1, age / 1500);
      h += C(3.1 * u, null, '#a78bfa', .4 * u) + (age < 1500 ? C((1.8 + age / 230) * u, null, '#a78bfa', .5 * u, .75 * (1 - a3)) : '');
    }
    if (st) { e._s = h; e._su = u; }
    return h;
  };

  /* ================= screen effects ================= */
  SF.flash = function (col, a) {
    if (RM) return;
    var d = document.createElement('div'); d.className = 'sfflash'; d.style.background = 'radial-gradient(ellipse at 50% 45%,' + col + ' 0%,transparent 70%)';
    document.body.appendChild(d);
    try { d.animate([{ opacity: a }, { opacity: 0 }], { duration: 420, easing: 'ease-out' }).onfinish = function () { d.remove(); }; } catch (e) { d.remove(); }
  };
  SF.pulse = function (el, big) {
    if (RM || !el || !el.animate) return;
    try { el.animate([{ transform: 'scale(1)' }, { transform: 'scale(' + (big ? 1.03 : 1.012) + ')' }, { transform: 'scale(1)' }], { duration: big ? 260 : 150, easing: 'ease-out' }); } catch (e) {}
  };
  SF.zoom = function (el, px, py, big) {
    if (RM || !el || !el.animate) return;
    try { el.style.transformOrigin = px + '% ' + py + '%'; var z = big ? 2.9 : 2.1; el.animate([{ transform: 'scale(1)' }, { transform: 'scale(' + z + ')', offset: big ? .1 : .16 }, { transform: 'scale(' + z + ')', offset: big ? .74 : .62 }, { transform: 'scale(1)' }], { duration: big ? 3300 : 1700, easing: 'cubic-bezier(.2,.8,.2,1)' }); } catch (e) {}
  };

  /* the full-screen game-winner moment: white-out, shockwaves, banner */
  SF.gwFx = function (e, env) {
    var col = e.me ? env.C.me : env.C.op, name = ln(e.n || e.nm).toUpperCase();
    var d = document.createElement('div'); d.className = 'sfgw';
    d.innerHTML = '<i class="sfgr"></i><i class="sfgr b"></i><i class="sfgr c"></i><div class="sfgt"><small>★ GAME-WINNING BUZZER BEATER ★</small><b>GAME WINNER</b><span style="color:' + col + '">' + name + '</span><em>' + clock(e.t) + ' · ' + (e.z < 3 ? '3-POINTER' : e.z === 3 ? 'MID-RANGE' : 'AT THE RIM') + '</em></div>';
    document.body.appendChild(d);
    var kill = function () { if (d.parentNode) d.remove(); };
    if (RM || !d.animate) { setTimeout(kill, 2600); return; }
    SF.flash('#ffffff', 1); setTimeout(function () { SF.flash('#ef4444', .7); }, 120); setTimeout(function () { SF.flash('#fde047', .4); }, 330);
    try {
      var rs = d.querySelectorAll('.sfgr');
      for (var i = 0; i < rs.length; i++) rs[i].animate([{ transform: 'translate(-50%,-50%) scale(.05)', opacity: .95 }, { transform: 'translate(-50%,-50%) scale(' + (3.2 + i) + ')', opacity: 0 }], { duration: 1500 + i * 420, delay: i * 190, easing: 'cubic-bezier(.1,.7,.2,1)', fill: 'backwards' });
      d.querySelector('.sfgt').animate([{ transform: 'translate(-50%,-50%) scale(2.4)', opacity: 0 }, { transform: 'translate(-50%,-50%) scale(.94)', opacity: 1, offset: .14 }, { transform: 'translate(-50%,-50%) scale(1)', opacity: 1, offset: .24 }, { transform: 'translate(-50%,-50%) scale(1.04)', opacity: 1, offset: .82 }, { transform: 'translate(-50%,-50%) scale(1.2)', opacity: 0 }], { duration: 3000, easing: 'ease-out' }).onfinish = kill;
      var a = document.getElementById('app');
      if (a && a.animate) a.animate([{ transform: 'translate(0,0)' }, { transform: 'translate(-14px,9px)' }, { transform: 'translate(12px,-10px)' }, { transform: 'translate(-9px,-6px)' }, { transform: 'translate(7px,8px)' }, { transform: 'translate(-4px,2px)' }, { transform: 'translate(0,0)' }], { duration: 900, easing: 'ease-out' });
    } catch (x) { kill(); }
    setTimeout(kill, 3600);
  };

  /* ================= HUD: player-name headline, big counters, roster strip, zone bars ================= */
  SF.newState = function () { var t = function () { return { m: 0, x: 0, t3: 0, p: 0, z: [[0, 0], [0, 0], [0, 0], [0, 0]] }; }; return { me: t(), op: t(), last: null }; };
  SF.apply = function (st, e) {
    if (e.ft) { (e.me ? st.me : st.op).p += 1; return; }
    var T = e.me ? st.me : st.op, z = T.z[zb(e.z)];
    z[1]++; if (e.m) { z[0]++; T.m++; T.p += e.z < 3 ? 3 : 2; if (e.z < 3) T.t3++; } else T.x++;
  };
  SF.hud = function (pre, C, nm, no, wpHtml) {
    var side = function (k, col, name) {
      return '<div class="sfc" style="--c:' + col + '"><div class="sfcn"><i></i>' + name + '</div><div class="sfcr"><div><b id="' + pre + 'm' + k + '">0</b><small>MADE</small></div><div class="x"><b id="' + pre + 'x' + k + '">0</b><small>MISSED</small></div><div class="t"><b id="' + pre + 't' + k + '">0</b><small>3PM</small></div></div></div>';
    };
    return '<div class="sfh" id="' + pre + 'h" style="--me:' + C.me + ';--op:' + C.op + '">' + SF.wpMount(pre, wpHtml) + '<div class="sfhd"><div class="sfn" id="' + pre + 'n">TIP-OFF</div><div class="sfs" id="' + pre + 's">&nbsp;</div></div>' +
      '<div class="sfcs">' + side(0, C.me, nm) + side(1, C.op, no) + '</div><div class="sfst" id="' + pre + 'st"></div><div class="sfz" id="' + pre + 'z"></div></div>';
  };
  function pop(el) { if (!el || RM) return; el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop'); }
  function setN(id, v) { var el = document.getElementById(id); if (el && el.textContent !== String(v)) { el.textContent = v; pop(el); } }
  SF.paint = function (pre, st, e, env) {
    setN(pre + 'm0', st.me.m); setN(pre + 'x0', st.me.x); setN(pre + 't0', st.me.t3);
    setN(pre + 'm1', st.op.m); setN(pre + 'x1', st.op.x); setN(pre + 't1', st.op.t3);
    var z = document.getElementById(pre + 'z');
    if (z) {
      var mx = 4; for (var i = 0; i < 4; i++) mx = Math.max(mx, st.me.z[i][1], st.op.z[i][1]);
      z.innerHTML = ZN.map(function (n, i) {
        var a = st.me.z[i], b = st.op.z[i], w = function (x) { return Math.round(x / mx * 100); };
        return '<div class="sfzr"><span>' + n + '</span><div class="sfzb"><u style="width:' + w(a[1]) + '%;--c:var(--me)"><i style="width:' + (a[1] ? Math.round(a[0] / a[1] * 100) : 0) + '%"></i></u><em>' + a[0] + '/' + a[1] + '</em></div><div class="sfzb"><u style="width:' + w(b[1]) + '%;--c:var(--op)"><i style="width:' + (b[1] ? Math.round(b[0] / b[1] * 100) : 0) + '%"></i></u><em>' + b[0] + '/' + b[1] + '</em></div></div>';
      }).join('');
    }
    if (!e || e.ft) return;
    var col = e.me ? env.C.me : env.C.op, n = document.getElementById(pre + 'n'), s = document.getElementById(pre + 's'), r = document.getElementById(pre + 'st');
    if (n) { n.textContent = ln(e.n || e.nm).toUpperCase(); n.style.color = col; n.style.textShadow = '0 0 22px ' + col + ',0 0 2px #000'; pop(n); n.classList.toggle('big', !!(e.ck === 'h' || e.bz || e.gw)); }
    if (s) {
      var kind = e.m ? (e.z < 3 ? '3-POINTER' : e.z === 3 ? 'MID-RANGE' : 'PAINT') + ' · +' + (e.z < 3 ? 3 : 2) : 'MISS · ' + ZN[zb(e.z)];
      s.innerHTML = '<span class="sfk ' + (e.m ? 'mk' : 'ms') + '">' + (e.m ? 'MAKE' : 'MISS') + '</span> ' + kind + ' · ' + clock(e.t) + (e.gw ? ' · <em>★ GAME WINNER ★</em>' : e.bz ? ' · <em>BUZZER BEATER</em>' : e.ck === 'h' ? ' · <em>GO-AHEAD</em>' : e.ck === 'c' ? ' · <em class="v">CUTS THE LEAD</em>' : '');
    }
    if (r && env.names) {
      var names = env.names[e.me ? 0 : 1] || [];
      r.innerHTML = names.map(function (nn, i) { return '<i class="' + (i === e.i ? 'on' : '') + '" style="--c:' + col + '">' + ln(nn).slice(0, 4).toUpperCase() + '</i>'; }).join('');
    }
  };
  /* one shot event: sound + HUD + screen effects. env: {pre, C, names, ctw, svg, px, py, clutchOnly?} */
  var lastFx = 0;
  SF.shot = function (e, st, env) {
    if (e.ft) { SF.hit('ft'); SF.apply(st, e); SF.paint(env.pre, st, null, env); return; }
    if (e.gw && e.m) { SF.hit('gw'); SF.apply(st, e); SF.paint(env.pre, st, e, env); lastFx = performance.now(); SF.gwFx(e, env); if (env.zoomEl) SF.zoom(env.zoomEl, env.px, env.py, true); return; }
    var big = e.m && (e.ck === 'h' || e.bz), kind = big ? 'clutch' : e.m ? (e.z < 3 ? 'make3' : 'make2') : 'miss';
    SF.hit(kind); SF.apply(st, e); SF.paint(env.pre, st, e, env);
    var now = performance.now(), col = e.me ? env.C.me : env.C.op;
    if (now - lastFx < 90 && !big) return; lastFx = now;
    if (e.m) { SF.pulse(env.ctw, big || e.z < 3); SF.flash(big ? '#ef4444' : col, big ? .55 : e.z < 3 ? .28 : .16); }
    else { SF.pulse(env.ctw, false); }
    if (big && env.zoomEl) SF.zoom(env.zoomEl, env.px, env.py);
  };


  /* the one true game-winning buzzer beater (or null): the last lead change is a buzzer-beating field goal by the eventual winner */
  SF.gwOf = function (g) {
    var ev = [];
    [[g.box, 1], [g.obox, 0]].forEach(function (p) {
      p[0].shots.forEach(function (x) { if (x.m) ev.push({ t: x.t, me: p[1], i: x.i, pts: x.z < 3 ? 3 : 2, fg: 1, bz: x.bz }); });
      p[0].fts.forEach(function (x) { ev.push({ t: x.t, me: p[1], pts: 1 }); });
    });
    ev.sort(function (a, b) { return a.t - b.t; });
    var A = 0, B = 0, flip = null;
    ev.forEach(function (e) { var pre = e.me ? A - B : B - A; if (e.me) A += e.pts; else B += e.pts; if (pre <= 0 && pre + e.pts > 0) flip = e; });
    if (!flip || !flip.fg || !flip.bz || A === B || (A > B) !== !!flip.me) return null;
    return { t: flip.t, me: flip.me, i: flip.i };
  };
  SF.gwMark = function (g, arr) { var k = SF.gwOf(g); if (!k) return null; arr.forEach(function (e) { if (e.m && !e.ft && e.t === k.t && e.i === k.i && !!e.me === !!k.me) e.gw = 1; }); return k; };

  /* ================= win probability ================= */
  function erf(x) { var s = x < 0 ? -1 : 1; x = Math.abs(x); var t = 1 / (1 + .3275911 * x), y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - .284496736) * t + .254829592) * t * Math.exp(-x * x); return s * y; }
  function phi(z) { return .5 * (1 + erf(z / Math.SQRT2)); }
  /* P(my team wins) given margin (me - opp), seconds elapsed in the game, and a pre-game edge in points */
  SF.wp = function (margin, t, edge) {
    var s = t < 2880 ? 2880 - t : Math.max(0, ((Math.floor(t / 720) + 1) * 720 - t) / 720 * 300);
    if (s <= 0) return margin > 0 ? 1 : margin < 0 ? 0 : .5;
    var f = Math.min(1, s / 2880), sd = 12 * Math.sqrt(Math.max(s, 12) / 2880 * (t < 2880 ? 1 : 1.2));
    return Math.min(.995, Math.max(.005, phi((margin + Math.max(-12, Math.min(12, edge || 0)) * f) / sd)));
  };
  /* full-game series of {t, wp, d (change), e} from a game object ({box,obox,edge}) */
  SF.wpSeries = function (g) {
    var ev = [].concat(
      g.box.shots.map(function (x) { return { t: x.t, me: 1, m: x.m, pts: x.m ? (x.z < 3 ? 3 : 2) : 0, ck: x.ck, bz: x.bz, i: x.i, n: g.box.p[x.i].n, z: x.z, miss: !x.m }; }),
      g.obox.shots.map(function (x) { return { t: x.t, me: 0, m: x.m, pts: x.m ? (x.z < 3 ? 3 : 2) : 0, ck: x.ck, bz: x.bz, i: x.i, n: g.obox.p[x.i].n, z: x.z, miss: !x.m }; }),
      g.box.fts.map(function (x) { return { t: x.t, me: 1, pts: 1, ft: 1 }; }), g.obox.fts.map(function (x) { return { t: x.t, me: 0, pts: 1, ft: 1 }; })
    ).sort(function (a, b) { return a.t - b.t; });
    var A = 0, B = 0, prev = SF.wp(0, 0, g.edge), out = [{ t: 0, wp: prev, d: 0, e: null, A: 0, B: 0 }];
    ev.forEach(function (e) {
      if (e.miss) return;
      if (e.me) A += e.pts; else B += e.pts;
      var w = SF.wp(A - B, e.t, g.edge); out.push({ t: e.t, wp: w, d: w - prev, e: e, A: A, B: B }); prev = w;
    });
    var tEnd = Math.max(2880, Math.ceil((out[out.length - 1].t + 1) / 720) * 720);
    out.total = tEnd; var fw = A > B ? 1 : A < B ? 0 : .5; out.push({ t: tEnd, wp: fw, d: fw - prev, e: null, A: A, B: B, end: 1 }); out.final = fw;
    return out;
  };
  var wpN = 0, wpC = typeof WeakMap !== 'undefined' ? new WeakMap() : null;
  SF.wpOf = function (g) { var r = wpC && wpC.get(g); if (!r) { r = SF.wpSeries(g); if (wpC) wpC.set(g, r); } return r; };
  /* svg + header for the win-probability panel; T = game time to draw up to */
  SF.wpHTML = function (ser, T, C, nm, no, swAt) {
    var W = 320, H = 112, X0 = 6, X1 = 314, Y0 = 8, Y1 = 98, tot = ser.total, id = 'wp' + (++wpN),
      x = function (t) { return X0 + (X1 - X0) * Math.min(1, t / tot); }, y = function (w) { return Y0 + (1 - w) * (Y1 - Y0); }, mid = y(.5);
    var pts = ser.filter(function (p) { return p.t <= T; }); if (!pts.length) pts = [ser[0]];
    var last = pts[pts.length - 1], d = '', i;
    for (i = 0; i < pts.length; i++) {
      var p = pts[i]; if (i) d += 'L' + f2(x(p.t)) + ' ' + f2(y(pts[i - 1].wp));   // hold, then jump on the shot: reads as bounces
      d += (i ? 'L' : 'M') + f2(x(p.t)) + ' ' + f2(y(p.wp));
    }
    var xe = x(Math.max(last.t, Math.min(T, tot)));
    d += 'L' + f2(xe) + ' ' + f2(y(last.wp));
    var area = d + 'L' + f2(xe) + ' ' + f2(mid) + 'L' + f2(x(0)) + ' ' + f2(mid) + 'Z';
    var grid = [.25, .5, .75].map(function (v) { return '<line x1="' + X0 + '" x2="' + X1 + '" y1="' + f2(y(v)) + '" y2="' + f2(y(v)) + '" stroke="' + (v === .5 ? '#64748b' : '#1e2a47') + '" stroke-width="' + (v === .5 ? .8 : .6) + '" ' + (v === .5 ? '' : 'stroke-dasharray="2 3"') + '/>'; }).join('');
    var qs = ''; for (i = 1; i < tot / 720; i++) qs += '<line x1="' + f2(x(i * 720)) + '" x2="' + f2(x(i * 720)) + '" y1="' + Y0 + '" y2="' + Y1 + '" stroke="#1b2745" stroke-width=".6"/>';
    for (i = 0; i < tot / 720; i++) qs += '<text x="' + f2(x(i * 720 + 360)) + '" y="' + (H - 3) + '" font-size="7" font-weight="800" fill="#475569" text-anchor="middle" font-family="system-ui">' + (i > 3 ? 'OT' : 'Q' + (i + 1)) + '</text>';
    var mk = '';
    pts.forEach(function (p) { if (p.e && (p.e.ck === 'h' || p.e.bz)) mk += '<path d="M' + f2(x(p.t)) + ' ' + f2(y(p.wp) - 4) + 'l3 4-3 4-3-4z" fill="#ef4444" stroke="#fff" stroke-width=".6"/>'; });
    var ph = RM ? 0 : (performance.now() % 1100) / 1100, sa = swAt ? performance.now() - swAt : 1e9, lead = last.wp >= .5, lc = lead ? C.me : C.op, sw = Math.abs(last.d) >= .04 && sa < 2300 && last.e && !last.end;
    var dot = '<circle cx="' + f2(xe) + '" cy="' + f2(y(last.wp)) + '" r="' + f2(4 + ph * 8) + '" fill="' + lc + '" opacity="' + f2(.45 * (1 - ph)) + '"/><circle cx="' + f2(xe) + '" cy="' + f2(y(last.wp)) + '" r="3.6" fill="#fff" stroke="' + lc + '" stroke-width="2"/>';
    if (sw) { var up = last.d > 0, so = sa < 1700 ? 1 : Math.max(0, (2300 - sa) / 600), ty = Math.max(16, Math.min(Y1 - 4, y(last.wp) + (up ? -10 : 17) + (up ? -1 : 1) * Math.min(sa, 600) / 60)); dot += '<text opacity="' + f2(so) + '" x="' + f2(Math.min(X1 - 14, Math.max(X0 + 16, xe))) + '" y="' + f2(ty) + '" font-size="12" font-weight="900" text-anchor="middle" fill="' + (last.e.me ? C.me : C.op) + '" stroke="#05080f" stroke-width="2.4" paint-order="stroke" font-family="system-ui">' + (up ? '▲' : '▼') + Math.round(Math.abs(last.d) * 100) + '%</text>'; }
    var pm = Math.round(last.wp * 100);
    return '<div class="sfwh"><span>WIN PROBABILITY</span><div class="sfwb"><span style="color:' + C.me + '">' + nm + ' <b>' + pm + '%</b></span><span style="color:' + C.op + '"><b>' + (100 - pm) + '%</b> ' + no + '</span></div></div>' +
      '<svg viewBox="0 0 ' + W + ' ' + H + '" class="sfws"><defs><linearGradient id="' + id + 'g" x1="0" y1="' + Y0 + '" x2="0" y2="' + Y1 + '" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="' + C.me + '"/><stop offset=".5" stop-color="' + C.me + '"/><stop offset=".5" stop-color="' + C.op + '"/><stop offset="1" stop-color="' + C.op + '"/></linearGradient>' +
      '<clipPath id="' + id + 'a"><rect x="0" y="0" width="' + W + '" height="' + f2(mid) + '"/></clipPath><clipPath id="' + id + 'b"><rect x="0" y="' + f2(mid) + '" width="' + W + '" height="' + H + '"/></clipPath>' +
      '<linearGradient id="' + id + 'fa" x1="0" y1="' + Y0 + '" x2="0" y2="' + f2(mid) + '" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="' + C.me + '" stop-opacity=".62"/><stop offset="1" stop-color="' + C.me + '" stop-opacity=".04"/></linearGradient>' +
      '<linearGradient id="' + id + 'fb" x1="0" y1="' + Y1 + '" x2="0" y2="' + f2(mid) + '" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="' + C.op + '" stop-opacity=".62"/><stop offset="1" stop-color="' + C.op + '" stop-opacity=".04"/></linearGradient></defs>' +
      '<rect x="0" y="0" width="' + W + '" height="' + H + '" fill="#070d1c" rx="8"/>' + grid + qs +
      '<path d="' + area + '" fill="url(#' + id + 'fa)" clip-path="url(#' + id + 'a)"/><path d="' + area + '" fill="url(#' + id + 'fb)" clip-path="url(#' + id + 'b)"/>' +
      '<path d="' + d + '" fill="none" stroke="url(#' + id + 'g)" stroke-width="5" stroke-opacity=".28" stroke-linejoin="round"/><path d="' + d + '" fill="none" stroke="url(#' + id + 'g)" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>' +
      mk + dot + '<text x="' + (X0 + 3) + '" y="' + (Y0 + 8) + '" font-size="7" font-weight="800" fill="#475569" font-family="system-ui">100%</text><text x="' + (X0 + 3) + '" y="' + (Y1 - 2) + '" font-size="7" font-weight="800" fill="#475569" font-family="system-ui">0%</text></svg>';
  };
  SF.wpMount = function (pre, html) { return '<div class="sfw" id="' + pre + 'w">' + (html || '') + '</div>'; };
  SF.wpDraw = function (pre, ser, T, C, nm, no, swAt) { var el = document.getElementById(pre + 'w'); if (el) el.innerHTML = SF.wpHTML(ser, T, C, nm, no, swAt); };
  SF.restore = function (st, names, C, pre, env) { SF.paint(pre, st, null, env); };
})();
