/* RNG-GAUNTLET - premium card renderer (original procedural art). Pure functions, no game state writes. */
(function () {
  'use strict';
  var CV = (window.CV = { version: '1.0' });
  function hash(s) { var h = 0; for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return Math.abs(h); }
  var COL = ['#9ca3af', '#d08a45', '#e5e7eb', '#facc15', '#38bdf8', '#34d399', '#c084fc', '#fbbf24'];
  /* crystal facets behind the player (deterministic per name) */
  function crystals(p, rr) {
    if (rr < 3) return '';
    var h = hash(p.n), n = rr >= 6 ? 9 : rr >= 4 ? 7 : 4, c = COL[rr], out = '';
    for (var i = 0; i < n; i++) {
      var s = (h >> (i * 2)) & 255, x = (s * 37 + i * 61) % 100, y = (s * 53 + i * 29) % 70, w = 14 + (s % 18), hgt = 24 + (s % 30), sk = (s % 11) - 5;
      out += '<polygon class="fc' + (1 + (i % 2)) + '" points="' + x + ',' + y + ' ' + (x + w) + ',' + (y + sk) + ' ' + (x + w * .6) + ',' + (y + hgt) + ' ' + (x - w * .3) + ',' + (y + hgt * .8) + '" fill="' + c + '" opacity="' + (.12 + (s % 5) / 40).toFixed(2) + '" stroke="' + c + '" stroke-opacity=".55" stroke-width=".35"/>';
    }
    if (rr >= 6) for (var k = 0; k < 14; k++) { var q = (h >> k) & 255; out += '<circle cx="' + (q * 7 % 100) + '" cy="' + (q * 13 % 80) + '" r=".5" fill="#fff" opacity=".8"/>'; }
    return '<svg class="cv-fx" viewBox="0 0 100 100" preserveAspectRatio="none">' + out + '</svg>';
  }
  function sparks(rr, h) {
    if (rr < 4) return '';
    var n = rr >= 7 ? 7 : rr >= 6 ? 6 : 4, o = '';
    for (var i = 0; i < n; i++) o += '<i class="cv-sp" style="left:' + (10 + ((h >> i) * 17) % 80) + '%;top:' + (12 + ((h >> (i + 3)) * 23) % 55) + '%;animation-delay:' + (-(i * .7)) + 's"></i>';
    return o;
  }
  /* original silhouette portrait: bust with jersey, number, rim light. pos shifts build; archetype shifts pose */
  function art(p, rr, dark) {
    var h = hash(p.n), c = COL[rr], big = p.pos === 'C' || p.pos === 'PF', sh = big ? 1.08 : p.pos === 'PG' || p.pos === 'SG' ? .94 : 1, id = 'a' + h + (dark ? 'd' : '');
    var num = (h % 44) + 1, jer = dark ? '#000' : (rr >= 7 ? '#8a3a0e' : rr >= 6 ? '#5b21b6' : rr >= 5 ? '#047857' : rr >= 4 ? '#0369a1' : rr >= 3 ? '#854d0e' : rr >= 2 ? '#4b5563' : rr >= 1 ? '#7c4a1d' : '#374151');
    var body = dark ? '#000' : 'url(#b' + id + ')';
    return '<svg viewBox="0 0 100 110" xmlns="http://www.w3.org/2000/svg"><defs>' +
      '<linearGradient id="b' + id + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2a3550"/><stop offset=".55" stop-color="#0d1322"/><stop offset="1" stop-color="#05070d"/></linearGradient>' +
      '<linearGradient id="j' + id + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + jer + '"/><stop offset="1" stop-color="#05070d"/></linearGradient>' +
      '<linearGradient id="r' + id + '" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stop-color="' + c + '"/><stop offset=".45" stop-color="' + c + '" stop-opacity="0"/><stop offset="1" stop-color="' + c + '" stop-opacity=".7"/></linearGradient></defs>' +
      '<g transform="translate(50 0) scale(' + sh + ') translate(-50 0)">' +
      '<path d="M6 110 C6 78 24 68 50 66 C76 68 94 78 94 110Z" fill="' + (dark ? '#000' : 'url(#j' + id + ')') + '"/>' +
      '<path d="M6 110 C6 78 24 68 50 66 C76 68 94 78 94 110" fill="none" stroke="' + (dark ? c : 'url(#r' + id + ')') + '" stroke-width="1.2"/>' +
      '<path d="M37 68 L50 88 L63 68" fill="none" stroke="' + (dark ? '#000' : '#ffffff66') + '" stroke-width="2.4"/>' +
      (dark ? '' : '<text x="50" y="106" font-size="14" font-weight="900" text-anchor="middle" fill="#ffffffaa" font-family="Impact,Arial Narrow,sans-serif">' + num + '</text>') +
      '<path d="M43 52 h14 v18 q-7 6 -14 0z" fill="' + body + '"/>' +
      '<path d="M35.5 36 C35.5 17 64.5 17 64.5 36 C64.5 52 57 59 50 59 C43 59 35.5 52 35.5 36Z" fill="' + body + '"/>' +
      '<path d="M35.5 36 C35.5 17 64.5 17 64.5 36 C64.5 52 57 59 50 59 C43 59 35.5 52 35.5 36Z" fill="none" stroke="' + (dark ? c : 'url(#r' + id + ')') + '" stroke-width="1.3"/>' +
      '<path d="M40 24 C46 19 56 19 61 25" fill="none" stroke="#ffffff33" stroke-width="1.4" stroke-linecap="round"/></g></svg>';
  }
  CV.art = art;
  /* o: {p, rr, ovr (number or null), slot, archetype, desc, cls, extra, onclick, id} */
  CV.card = function (o) {
    var p = o.p, rr = o.rr, h = hash(p.n), nm = p.n.replace(/\s*\(.*\)$/, '').trim(), parts = nm.split(' '), fn = parts.length > 1 ? parts[0] : '', ln = parts.length > 1 ? parts.slice(1).join(' ') : parts[0];
    var photo = window.PHOTO && PHOTO[p.n];
    return '<div class="c cv r' + rr + ' ' + (o.cls || '') + '" style="--rc:' + COL[rr] + '"' + (o.onclick ? ' onclick="' + o.onclick + '"' : '') + '>' +
      '<i class="cv-bg"></i>' + crystals(p, rr) + sparks(rr, h) +
      '<div class="cv-art">' + (photo ? '<img src="' + photo + '" alt="" style="width:100%;height:100%;object-fit:cover">' : art(p, rr, false)) + '</div><i class="cv-holo"></i>' +
      '<div class="cv-ovr' + (o.ovr == null ? ' q' : '') + '">' + (o.ovr == null ? '??' : o.ovr) + '</div>' +
      '<div class="cv-meta"><b>' + p.pos + '</b><i>' + (o.icon || '') + '</i></div>' +
      (o.locked ? '<span class="cv-lock">🔒</span>' : '') +
      '<div class="cv-plate">' + (o.slot ? '<span class="sl">' + o.slot + '</span>' : '') + (fn ? '<span class="fn">' + fn + '</span>' : '') + '<b class="ln">' + ln + '</b><span class="ar">' + (o.archetype || '') + '</span>' + (o.desc ? '<small class="dsc">' + o.desc + '</small>' : '') + (o.chips ? '<div class="chips">' + o.chips + '</div>' : '') + '</div></div>';
  };

  /* ================= COLLECTION (persisted per browser; try/catch everywhere) ================= */
  var KEY = 'rng-collection-v1', mem = null;
  function load() { if (mem) return mem; try { mem = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { mem = {}; } return mem; }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(mem)); } catch (e) {} }
  CV.collect = function (p) {
    if (!p || !p.n || p.pos == null) return false;
    var m = load(), e = m[p.n], first = !e;
    if (first) e = m[p.n] = { c: 0, t: Date.now(), nw: 1 };
    e.c++; save(); return first;
  };
  CV.count = function () { return Object.keys(load()).length; };
  CV.newCount = function () { var m = load(); return Object.keys(m).filter(function (k) { return m[k].nw; }).length; };
  CV.f = { r: -1, s: 'rar', o: 0 };   // rarity filter, sort, owned-only
  CV.sel = null;
  CV.set = function (k, v) { CV.f[k] = v; render(); };
  CV.open = function (i) { CV.sel = i; render(); };
  CV.close = function () { CV.sel = null; render(); };
  CV.markSeen = function (n) { var m = load(); if (m[n] && m[n].nw) { m[n].nw = 0; save(); } };
  CV.clear = function () { mem = {}; save(); render(); };
  var RN = function (rr) { return R[rr][0]; };
  function list() {
    var m = load(), arr = P.map(function (p, i) { return { p: p, i: i, rr: rar(p.ovr), e: m[p.n] }; });
    arr = arr.filter(function (x) { return (CV.f.r < 0 || x.rr === CV.f.r) && (!CV.f.o || x.e); });
    var so = { rar: function (a, b) { return (!!b.e - !!a.e) || b.rr - a.rr || b.p.ovr - a.p.ovr || a.p.n.localeCompare(b.p.n); }, ovr: function (a, b) { return b.p.ovr - a.p.ovr; }, nm: function (a, b) { return a.p.n.localeCompare(b.p.n); }, nw: function (a, b) { return ((b.e && b.e.nw) | 0) - ((a.e && a.e.nw) | 0) || b.rr - a.rr; } };
    return arr.sort(so[CV.f.s] || so.rar);
  }
  CV.view = function () {
    var m = load(), tot = P.length, own = CV.count(), items = list(), nw = CV.newCount();
    var chip = function (v, l) { return '<button class="btn s' + (CV.f.r === v ? ' on' : '') + '" onclick="CV.set(\'r\',' + v + ')">' + l + '</button>'; };
    var srt = function (v, l) { return '<button class="btn s' + (CV.f.s === v ? ' on' : '') + '" onclick="CV.set(\'s\',\'' + v + '\')">' + l + '</button>'; };
    var cells = items.map(function (x) {
      if (!x.e) return '<div class="c cv cvlock r' + x.rr + '" style="--rc:' + COL[x.rr] + '" onclick="CV.open(' + x.i + ')"><i class="cv-bg"></i><div class="cv-art">' + art(x.p, x.rr, true) + '</div><div class="cv-ovr q">?</div><div class="cv-meta"><b>' + x.p.pos + '</b><i>' + R[x.rr][1] + '</i></div><div class="cv-plate"><b class="ln">UNDISCOVERED</b><span class="ar">' + RN(x.rr) + '</span></div></div>';
      var t = T[x.p.a], h = CV.card({ p: x.p, rr: x.rr, ovr: x.p.ovr, icon: R[x.rr][1], archetype: AN[x.p.a], cls: 'cvg', onclick: 'CV.open(' + x.i + ')' });
      return x.e.nw ? h.replace('<div class="cv-plate">', '<span class="cv-new">NEW</span><div class="cv-plate">') : h;
    }).join('');
    return '<div class="cvh"><h2>📚 COLLECTION</h2><div class="cvbar"><div class="cvb"><i style="width:' + Math.round(own / tot * 100) + '%"></i></div><b>' + own + ' / ' + tot + '</b></div>' +
      '<div class="qf">' + chip(-1, 'ALL') + R.map(function (r, k) { var o = 0, t = 0; P.forEach(function (q) { if (rar(q.ovr) === k) { t++; if (m[q.n]) o++; } }); return chip(k, r[1] + ' ' + o + '/' + t); }).join('') + '</div>' +
      '<div class="qf"><span class="mut" style="align-self:center">SORT</span>' + srt('rar', 'Rarity') + srt('ovr', 'OVR') + srt('nm', 'Name') + srt('nw', 'New' + (nw ? ' (' + nw + ')' : '')) + '<button class="btn s' + (CV.f.o ? ' on' : '') + '" onclick="CV.set(\'o\',' + (CV.f.o ? 0 : 1) + ')">Owned only</button></div>' +
      '<small class="mut">Players you pull or lock are added here and kept in this browser across runs. Showing ' + items.length + '.</small></div><div class="cvgrid">' + (cells || '<div class="panel">Nothing matches this filter yet.</div>') + '</div>';
  };
  CV.detail = function () {
    if (CV.sel == null || !P[CV.sel]) return '';
    var p = P[CV.sel], rr = rar(p.ovr), e = load()[p.n], a = pAt(p), zz = (window.zp ? zp(p) : null);
    CV.markSeen(p.n);
    var bars = LB.map(function (l, k) { var v = a.a[k]; return '<div class="rr" style="--rc:' + COL[rr] + '"><span class="n">' + l + '</span><span class="bar"><b style="width:' + Math.min(100, Math.max(6, (v - 40) / 90 * 100)) + '%"></b></span><em>' + (e ? v : '?') + '</em></div>'; }).join('');
    var big = e ? CV.card({ p: p, rr: rr, ovr: p.ovr, icon: R[rr][1], archetype: AN[p.a], desc: (window.dsc ? dsc(p) : ''), cls: 'cvbig' }) :
      '<div class="c cv cvbig cvlock r' + rr + '" style="--rc:' + COL[rr] + '"><i class="cv-bg"></i><div class="cv-art">' + art(p, rr, true) + '</div><div class="cv-ovr q">?</div><div class="cv-plate"><b class="ln">UNDISCOVERED</b><span class="ar">' + RN(rr) + '</span></div></div>';
    return '<div class="mo" onclick="CV.close()"><div class="cvd" onclick="event.stopPropagation()"><div class="cvstage">' + big + '</div><div class="cvinfo"><h3>' + (e ? p.n : 'Unknown ' + RN(rr) + ' player') + '</h3>' +
      '<div class="qf"><span class="pill">' + R[rr][1] + ' ' + RN(rr) + '</span><span class="pill">' + p.pos + '</span>' + (e ? '<span class="pill">' + AN[p.a] + '</span><span class="pill">' + ft(a.f) + '</span>' : '') + '</div>' +
      (e ? '<p class="mut">Pulled <b>' + e.c + '×</b> · first obtained ' + new Date(e.t).toLocaleDateString() + '</p>' : '<p class="mut">Pull or lock this player in the draft to add him to your collection.</p>') +
      '<div class="rot">' + bars + '</div><button class="btn" onclick="CV.close()">Close</button></div></div></div>';
  };
  /* inspection tilt on the big card + glare */
  CV.post = function () {
    var el = document.querySelector('.cvbig'); if (!el || el.__t) return; el.__t = 1;
    var st = el.parentNode, mv = function (x, y) { var b = st.getBoundingClientRect(), px = (x - b.left) / b.width - .5, py = (y - b.top) / b.height - .5; el.style.transform = 'perspective(900px) rotateY(' + (px * 40) + 'deg) rotateX(' + (-py * 40) + 'deg)'; el.style.setProperty('--mx', (px + .5) * 100 + '%'); el.style.setProperty('--my', (py + .5) * 100 + '%'); };
    st.addEventListener('mousemove', function (e) { mv(e.clientX, e.clientY); });
    st.addEventListener('touchmove', function (e) { var t = e.touches[0]; mv(t.clientX, t.clientY); }, { passive: true });
    st.addEventListener('mouseleave', function () { el.style.transform = ''; });
  };
})();
