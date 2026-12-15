// Sim calibration harness. Lives outside files/ so it never ships.
// Paste into the page console (localhost:8802) with a squad drafted, then:
//   CALIB.run({games:30, shifts:[-5,0,5,10,15,20,25,30,35]})   // real game() maths, buckets by intended win chance
//   CALIB.run({..., tend:false})                                // same with player tendencies switched off
//   CALIB.curve({games:4, prFix:...})                           // fix the intended win chance exactly
// Each row: pr = win chance game() intends, wp0 = what the live chart shows at tip-off, win = what the sim did.
// Uses SIMCAL from index.html, so it always measures the live settings.
window.CALIB = {
  one(t, home, o) {
    const K = typeof SIMCAL !== 'undefined' ? SIMCAL : { k: 5, bias: 0, edge: 6.4 }, my = pow(), op = t[2] + GM[S.gm].opp;
    const vt = S.sl.slice(0, 11).filter(p => p.v).length;
    const d = my - op + (o.dShift || 0) + (home ? 0 : Math.min(3, vt * .5)) + (home ? 1.5 : -1.5);
    const pr = o.prFix != null ? o.prFix : cl(1 / (1 + Math.exp(-d / 5)), .04, .96);
    const mp = S.sl.slice(0, 11).map(p => ({ n: p.n, a: p.a, ovr: ev(p), pos: p.pos })), or = oppRoster(t),
      om = [32, 32, 30, 30, 30, 24, 16, 14, 12, 10, 10], ex = K.k * Math.log(pr / (1 - pr)) + K.bias - (my - op),
      avgMe = wOvr(), avgOp = or.reduce((a, p, i) => a + p.ovr * om[i], 0) / 240,
      mo = tmOpts(mp, S.min, or), oo = tmOpts(or, null, mp, S.min);
    const r = simGame(mp, or, { mtA: S.min, mtB: om, shA: (my - avgMe) + ex / 2, shB: (op - avgOp) - ex / 2,
      fatA: {}, fatB: {}, formA: {}, formB: {}, pzA: mo.pz, pzB: oo.pz, cfgA: withOff(coachCfg(S.sl[11])), cfgB: oppCfg(t), era: eraPace(t[0]) });
    return { pr, wp0: SF.wp(0, 0, K.edge * Math.log(pr / (1 - pr))), win: r.a > r.b, a: r.a, b: r.b, ot: r.ot };
  },
  run(o) {
    o = o || {}; const N = o.games || 20, saveM = window.tdM, saveR = window.tdRec, rows = [];
    if (o.tend === false) { window.tdM = () => 0; window.tdRec = (p, m) => m; }
    const teams = (o.teams || TEAMS.slice(0, 8).flat()).filter(Boolean), shifts = o.shifts || [0];
    try { for (const t of teams) for (const ds of shifts) for (let g = 0; g < N; g++) rows.push(this.one(t, g % 2 == 0, { ...o, dShift: ds })); }
    finally { window.tdM = saveM; window.tdRec = saveR; }
    const B = [[0, .2], [.2, .35], [.35, .5], [.5, .65], [.65, .8], [.8, 1.01]];
    const buckets = B.map(([lo, hi]) => { const r = rows.filter(x => x.pr >= lo && x.pr < hi); if (!r.length) return null;
      const m = k => r.reduce((a, x) => a + x[k], 0) / r.length;
      return { range: `${Math.round(lo * 100)}-${Math.round(Math.min(hi, 1) * 100)}%`, n: r.length, intended: +(m('pr') * 100).toFixed(1), shown: +(m('wp0') * 100).toFixed(1), actual: +(r.filter(x => x.win).length / r.length * 100).toFixed(1) }; }).filter(Boolean);
    const avg = k => +(rows.reduce((a, x) => a + x[k], 0) / rows.length).toFixed(1);
    return { games: rows.length, ptsMe: avg('a'), ptsOpp: avg('b'), totalPts: +(avg('a') + avg('b')).toFixed(1), otRate: +(rows.filter(x => x.ot).length / rows.length * 100).toFixed(1), buckets };
  },
  curve(o) { const out = {}; for (const p of [.2, .35, .5, .65, .8]) out[p] = this.run({ ...o, prFix: p }).buckets[0].actual; return out; }
};
