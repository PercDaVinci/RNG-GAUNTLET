/*
 * RNG GAUNTLET - professional court + shot chart renderer (display only).
 * The simulation still produces shots on its own 100x94 grid (x,y,z); this file only
 * WARPS those points onto a regulation 94x50 ft court so the 3-point line, lane,
 * restricted area etc. line up with where shots are drawn. No gameplay data is changed
 * and no randomness is used here.
 */
(function () {
  'use strict';
  var PC = (window.PC = {});
  var HX = 5.25, MY = 25;                       // hoop: 5.25 ft from baseline, centred on a 50 ft court
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  /* sim point {x,y,z} -> real half-court feet {D: depth from baseline, Y: across 0..50} */
  PC.warp = function (s) {
    var D, Y, z = s.z, x = s.x, y = s.y;
    if (z === 0 || z === 1) {                   // corner threes: stand just outside the 3 ft corner line
      var k = z === 0 ? (x - 3) / 9 : (97 - x) / 9;
      var off = 0.8 + clamp(k, 0, 1) * 1.8;
      Y = z === 0 ? off : 50 - off;
      D = 1.6 + clamp((92 - y) / 22, 0, 1) * 11.4;
    } else if (z === 2) {                       // above-the-break threes: at / just behind the arc
      var th0 = Math.atan2((x - 50) / 40, (68 - y) / 62);
      var rho = Math.sqrt(Math.pow((x - 50) / 36, 2) + Math.pow((y - 68) / 58, 2));
      var q = clamp((rho - 1.02) / .13, 0, 1);
      var R = 24.3 + q * 2.4;
      D = HX + R * Math.cos(th0 * .92); Y = MY + R * Math.sin(th0 * .92);
      Y = clamp(Y, 1, 49);
      if (D < 14.4) Y = Y < MY ? Math.min(Y, 2.5) : Math.max(Y, 47.5);
    } else if (z === 3) {                       // mid-range
      Y = MY + (x - 50) * .61; D = HX + (88 - y) * .30;
    } else {                                    // paint
      Y = MY + (x - 50) * .6; D = 4.6 + (90 - y) * .45;
    }
    return { D: D, Y: Y };
  };
  /* full-court position: team `me` attacks the left basket, the opponent the right one */
  PC.full = function (s) { var w = PC.warp(s); return s.me ? { X: w.D, Y: w.Y } : { X: 94 - w.D, Y: 50 - w.Y }; };
  /* live half-court view keeps the old 100x94 viewBox: x across (0..100), y 0 = half-court line, 94 = baseline */
  PC.liveXY = function (s) { var w = PC.warp(s); return { x: Math.round(w.Y * 20) / 10, y: Math.round((94 - w.D * 2) * 10) / 10 }; };

  /* ---------- floor art (feet coordinates) ---------- */
  function hash(i) { var h = (i * 2654435761) >>> 0; h ^= h >>> 15; return (h >>> 0) / 4294967295; }
  var DEFS = (function () {
    var tones = ['#d9a766', '#cf9b5a', '#dcad6e', '#c9934f', '#d4a262', '#e0b476', '#cc9857', '#d6a569'], p = '';
    for (var r = 0; r < 8; r++) {
      p += '<rect x="0" y="' + (r * .42) + '" width="14" height=".42" fill="' + tones[(r * 5) % 8] + '"/>';
      var s1 = 2 + hash(r + 3) * 10, s2 = (s1 + 6.5) % 14;
      p += '<path d="M' + s1.toFixed(2) + ' ' + (r * .42) + 'v.42M' + s2.toFixed(2) + ' ' + (r * .42) + 'v.42" stroke="#0004" stroke-width=".04"/>';
      p += '<path d="M0 ' + (r * .42) + 'H14" stroke="#0003" stroke-width=".03"/>';
    }
    return '<defs>' +
      '<pattern id="pcPl" width="14" height="3.36" patternUnits="userSpaceOnUse">' + p + '</pattern>' +
      '<radialGradient id="pcLt" cx=".5" cy=".5" r=".75"><stop offset="0" stop-color="#fff" stop-opacity=".22"/><stop offset=".55" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".5"/></radialGradient>' +
      '<linearGradient id="pcSh" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".45" stop-color="#fff" stop-opacity=".13"/><stop offset=".55" stop-color="#fff" stop-opacity="0"/></linearGradient>' +
      '<clipPath id="pcCl"><rect x="0" y="0" width="94" height="50"/></clipPath><filter id="pcGl" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation=".55"/></filter>' +
      '<filter id="pcDs" x="-50%" y="-50%" width="200%" height="200%"><feDropShadow dx="0" dy=".25" stdDeviation=".25" flood-color="#000" flood-opacity=".6"/></filter>' +
      '</defs>';
  })();
  PC.defs = DEFS;

  /* one half of the court, basket at the left (X=0). `key` is the lane paint colour */
  function half(key, W) {
    var L = '#f8fafc', lw = '.3', o = '';
    // lane + painted areas
    o += '<rect x="0" y="17" width="19" height="16" fill="' + key + '" fill-opacity=".86"/>';
    o += '<path d="M19 19A6 6 0 0 1 19 31Z" fill="' + key + '" fill-opacity=".86"/><path d="M19 19A6 6 0 0 0 19 31Z" fill="' + key + '" fill-opacity=".5"/>';
    o += '<path d="M' + HX + ' 21A4 4 0 0 1 ' + HX + ' 29Z" fill="#fff" fill-opacity=".1"/>';
    o += '<path d="M0 3H14.2A23.75 23.75 0 0 1 14.2 47H0" fill="none" stroke="' + L + '" stroke-width="' + lw + '"/>';
    o += '<g fill="none" stroke="' + L + '" stroke-width="' + lw + '">' +
      '<rect x="0" y="17" width="19" height="16"/>' +
      '<path d="M19 19A6 6 0 0 1 19 31"/><path d="M19 19A6 6 0 0 0 19 31" stroke-dasharray="1 .9"/>' +
      '<path d="M' + HX + ' 21A4 4 0 0 1 ' + HX + ' 29"/><path d="M4 21H' + HX + 'M4 29H' + HX + '"/>' +
      '<path d="M0 15.8h1.2M0 34.2h1.2" stroke-width=".25"/></g>';
    // lane hash marks / blocks
    var h = '';[7, 8.9, 11.9, 14.9, 17.9].forEach(function (x) { h += 'M' + x + ' 17v-1M' + x + ' 33v1'; });
    o += '<path d="' + h + '" stroke="' + L + '" stroke-width=".25" fill="none"/>';
    // backboard + rim
    o += '<path d="M4 22.2V27.8" stroke="#e2e8f0" stroke-width=".4" stroke-linecap="round"/><path d="M4.2 25H4.5" stroke="#f97316" stroke-width=".25"/>';
    o += '<circle cx="' + HX + '" cy="25" r=".78" fill="none" stroke="#f97316" stroke-width=".3"/>';
    return o;
  }
  /* floor: full court (94x50) or half court (47x50, basket at left, half-court line at X=47) */
  PC.floor = function (o) {
    o = o || {}; var full = o.full !== false, W = full ? 94 : 47, kM = o.me || '#7c3aed', kO = o.op || '#dc2626', s = '';
    s += '<rect x="-3" y="-3" width="' + (W + 6) + '" height="56" fill="#0b1220"/>';
    s += '<rect x="-3" y="-3" width="' + (W + 6) + '" height="56" fill="#16233f" opacity=".0"/>';
    s += '<rect x="0" y="0" width="' + W + '" height="50" fill="url(#pcPl)"/>';
    // out-of-bounds apron tint
    s += '<rect x="-3" y="-3" width="' + (W + 6) + '" height="3" fill="#000" opacity=".22"/><rect x="-3" y="50" width="' + (W + 6) + '" height="3" fill="#000" opacity=".22"/>';
    s += half(kM, W);
    if (full) {
      s += '<g transform="translate(94 50) rotate(180)">' + half(kO, W) + '</g>';
      s += '<g fill="none" stroke="#f8fafc" stroke-width=".3"><path d="M47 0V50"/><circle cx="47" cy="25" r="6"/><circle cx="47" cy="25" r="2"/></g>';
      s += '<circle cx="47" cy="25" r="5.85" fill="' + kM + '" fill-opacity=".16"/><path d="M47 19.15A5.85 5.85 0 0 1 47 30.85Z" fill="' + kO + '" fill-opacity=".32"/>';
      s += '<g fill="#fff" fill-opacity=".34" font-family="system-ui" font-weight="900" text-anchor="middle"><text x="47" y="25.9" font-size="2.6" letter-spacing=".3">RNG</text><text x="47" y="28.2" font-size=".95" letter-spacing=".25">GAUNTLET</text></g>';
    } else {
      s += '<g fill="none" stroke="#f8fafc" stroke-width=".3"><path d="M47 0V50"/><path d="M47 19A6 6 0 0 0 47 31"/></g>';
    }
    if (o.dim) s += '<rect x="0" y="0" width="' + W + '" height="50" fill="#040914" opacity="' + o.dim + '"/>';
    s += '<rect x="0" y="0" width="' + W + '" height="50" fill="none" stroke="#f8fafc" stroke-width=".4"/>';
    s += '<rect x="0" y="0" width="' + W + '" height="50" fill="url(#pcLt)"/><rect x="0" y="0" width="' + W + '" height="50" fill="url(#pcSh)"/>';
    return s;
  };

  /* ---------- helpers for charts ---------- */
  function clock(t) { var q = Math.floor(t / 720), rem = Math.max(0, 720 - (t % 720)); return (q > 3 ? 'OT' : 'Q' + (q + 1)) + ' ' + Math.floor(rem / 60) + ':' + String(Math.round(rem % 60)).padStart(2, '0'); }
  var ZN_ = ['Corner 3', 'Corner 3', 'Above-break 3', 'Mid-range', 'Paint'];
  function lastNm(n) { return (window.lastN ? lastN(n) : String(n).split(' ').pop()); }
  function pct(m, a) { return a ? Math.round(m / a * 100) + '%' : '–'; }
  function summ(sh) {
    var z = function (f) { var a = sh.filter(f); return { m: a.filter(function (s) { return s.m; }).length, a: a.length }; };
    return { all: z(function () { return true; }), p: z(function (s) { return s.z === 4; }), md: z(function (s) { return s.z === 3; }), t: z(function (s) { return s.z < 3; }) };
  }

  /* hex-bin heat map: size = shot volume, colour = FG% */
  var HEAT = [[.30, '#3b82f6'], [.38, '#22d3ee'], [.46, '#facc15'], [.54, '#fb923c'], [9, '#ef4444']];
  function heat(c) { for (var i = 0; i < HEAT.length; i++) if (c < HEAT[i][0]) return HEAT[i][1]; return '#ef4444'; }
  PC.hex = function (pts) {
    var R = 2.3, bins = {}, k, mx = 1;
    pts.forEach(function (p) {
      var q = (Math.sqrt(3) / 3 * p.X - p.Y / 3) / R, r = (2 / 3 * p.Y) / R, x = q, z = r, y = -x - z;
      var rx = Math.round(x), ry = Math.round(y), rz = Math.round(z), dx = Math.abs(rx - x), dy = Math.abs(ry - y), dz = Math.abs(rz - z);
      if (dx > dy && dx > dz) rx = -ry - rz; else if (dy > dz) ry = -rx - rz; else rz = -rx - ry;
      k = rx + ',' + rz; var b = bins[k] || (bins[k] = { q: rx, r: rz, n: 0, m: 0 }); b.n++; if (p.m) b.m++;
    });
    var arr = Object.keys(bins).map(function (i) { return bins[i]; }); arr.forEach(function (b) { mx = Math.max(mx, b.n); });
    return arr.map(function (b) {
      var cx = R * Math.sqrt(3) * (b.q + b.r / 2), cy = R * 1.5 * b.r, sc = (.5 + .5 * Math.sqrt(b.n / mx)) * (b.n < 2 ? .55 : 1) * (R * .96), pts_ = '';
      for (var i = 0; i < 6; i++) { var a = Math.PI / 180 * (60 * i - 30); pts_ += (cx + sc * Math.cos(a)).toFixed(2) + ',' + (cy + sc * Math.sin(a)).toFixed(2) + ' '; }
      return '<polygon points="' + pts_ + '" fill="' + heat(b.m / b.n) + '" fill-opacity="' + (.5 + .4 * Math.min(1, b.n / 5)) + '" stroke="#fff" stroke-opacity=".5" stroke-width=".12"><title>' + b.m + '/' + b.n + ' FG (' + Math.round(b.m / b.n * 100) + '%)</title></polygon>';
    }).join('');
  };

  /* ---------- replay: the whole game's shots, in order, one bass hit each ---------- */
  var rpTok = 0;
  PC.rp = function (gi) {
    if (S.brp) { S.brp = 0; rpTok++; render(); return; }
    var g = S.ser.g[gi]; if (!g) return;
    S.bvw = 'shots'; S.brp = 1; var tok = ++rpTok; render();
    if (window.SF) SF.unlock();
    var C = TC(), tn0 = S.tn || 'YOUR SQUAD', on0 = S.ser.t[1], ev = filtShots(g.box, 1, g).concat(filtShots(g.obox, 0, g)).sort(function (a, b) { return a.t - b.t; }),
      env = { pre: 'rp', C: C, names: [g.box.p.map(function (p) { return p.n; }), g.obox.p.map(function (p) { return p.n; })], get ctw() { return document.querySelector('.pcc'); }, get zoomEl() { return document.querySelector('.pcc svg'); } },
      st = window.SF ? SF.newState() : null, tMax = Math.max.apply(null, ev.map(function (s) { return s.t; }).concat([2800])) + 40, DUR = 52000, vt = 0, last = null, k = 0, fired = [], hold = 0;
    ev.forEach(function (e) { e.at = null; }); if (window.SF) SF.gwMark(g, ev); var gwE = ev.filter(function (e) { return e.gw; })[0], gwP = 0, wAt = 0, wLast = 0, wps = window.SF ? SF.wpOf(g) : null;
    if (window.SF) SF.paint('rp', st, null, env);
    var lbl = function (e, age) { return (e.m && e.ck) || age < 1500 && e.m ? PC.label(e, e.me ? C.me : C.op) : ''; };
    function f(now) {
      if (tok !== rpTok || !S.brp) return;
      var dg = document.getElementById('pcdots'); if (!dg) { return; }
      if (last == null) last = now; var dt = now - last; last = now;
      var T0 = vt / DUR * tMax, fac = now < hold ? .22 : 1;
      if (gwE && T0 >= gwE.t - 14 && T0 < gwE.t) { fac = .09; if (!gwP) { gwP = 1; SF.hit('gwpre'); } }
      vt += dt * fac * (S.brpx || 1);
      var T = vt / DUR * tMax;
      while (k < ev.length && ev[k].t <= T) {
        var e = ev[k++]; e.at = now; fired.push(e);
        var w = PC.full(e); env.px = Math.max(10, Math.min(90, (w.X + 2) / 98 * 100)); env.py = Math.max(10, Math.min(90, (w.Y + 2) / 54 * 100));
        if (window.SF) SF.shot(e, st, env);
        if (e.m) wAt = now; if (e.m && (e.ck === 'h' || e.bz)) hold = now + (e.gw ? 2800 : 1500);
      }
      var h = '';
      for (var i = 0; i < fired.length; i++) { var e2 = fired[i], p = PC.full(e2), age = now - e2.at; h += SF.glyph(p.X, p.Y, .62, e2, age, e2.me ? C.me : C.op); }
      for (var j = Math.max(0, fired.length - 14); j < fired.length; j++) { var e3 = fired[j], a3 = now - e3.at; if (e3.m && (e3.ck || a3 < 1700)) h += PC.label(e3, e3.me ? C.me : C.op); }
      dg.innerHTML = h;
      if (wps && window.SF && now - wLast > 80) { wLast = now; SF.wpDraw('rp', wps, T, C, tn0, on0, wAt); }
      var q = document.getElementById('rpq'); 
      if (k < ev.length || T < tMax) requestAnimationFrame(f); else { S.brp = 0; setTimeout(function () { if (tok === rpTok) render(); }, 2600); }
    }
    requestAnimationFrame(f);
  };
  PC.marker = function (s, col) {
    var p = PC.full(s), X = p.X.toFixed(2), Y = p.Y.toFixed(2), h = '', hu = s.m && s.ck === 'h', cu = s.m && s.ck === 'c';
    var tip = '<title>' + s.nm + ' · ' + (s.m ? 'MAKE' : 'miss') + ' · ' + (ZN_[s.z] || '') + ' · ' + clock(s.t) + (s.cl ? ' · CLUTCH' : '') + (hu ? ' · GO-AHEAD' : '') + '</title>';
    if (window.SF) h = SF.glyph(p.X, p.Y, .62, s, Infinity, col);
    else if (s.m) h = '<circle cx="' + X + '" cy="' + Y + '" r="1" fill="' + col + '" stroke="#fff" stroke-width=".25"/>'; else h = '<circle cx="' + X + '" cy="' + Y + '" r=".8" fill="none" stroke="' + col + '" stroke-width=".3"/>';
    return '<g>' + h + tip + '</g>';
  };
  PC.label = function (s, col) {
    var p = PC.full(s), nm = lastNm(s.nm), w = Math.max(6, nm.length * 1.05 + 1.6), y = p.Y > 40 ? p.Y - 3.6 : p.Y + 2.1, x = clamp(p.X, w / 2 + .5, 93.5 - w / 2), bc = s.ck === 'h' ? '#ef4444' : '#a78bfa';
    return '<g><rect x="' + (x - w / 2).toFixed(2) + '" y="' + y.toFixed(2) + '" width="' + w.toFixed(2) + '" height="2.2" rx="1.1" fill="#0b1220" fill-opacity=".9" stroke="' + bc + '" stroke-width=".14"/><text x="' + x.toFixed(2) + '" y="' + (y + 1.55).toFixed(2) + '" font-size="1.35" font-weight="800" text-anchor="middle" fill="#fff" font-family="system-ui">' + nm + '</text></g>';
  };

  /* the whole panel: header strips, court, legend. Uses the game globals S, TC, filtShots. */
  PC.panel = function (g) {
    var C = TC(), me = filtShots(g.box, 1, g), op = filtShots(g.obox, 0, g), sh = me.concat(op), mode = S.bvw || 'shots', q = S.bq;
    var tn = S.tn || 'YOUR SQUAD', on = S.ser.t[0] + ' ' + S.ser.t[1];
    var qb = function (l, v) { return "<button class='btn s " + (q === v ? 'on' : '') + "' onclick='S.brp=0;bqS(" + (v == null ? 'null' : v) + ")'>" + l + '</button>'; };
    var vb = function (l, v) { return "<button class='btn s " + (mode === v ? 'on' : '') + "' onclick=\"S.bvw='" + v + "';render()\">" + l + '</button>'; };
    var strip = function (name, col, pts, sm, right) {
      var c = function (l, o) { return "<span><b>" + l + '</b> ' + o.m + '-' + o.a + ' <i>' + pct(o.m, o.a) + '</i></span>'; };
      return "<div class='pcs' style='--tc:" + col + ";" + '' + "'><div class='pcn'><em></em>" + name + "<strong>" + pts + '</strong></div><div class="pcz">' + c('FG', sm.all) + c('PAINT', sm.p) + c('MID', sm.md) + c('3PT', sm.t) + '</div></div>';
    };
    var gi = S.ser.g.indexOf(g), rp = !!S.brp && mode !== 'heat', body;
    if (rp) body = "<g id='pcdots'></g>";
    else if (mode === 'heat') {
      body = PC.hex(me.map(function (s) { var p = PC.full(s); return { X: p.X, Y: p.Y, m: s.m }; })) + PC.hex(op.map(function (s) { var p = PC.full(s); return { X: p.X, Y: p.Y, m: s.m }; }));
    } else {
      body = sh.map(function (s) { return PC.marker(s, s.me ? C.me : C.op); }).join('') + sh.filter(function (s) { return s.m && s.ck; }).map(function (s) { return PC.label(s, s.me ? C.me : C.op); }).join('');
    }
    var leg = mode === 'heat'
      ? "<span class='pcl'>Hex size = shot volume · colour = FG%</span>" + HEAT.map(function (h, i) { return "<span><i style='background:" + h[1] + "'></i>" + ['<30%', '30-38%', '38-46%', '46-54%', '54%+'][i] + '</span>'; }).join('')
      : "<span><i class='pcmk' style='background:" + C.me + "'></i>" + tn + " make</span><span><b class='xk' style='color:" + C.me + "'>✕</b> miss</span><span><i class='pcmk' style='background:" + C.op + "'></i>" + on + " make</span><span><b class='xk' style='color:" + C.op + "'>✕</b> miss</span><span><i style='border:2px solid #ef4444;background:#ef444433'></i>go-ahead / buzzer</span><span><i style='border:2px solid #a78bfa'></i>cut the lead</span>";
    return "<div class='pcw'><div class='qf'>" + qb('ALL', null) + qb('Q1', 0) + qb('Q2', 1) + qb('Q3', 2) + qb('Q4', 3) + (g.ot ? qb('OT', 4) : '') + "<button class='btn s " + (S.bcl ? 'on' : '') + "' onclick='S.brp=0;bcS()'>⏱ CLUTCH</button><span class='pcsp'></span><button class='btn s " + (rp ? 'on' : '') + "' onclick='PC.rp(" + gi + ")'>" + (rp ? '■ STOP' : '▶ REPLAY') + "</button>" + vb('● SHOTS', 'shots') + vb('⬢ HEAT', 'heat') + '</div>' +
      "<div class='pcb'>" + strip(tn, C.me, g.a, summ(me), 0) + strip(on, C.op, g.b, summ(op), 1) + '</div>' +
      (g.sch && typeof schSum !== 'undefined' ? "<div class='pcsc'><div style='--c:" + C.me + "'><small>" + tn + " defense</small>" + (schSum(g.sch[0], Object.values(g.sch[0]).reduce(function (a, b) { return a + b; }, 0) || 1) || 'Man-to-Man') + "</div><div style='--c:" + C.op + "'><small>" + on + " defense</small>" + (schSum(g.sch[1], Object.values(g.sch[1]).reduce(function (a, b) { return a + b; }, 0) || 1) || 'Man-to-Man') + '</div></div>' : '') +
      "<div class='pcc'><svg viewBox='-2 -2 98 54' xmlns='http://www.w3.org/2000/svg'>" + PC.defs + PC.floor({ full: true, me: C.me, op: C.op, dim: rp ? .5 : .3 }) + "<g clip-path='url(#pcCl)'>" + body + "</g>" + (sh.length ? '' : "<g font-family='system-ui' text-anchor='middle'><rect x='27' y='21' width='40' height='8' rx='2' fill='#0b1220' fill-opacity='.85'/><text x='47' y='25.8' font-size='2.4' font-weight='700' fill='#cbd5e1'>No shots match this filter</text></g>") + "</svg></div>" + (rp && window.SF ? SF.hud('rp', C, tn, S.ser.t[1], SF.wpHTML(SF.wpOf(g), 0, C, tn, S.ser.t[1])) : (window.SF ? SF.wpMount('bw', SF.wpHTML(SF.wpOf(g), Infinity, C, tn, S.ser.t[1])) : '')) + "<div class='fcl'>" + leg + '</div></div>';
  };
})();
