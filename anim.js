/* Erklär-Animationen der Fußball-Akademie.
   Zwei Ansichten: "side" (Strichmännchen von der Seite) und "top" (Aufbau und Laufweg von oben).
   Jede Übung bekommt über die Tabelle MAP eine Vorlage mit Einstellungen. */
(function () {
  "use strict";
  const NS = "http://www.w3.org/2000/svg";
  const W = 240, H = 206, GY = 150, BY = 143;
  const C = { ink: "#f4f8f2", leg: "#ffd60a", cup: "#ff9f1c", wall: "#9fb8a8", goal: "#ffffff", korb: "#c08a4e", line: "rgba(255,255,255,.55)", path: "rgba(255,214,10,.55)", balloon: "#ff7eb6", red: "#ff5a4e" };

  /* ---------- Skelett ---------- */
  const J = ["h", "s", "p", "kL", "fL", "kR", "fR", "hL", "hR"];
  const ST = { h: [0, -54], s: [0, -38], p: [0, 0], kL: [-3, 25], fL: [-6, 50], kR: [3, 25], fR: [6, 50], hL: [-14, -8], hR: [14, -8] };
  /* pose(x, overrides, yOffset, rotationDeg, dir) -> flaches Array */
  function pose(x, o, y, r, d) {
    d = d || 1; const a = [];
    J.forEach(k => { const v = (o && o[k]) || ST[k]; a.push(x + d * v[0], 100 + (y || 0) + v[1]); });
    a.push(r || 0, d); return a;
  }
  const SQ = { h: [8, -48], s: [6, -32], kL: [12, 12], fL: [-2, 32], kR: [16, 12], fR: [2, 32], hL: [16, -6], hR: [22, -4] };
  const SQY = 18;
  const KB = { kR: [-6, 22], fR: [-20, 38], hL: [10, -14], hR: [-14, -4] };          // ausholen
  const KC = { kR: [14, 20], fR: [28, 40], hL: [-16, -14], hR: [12, -2] };           // treffen
  const KF = { kR: [20, 8], fR: [36, 22], hL: [-16, -16], hR: [14, -6] };            // durchschwingen
  const UP = { hL: [-12, -62], hR: [12, -62] };
  const lerp = (a, b, k) => a + (b - a) * k;

  /* ---------- Vorlagen Seitenansicht ---------- */
  const S = {};
  S.tap = o => {
    const bx = 132, one = o.one;
    const L = one ? { kL: [-8, 18], fL: [-14, 36] } : {};
    const f = [
      { t: 0, f: [pose(100, Object.assign({}, L))], b: [bx, BY] },
      { t: .25, f: [pose(102, Object.assign({ kR: [18, 18], fR: [30, 36] }, L))], b: [bx, BY] },
      { t: .5, f: [pose(100, Object.assign({}, L))], b: [bx, BY] },
      { t: .75, f: [pose(102, one ? Object.assign({ kR: [18, 18], fR: [30, 36] }, L) : { kL: [16, 18], fL: [28, 36] })], b: [bx, BY] }];
    return { v: "side", dur: one ? 1.4 : 1.2, frames: f, props: o.props || [] };
  };
  S.roll = o => {
    const ft = x => ({ kR: [x * .5 + 8, 18], fR: [x, 36] });
    return { v: "side", dur: 2.4, props: [], frames: [
      { t: 0, f: [pose(100, ft(20))], b: [120, BY] },
      { t: .5, f: [pose(104, ft(36))], b: [140, BY] },
      { t: 1, f: [pose(100, ft(20))], b: [120, BY] }] };
  };
  S.drag = o => ({ v: "side", dur: 2, props: [], frames: [
    { t: 0, f: [pose(96, { kR: [22, 18], fR: [36, 36] })], b: [134, BY] },
    { t: .35, f: [pose(92, { kR: [12, 20], fR: [18, 38] })], b: [114, BY] },
    { t: .55, f: [pose(92, { kR: [10, 22], fR: [16, 46] })], b: [112, BY] },
    { t: .8, f: [pose(96, KC)], b: [o.heel ? 70 : 140, BY] },
    { t: 1, f: [pose(96, { kR: [22, 18], fR: [36, 36] })], b: [134, BY] }] });
  S.juggle = o => {
    const part = o.part || "fuss", bounce = o.bounce;
    const hit = part === "knie" ? { kR: [24, -2], fR: [24, 24] } : part === "kopf" ? { h: [2, -58] } : { kR: [12, 18], fR: [24, 34] };
    const cy = part === "knie" ? 90 : part === "kopf" ? 26 : 128, top = part === "kopf" ? 12 : 60;
    const bx = part === "kopf" ? 102 : part === "knie" ? 124 : 124;
    const ball = o.balloon ? "balloon" : "ball";
    if (o.mix) return { v: "side", dur: 2.4, ball, frames: [
      { t: 0, f: [pose(100, { kR: [12, 18], fR: [24, 34] })], b: [124, 128] },
      { t: .25, f: [pose(100)], b: [122, 60] },
      { t: .5, f: [pose(100, { kR: [24, -2], fR: [24, 24] })], b: [124, 90] },
      { t: .75, f: [pose(100)], b: [122, 50] },
      { t: 1, f: [pose(100, { kR: [12, 18], fR: [24, 34] })], b: [124, 128] }] };
    const fr = [
      { t: 0, f: [pose(100, hit)], b: [bx, cy] },
      { t: .5, f: [pose(100)], b: [bx, top] },
      { t: 1, f: [pose(100, hit)], b: [bx, cy] }];
    if (bounce) { fr[1].b = [bx, 70]; fr.splice(2, 0, { t: .75, f: [pose(100)], b: [bx, BY] }); }
    return { v: "side", dur: o.balloon ? 2.4 : 1.4, ball, frames: fr };
  };
  /* Frontansicht: Ball zwischen den Füßen */
  S.tiktak = o => {
    const F = { kL: [-10, 25], fL: [-18, 50], kR: [10, 25], fR: [18, 50], hL: [-20, -6], hR: [20, -6] };
    if (o.step) return { v: "side", front: true, dur: 2.4, frames: [
      { t: 0, f: [pose(120, F)], b: [120, BY] },
      { t: .2, f: [pose(120, Object.assign({}, F, { kR: [8, 16], fR: [10, 34] }))], b: [120, BY] },
      { t: .35, f: [pose(120, Object.assign({}, F, { kR: [0, 14], fR: [-6, 34] }))], b: [120, BY] },
      { t: .5, f: [pose(118, Object.assign({}, F, { kL: [-16, 22], fL: [-6, 46] }))], b: [120, BY] },
      { t: .75, f: [pose(100, F)], b: [70, BY] },
      { t: 1, f: [pose(120, F)], b: [120, BY] }] };
    if (o.move) return { v: "side", front: true, dur: 2, frames: [
      { t: 0, f: [pose(110, Object.assign({}, F, { fR: [12, 50] }))], b: [124, BY] },
      { t: .5, f: [pose(130, Object.assign({}, F, { fL: [-12, 50] }))], b: [118, BY] },
      { t: 1, f: [pose(110, Object.assign({}, F, { fR: [12, 50] }))], b: [124, BY] }] };
    const one = o.one;
    return { v: "side", front: true, dur: one ? 1.2 : 0.9, frames: [
      { t: 0, f: [pose(120, Object.assign({}, F, { fL: [-12, 50] }))], b: one ? [126, BY] : [112, BY] },
      { t: .5, f: [pose(120, Object.assign({}, F, one ? { fR: [26, 50] } : { fR: [12, 50] }))], b: one ? [146, BY] : [128, BY] },
      { t: 1, f: [pose(120, Object.assign({}, F, { fL: [-12, 50] }))], b: one ? [126, BY] : [112, BY] }],
      props: o.look ? [{ k: "spot", x: 120, y: 18 }] : [] };
  };
  S.airstop = o => ({ v: "side", dur: 2, frames: [
    { t: 0, f: [pose(100, { hL: [10, -14], hR: [16, -12] })], b: [116, 86] },
    { t: .35, f: [pose(100, UP)], b: [120, 30] },
    { t: .7, f: [pose(100, { kR: [16, 16], fR: [26, 32] })], b: [126, 132] },
    { t: .85, f: [pose(100, { kR: [16, 18], fR: [26, 36] })], b: [126, BY] },
    { t: 1, f: [pose(100, { hL: [10, -14], hR: [16, -12] })], b: [116, 86] }] });
  /* Schuss auf ein Ziel */
  S.shoot = o => {
    const tg = o.target || "none", tx = o.tx || 200, lob = o.lob, volley = o.volley, run = o.run;
    const ty = tg === "korb" || tg === "korbU" ? BY - 4 : tg === "kissen" ? BY - 8 : tg === "tor" ? (o.high ? 104 : BY - 6) : tg === "stuhl" ? BY : tg === "tier" ? 104 : tg === "zone" ? BY : tg === "becher" || tg === "pyr" || tg === "gate" ? BY - 2 : 120;
    const endX = tg === "none" || tg === "zone" ? (lob ? 226 : 236) : tx;
    const x0 = run ? 20 : 48, b0 = volley ? [74, 92] : [80, BY];
    const fr = [
      { t: 0, f: [pose(x0, volley ? { hL: [10, -10], hR: [20, -8] } : {})], b: run ? [44, BY] : b0 },
      { t: .25, f: [pose(56, volley ? { hR: [22, -12] } : KB)], b: volley ? [76, 104] : b0 },
      { t: .38, f: [pose(60, KC)], b: volley ? [82, 128] : [80, BY] },
      { t: .5, f: [pose(62, KF)], b: [lerp(80, endX, .45), lob || o.high ? 40 : lerp(BY, ty, .45)] },
      { t: .68, f: [pose(62)], b: [endX, ty] },
      { t: .9, f: [pose(62)], b: [endX, tg === "none" || tg === "zone" ? BY : ty] },
      { t: .99, f: [pose(x0)], b: null }];
    if (run) fr.splice(1, 0, { t: .14, f: [pose(40, { kR: [10, 22], fR: [0, 46], kL: [-10, 22], fL: [-18, 42] })], b: [70, BY] });
    return { v: "side", dur: 2.4, frames: fr, props: [{ k: tg, x: tx }].concat(o.props || []),
      cap: volley ? [[0, "1 · Ball fallen lassen"], [.3, "2 · Knie über den Ball"], [.38, "3 · Aus der Luft treffen"], [.55, "4 · Ball fliegt ins Ziel"]]
        : [[0, run ? "1 · Anlauf" : "1 · Ausholen"], [.3, "2 · Standbein neben den Ball"], [.38, "3 · Treffen"], [.5, "4 · Durchschwingen"]] };
  };
  S.wallpass = o => {
    const stop = o.stop, alt = o.alt;
    const fr = [
      { t: 0, f: [pose(70, KC)], b: [96, BY] },
      { t: .4, f: [pose(70)], b: [206, BY] },
      { t: .75, f: [pose(70, stop ? { kR: [16, 18], fR: [24, 36] } : {})], b: [94, BY] },
      { t: .88, f: [pose(70, alt ? { kL: [14, 20], fL: [28, 40] } : KB)], b: [94, BY] },
      { t: 1, f: [pose(70, KC)], b: [96, BY] }];
    return { v: "side", dur: o.hard ? 1.6 : 2.2, cap: [[0, alt ? "1 · Pass mit rechts" : "1 · Pass gegen die Wand"], [.35, "2 · Ball kommt zurück"], [.7, stop ? "3 · Mit der Sohle stoppen" : alt ? "3 · Jetzt mit links" : "3 · Bereit für den nächsten Pass"]], frames: fr, props: [{ k: "wall", x: 214 }, { k: "dist", x1: 70, x2: 212, txt: o.dist || "2 Schritte" }].concat(o.cross ? [{ k: "cross", x: 213, y: 128 }] : []) };
  };
  S.wallthrow = o => ({ v: "side", dur: 1.8, cap: [[0, "1 · An die Wand werfen"], [.45, "2 · Hände bilden ein W"], [.85, "3 · Sauber fangen"]], frames: [
    { t: 0, f: [pose(90, { hL: [16, -26], hR: [22, -24] })], b: [116, 72] },
    { t: .45, f: [pose(90, { hL: [18, -20], hR: [24, -18] })], b: [206, 80] },
    { t: .9, f: [pose(90, { hL: [20, -30], hR: [26, -28] })], b: [118, 70] },
    { t: 1, f: [pose(90, { hL: [16, -26], hR: [22, -24] })], b: [116, 72] }],
    props: [{ k: "wall", x: 214 }, { k: "dist", x1: 90, x2: 212, txt: o.dist || "2 Schritte" }] });
  S.jump = o => {
    const k = o.kind || "squat";
    if (k === "frog" || k === "long") return { v: "side", dur: 2, frames: [
      { t: 0, f: [pose(50, Object.assign({}, SQ, { hL: [-18, 4], hR: [-12, 6] }), SQY)] },
      { t: .35, f: [pose(110, { kL: [8, 16], fL: [-14, 30], kR: [12, 16], fR: [-10, 30], hL: [20, -40], hR: [26, -36] }, -34)] },
      { t: .6, f: [pose(160, SQ, SQY)] },
      { t: .85, f: [pose(160)] }, { t: .99, f: [pose(50)] }],
      props: k === "long" ? [{ k: "tape", x1: 52, x2: 220 }, { k: "lineV", x: 52 }] : [] };
    if (k === "side") return { v: "side", front: true, dur: 1, frames: [
      { t: 0, f: [pose(96, o.one ? { kL: [-6, 18], fL: [-12, 36] } : {})] },
      { t: .25, f: [pose(120, o.one ? { kL: [-6, 14], fL: [-12, 30] } : { kL: [-3, 20], fL: [-6, 40], kR: [3, 20], fR: [6, 40] }, -12)] },
      { t: .5, f: [pose(144, o.one ? { kL: [-6, 18], fL: [-12, 36] } : {})] },
      { t: .75, f: [pose(120, o.one ? { kL: [-6, 14], fL: [-12, 30] } : { kL: [-3, 20], fL: [-6, 40], kR: [3, 20], fR: [6, 40] }, -12)] },
      { t: 1, f: [pose(96, o.one ? { kL: [-6, 18], fL: [-12, 36] } : {})] }], props: [{ k: "lineV", x: 120 }] };
    if (k === "step") return { v: "side", dur: 2, frames: [
      { t: 0, f: [pose(80, SQ, SQY)] }, { t: .3, f: [pose(110, { kL: [6, 16], fL: [-6, 32], kR: [10, 16], fR: [-2, 32] }, -36)] },
      { t: .5, f: [pose(130, SQ, SQY - 18)] }, { t: .7, f: [pose(130, {}, -18)] }, { t: .99, f: [pose(80)] }], props: [{ k: "step", x: 112, w: 50, h: 18 }] };
    const air = k === "star" ? { kL: [-12, 22], fL: [-24, 44], kR: [12, 22], fR: [24, 44], hL: [-26, -50], hR: [26, -50] }
      : k === "tuck" ? { kL: [10, -4], fL: [-2, 16], kR: [14, -4], fR: [2, 16], hL: [14, -14], hR: [18, -12] } : Object.assign({}, UP);
    return { v: "side", front: k === "star", dur: 1.5, cap: [[0, "1 · Tief in die Knie"], [.3, "2 · Hoch wie eine Rakete"], [.62, "3 · Weich landen"]], frames: [
      { t: 0, f: [pose(110, SQ, SQY)] }, { t: .35, f: [pose(110, air, -32)] }, { t: .65, f: [pose(110, SQ, SQY)] }, { t: 1, f: [pose(110, {})] }] };
  };
  S.jack = o => {
    const open = o.cross ? { kL: [-10, 25], fL: [-20, 50], kR: [10, 25], fR: [20, 50], hL: [12, -14], hR: [-12, -16] }
      : { kL: [-10, 25], fL: [-20, 50], kR: [10, 25], fR: [20, 50], hL: [-14, -62], hR: [14, -62] };
    const shut = o.clap ? { hL: [-6, -10], hR: [6, -10] } : {};
    return { v: "side", front: true, dur: 1, frames: [
      { t: 0, f: [pose(120, shut)] }, { t: .5, f: [pose(120, open, -6)] }, { t: 1, f: [pose(120, shut)] }] };
  };
  S.run = o => {
    const k = o.kind || "fast";
    const a = k === "knee" ? { kR: [16, -2], fR: [12, 22], hL: [12, -16], hR: [-12, -4] } : k === "kick" ? { kR: [2, 24], fR: [-20, 12], hL: [12, -16], hR: [-12, -4] } : { kR: [8, 16], fR: [0, 38], hL: [12, -16], hR: [-12, -4] };
    const b = k === "knee" ? { kL: [16, -2], fL: [12, 22], hL: [-12, -4], hR: [12, -16] } : k === "kick" ? { kL: [2, 24], fL: [-20, 12], hL: [-12, -4], hR: [12, -16] } : { kL: [8, 16], fL: [0, 38], hL: [-12, -4], hR: [12, -16] };
    if (k === "climb") {
      const base = { h: [44, -10], s: [32, -6], kL: [-14, 16], fL: [-36, 34], kR: [-14, 16], fR: [-36, 34], hL: [34, 30], hR: [34, 30] };
      return { v: "side", dur: .9, frames: [
        { t: 0, f: [pose(100, Object.assign({}, base, { kR: [14, 22], fR: [4, 34] }), 16)] },
        { t: .5, f: [pose(100, Object.assign({}, base, { kL: [14, 22], fL: [4, 34] }), 16)] },
        { t: 1, f: [pose(100, Object.assign({}, base, { kR: [14, 22], fR: [4, 34] }), 16)] }] };
    }
    if (k === "stairs") return { v: "side", dur: 3, frames: [
      { t: 0, f: [pose(50)] }, { t: .45, f: [pose(170, a, -30)] }, { t: .55, f: [pose(170, {}, -30)] }, { t: 1, f: [pose(50)] }], props: [{ k: "stairs" }] };
    if (k === "hill") return { v: "side", dur: 2.4, frames: [
      { t: 0, f: [pose(40, a, 0)] }, { t: .25, f: [pose(90, b, -14)] }, { t: .5, f: [pose(140, a, -28)] }, { t: .75, f: [pose(190, b, -42)] }, { t: .99, f: [pose(40, a, 0)] }], props: [{ k: "hill" }] };
    if (k === "hurdle") return { v: "side", dur: 2.4, frames: [
      { t: 0, f: [pose(30)] }, { t: .12, f: [pose(64, { kL: [6, 16], fL: [-6, 32], kR: [10, 16], fR: [-2, 32] }, -22)] },
      { t: .25, f: [pose(98)] }, { t: .37, f: [pose(132, { kL: [6, 16], fL: [-6, 32], kR: [10, 16], fR: [-2, 32] }, -22)] },
      { t: .5, f: [pose(166)] }, { t: .62, f: [pose(200, { kL: [6, 16], fL: [-6, 32], kR: [10, 16], fR: [-2, 32] }, -22)] }, { t: .75, f: [pose(222)] }, { t: .99, f: [pose(30)] }],
      props: [{ k: "kissen", x: 64 }, { k: "kissen", x: 132 }, { k: "kissen", x: 200 }] };
    return { v: "side", dur: k === "fast" ? .35 : .7, frames: [
      { t: 0, f: [pose(110, a, -4)] }, { t: .5, f: [pose(110, b, -4)] }, { t: 1, f: [pose(110, a, -4)] }] };
  };
  S.rope = o => ({ v: "side", front: true, rope: true, dur: o.cross ? 1.2 : .8, frames: [
    { t: 0, f: [pose(120, { hL: [-20, 0], hR: [20, 0] })] },
    { t: .5, f: [pose(120, { hL: [-20, 0], hR: [20, 0], kL: [-3, 22], fL: [-5, 44], kR: [3, 22], fR: [5, 44] }, -12)] },
    { t: 1, f: [pose(120, { hL: [-20, 0], hR: [20, 0] })] }] });
  S.balance = o => {
    const lift = { kR: [12, 16], fR: [4, 36] };
    const hands = o.hips ? { hL: [-10, 2], hR: [10, 2] } : { hL: [-26, -16], hR: [26, -16] };
    if (o.swing) return { v: "side", dur: 1.6, frames: [
      { t: 0, f: [pose(110, Object.assign({}, hands, { kR: [-8, 20], fR: [-24, 36] }))] },
      { t: .5, f: [pose(110, Object.assign({}, hands, { kR: [18, 16], fR: [34, 30] }))] },
      { t: 1, f: [pose(110, Object.assign({}, hands, { kR: [-8, 20], fR: [-24, 36] }))] }] };
    if (o.hip) return { v: "side", front: true, dur: 2, frames: [
      { t: 0, f: [pose(120, { kR: [14, 6], fR: [8, 30] })] }, { t: .5, f: [pose(120, { kR: [28, 6], fR: [24, 30] })] }, { t: 1, f: [pose(120, { kR: [14, 6], fR: [8, 30] })] }] };
    const sway = o.ball ? 0 : 2;
    const fr = [
      { t: 0, f: [pose(110, Object.assign({}, hands, lift))] },
      { t: .5, f: [pose(110 + sway, Object.assign({}, hands, lift, { h: [sway, -54] }))] },
      { t: 1, f: [pose(110, Object.assign({}, hands, lift))] }];
    if (o.ball) { fr[0].b = [92, 100]; fr[1].b = [128, 100]; fr[2].b = [92, 100]; fr.splice(1, 0, { t: .25, f: [pose(110, lift)], b: [110, 96] }); }
    if (o.catch) { fr[0].b = [230, 80]; fr[1].b = [124, 74]; fr[2].b = [230, 80]; fr[1].f = [pose(110, Object.assign({}, lift, { hL: [12, -26], hR: [16, -24] }))]; }
    return { v: "side", dur: o.ball ? 1.6 : 2.4, frames: fr, props: o.pillow ? [{ k: "kissen", x: 106 }] : [], eyes: o.eyes };
  };
  /* Kraft-Posen */
  S.hold = o => {
    const k = o.kind;
    const breathe = (p, y, r, x, props, dur) => ({ v: "side", dur: dur || 2.4, props: props || [], frames: [{ t: 0, f: [pose(x || 110, p, y, r)] }, { t: .5, f: [pose(x || 110, p, (y || 0) + 2, r)] }, { t: 1, f: [pose(x || 110, p, y, r)] }] });
    if (k === "wallsit") return breathe({ h: [0, -54], s: [0, -38], kL: [26, 0], fL: [26, 32], kR: [28, 0], fR: [28, 32], hL: [14, -6], hR: [18, -4] }, 18, 0, 76, [{ k: "wallL", x: 70 }]);
    if (k === "plank") return breathe({ h: [52, -10], s: [40, -6], kL: [-30, 2], fL: [-58, 6], kR: [-30, 2], fR: [-58, 6], hL: [44, 12], hR: [48, 12] }, 36, 0, 110);
    if (k === "side") return breathe({ h: [52, -24], s: [40, -18], kL: [-30, 6], fL: [-58, 12], kR: [-30, 6], fR: [-58, 12], hL: [40, 6], hR: [42, -50] }, 32, 0, 110);
    if (k === "superman") return { v: "side", dur: 2, frames: [
      { t: 0, f: [pose(110, { h: [46, -4], s: [34, -2], kL: [-30, 2], fL: [-58, 2], kR: [-30, 2], fR: [-58, 2], hL: [62, 0], hR: [64, 0] }, 46)] },
      { t: .5, f: [pose(110, { h: [46, -12], s: [34, -6], kL: [-30, -2], fL: [-58, -10], kR: [-30, -2], fR: [-58, -10], hL: [62, -14], hR: [64, -14] }, 46)] },
      { t: 1, f: [pose(110, { h: [46, -4], s: [34, -2], kL: [-30, 2], fL: [-58, 2], kR: [-30, 2], fR: [-58, 2], hL: [62, 0], hR: [64, 0] }, 46)] }] };
    if (k === "lunge") return { v: "side", dur: 2, frames: [
      { t: 0, f: [pose(110)] },
      { t: .5, f: [pose(116, { kR: [26, 16], fR: [28, 34], kL: [-12, 30], fL: [-34, 34], hL: [-12, -2], hR: [12, -2] }, 16)] },
      { t: 1, f: [pose(110)] }] };
    if (k === "calf") return { v: "side", dur: 1.6, props: [{ k: "step", x: 96, w: 40, h: 10 }], frames: [
      { t: 0, f: [pose(110, { fL: [-6, 40], fR: [6, 40], kL: [-3, 20], kR: [3, 20] }, -2)] },
      { t: .5, f: [pose(110, { fL: [-6, 40], fR: [6, 40], kL: [-3, 20], kR: [3, 20] }, -10)] },
      { t: 1, f: [pose(110, { fL: [-6, 40], fR: [6, 40], kL: [-3, 20], kR: [3, 20] }, -2)] }] };
    if (k === "chair") return { v: "side", dur: 2.4, props: [{ k: "stuhlS", x: 96 }], frames: [
      { t: 0, f: [pose(104, { kL: [26, 0], fL: [26, 32], kR: [28, -6], fR: [44, 6], hL: [20, -14], hR: [24, -12] }, 18)] },
      { t: .5, f: [pose(110, { kL: [4, 25], fL: [2, 50], kR: [14, 18], fR: [30, 24], hL: [-20, -14], hR: [20, -14] })] },
      { t: 1, f: [pose(104, { kL: [26, 0], fL: [26, 32], kR: [28, -6], fR: [44, 6], hL: [20, -14], hR: [24, -12] }, 18)] }] };
    if (k === "crab" || k === "bear") {
      const crab = k === "crab";
      const A = crab ? { h: [-12, -24], s: [-10, -16], kL: [16, -8], fL: [26, 20], kR: [22, -8], fR: [32, 20], hL: [-22, 20], hR: [-18, 20] }
        : { h: [40, -20], s: [30, -12], kL: [-6, 16], fL: [-14, 34], kR: [-2, 16], fR: [-8, 34], hL: [34, 34], hR: [40, 34] };
      const B = Object.assign({}, A, crab ? { fL: [32, 20], hR: [-24, 20] } : { fR: [-2, 34], hL: [28, 34] });
      return { v: "side", dur: 1.6, frames: [{ t: 0, f: [pose(60, A, 16)] }, { t: .5, f: [pose(120, B, 16)] }, { t: .99, f: [pose(180, A, 16)] }] };
    }
    return breathe({}, 0);
  };
  S.roll = S.roll;
  S.somersault = o => ({ v: "side", dur: 2.4, props: [{ k: "mat" }], frames: [
    { t: 0, f: [pose(60, SQ, SQY)] }, { t: .25, f: [pose(90, Object.assign({}, SQ, { hL: [20, 18], hR: [24, 18] }), SQY, 90)] },
    { t: .5, f: [pose(120, SQ, SQY, 220)] }, { t: .7, f: [pose(150, SQ, SQY, 360)] }, { t: .85, f: [pose(150, {}, 0, 360)] }, { t: .99, f: [pose(60, SQ, SQY, 0)] }] });
  S.getup = o => ({ v: "side", dur: 2.6, cap: [[0, "1 · Auf dem Bauch warten"], [.3, o.whistle ? "2 · Pfiff! Aufspringen" : "2 · Aufspringen"], [.55, "3 · Sprint!"]], props: o.whistle ? [{ k: "whistle" }] : [], frames: [
    { t: 0, f: [pose(80, {}, 42, 90)] }, { t: .3, f: [pose(80, {}, 42, 90)] },
    { t: .45, f: [pose(86, SQ, SQY, 0)] }, { t: .6, f: [pose(130, { kR: [16, 10], fR: [4, 34], hL: [12, -16], hR: [-12, -4] })] },
    { t: .75, f: [pose(180, { kL: [16, 10], fL: [4, 34], hL: [-12, -4], hR: [12, -16] })] },
    { t: .99, f: [pose(80, {}, 42, 90)] }], flash: o.whistle ? [.3, .42] : null });
  /* Torwart / Fangen */
  S.catch = o => {
    const k = o.kind || "chest";
    const W2 = { hL: [16, -30], hR: [20, -28] };
    if (k === "stance") return { v: "side", front: true, dur: 1.2, frames: [
      { t: 0, f: [pose(120, { kL: [-12, 22], fL: [-16, 48], kR: [12, 22], fR: [16, 48], hL: [-16, -10], hR: [16, -10] }, 4)] },
      { t: .4, f: [pose(120, { kL: [-10, 22], fL: [-14, 44], kR: [10, 22], fR: [14, 44], hL: [-16, -14], hR: [16, -14] }, -6)] },
      { t: .7, f: [pose(120, { kL: [-12, 22], fL: [-16, 48], kR: [12, 22], fR: [16, 48], hL: [-16, -10], hR: [16, -10] }, 4)] }, { t: 1, f: [pose(120, { kL: [-12, 22], fL: [-16, 48], kR: [12, 22], fR: [16, 48], hL: [-16, -10], hR: [16, -10] }, 4)] }] };
    if (k === "around") return { v: "side", front: true, dur: 2, frames: [
      { t: 0, f: [pose(120, { hL: [-10, -50], hR: [10, -50] })], b: [120, 44] },
      { t: .33, f: [pose(120, { hL: [-14, -4], hR: [14, -4] })], b: [120, 96] },
      { t: .66, f: [pose(120, Object.assign({}, SQ, { hL: [-6, 10], hR: [6, 10] }), 10)], b: [120, 122] },
      { t: 1, f: [pose(120, { hL: [-10, -50], hR: [10, -50] })], b: [120, 44] }] };
    if (k === "lying") return { v: "side", dur: 1.6, frames: [
      { t: 0, f: [pose(120, { hL: [2, -60], hR: [6, -60] }, 42, -90)], b: [118, 70] },
      { t: .5, f: [pose(120, { hL: [2, -50], hR: [6, -50] }, 42, -90)], b: [118, 20] },
      { t: 1, f: [pose(120, { hL: [2, -60], hR: [6, -60] }, 42, -90)], b: [118, 70] }] };
    if (k === "ground") return { v: "side", dur: 2, props: o.wall ? [{ k: "wall", x: 214 }] : [], frames: [
      { t: 0, f: [pose(100)], b: [206, BY] },
      { t: .45, f: [pose(100, Object.assign({}, SQ, { hL: [26, 30], hR: [30, 30] }), SQY)], b: [128, BY] },
      { t: .7, f: [pose(100, { hL: [6, -14], hR: [10, -12] })], b: [110, 86] },
      { t: 1, f: [pose(100)], b: [206, BY] }] };
    if (k === "drop") return { v: "side", dur: 1.4, frames: [
      { t: 0, f: [pose(80), pose(150, { hL: [-26, -26], hR: [10, -8] }, 0, 0, -1)], b: [124, 74] },
      { t: .3, f: [pose(80), pose(150, { hL: [-26, -26], hR: [10, -8] }, 0, 0, -1)], b: [124, 74] },
      { t: .6, f: [pose(84, Object.assign({}, SQ, { hL: [34, 14], hR: [38, 16] }), 10), pose(150, { hL: [-26, -20], hR: [10, -8] }, 0, 0, -1)], b: [124, 120] },
      { t: 1, f: [pose(80), pose(150, { hL: [-26, -26], hR: [10, -8] }, 0, 0, -1)], b: [124, 74] }] };
    if (k === "clap") return { v: "side", front: true, dur: 1.6, frames: [
      { t: 0, f: [pose(120, { hL: [-6, -12], hR: [6, -12] })], b: [120, 84] },
      { t: .3, f: [pose(120, { hL: [-1, -16], hR: [1, -16] })], b: [128, 14] },
      { t: .4, f: [pose(120, { hL: [-18, -12], hR: [18, -12] })], b: [128, 8] },
      { t: .5, f: [pose(120, { hL: [-1, -16], hR: [1, -16] })], b: [128, 14] },
      { t: .8, f: [pose(120, { hL: [-6, -18], hR: [6, -18] })], b: [120, 78] },
      { t: 1, f: [pose(120, { hL: [-6, -12], hR: [6, -12] })], b: [120, 84] }] };
    if (k === "high") return { v: "side", dur: 1.8, frames: [
      { t: 0, f: [pose(110)], b: [112, 74] },
      { t: .35, f: [pose(110, SQ, SQY)], b: [116, 10] },
      { t: .55, f: [pose(110, Object.assign({}, UP, { kR: [16, 6], fR: [10, 28] }), -26)], b: [114, 8] },
      { t: .8, f: [pose(110, { hL: [10, -24], hR: [14, -22] })], b: [114, 72] },
      { t: 1, f: [pose(110)], b: [112, 74] }] };
    if (k === "fist") return { v: "side", dur: 1.6, ball: "balloon", frames: [
      { t: 0, f: [pose(110, { hL: [6, -68], hR: [10, -68] }, -4)], b: [114, 22] },
      { t: .5, f: [pose(110, { hL: [8, -30], hR: [12, -30] })], b: [114, 12] },
      { t: 1, f: [pose(110, { hL: [6, -68], hR: [10, -68] }, -4)], b: [114, 22] }] };
    if (k === "kneel") return { v: "side", front: true, dur: 2, props: [{ k: "kissen", x: 120 }], frames: [
      { t: 0, f: [pose(120, { kL: [-8, 32], fL: [-10, 34], kR: [8, 32], fR: [10, 34], hL: [-14, -10], hR: [14, -10] }, 18)], b: [236, 60] },
      { t: .4, f: [pose(120, { kL: [-8, 32], fL: [-10, 34], kR: [8, 32], fR: [10, 34], hL: [24, -40], hR: [30, -30], h: [8, -54], s: [4, -38] }, 18)], b: [156, 82] },
      { t: .6, f: [pose(120, { kL: [-8, 32], fL: [-10, 34], kR: [8, 32], fR: [10, 34], hL: [-24, -40], hR: [-30, -30], h: [-8, -54], s: [-4, -38] }, 18)], b: [84, 82] },
      { t: 1, f: [pose(120, { kL: [-8, 32], fL: [-10, 34], kR: [8, 32], fR: [10, 34], hL: [-14, -10], hR: [14, -10] }, 18)], b: [236, 60] }] };
    if (k === "fall") return { v: "side", front: true, dur: 2.4, props: [{ k: "kissen", x: 150, w: 70 }], frames: [
      { t: 0, f: [pose(110, { kL: [-8, 32], fL: [-10, 34], kR: [8, 32], fR: [10, 34], hL: [10, -14], hR: [16, -14] }, 18)], b: [120, 98] },
      { t: .5, f: [pose(130, { kL: [-8, 32], fL: [-10, 34], kR: [8, 32], fR: [10, 34], hL: [10, -14], hR: [16, -14] }, 26, 80)], b: [126, 118] },
      { t: .75, f: [pose(130, { kL: [-8, 32], fL: [-10, 34], kR: [8, 32], fR: [10, 34], hL: [10, -14], hR: [16, -14] }, 26, 80)], b: [126, 118] },
      { t: 1, f: [pose(110, { kL: [-8, 32], fL: [-10, 34], kR: [8, 32], fR: [10, 34], hL: [10, -14], hR: [16, -14] }, 18)], b: [120, 98] }] };
    if (k === "dive") return { v: "side", front: true, dur: 2.2, frames: [
      { t: 0, f: [pose(90, { kL: [-12, 22], fL: [-16, 48], kR: [12, 22], fR: [16, 48], hL: [-16, -10], hR: [16, -10] })], b: [236, 120] },
      { t: .35, f: [pose(130, Object.assign({}, UP), -10, 70)], b: [176, 116] },
      { t: .55, f: [pose(150, { hL: [6, -66], hR: [10, -66] }, 34, 85)], b: [196, 126] },
      { t: .8, f: [pose(150, { hL: [6, -66], hR: [10, -66] }, 34, 85)], b: [196, 126] },
      { t: 1, f: [pose(90, { kL: [-12, 22], fL: [-16, 48], kR: [12, 22], fR: [16, 48], hL: [-16, -10], hR: [16, -10] })], b: [236, 120] }] };
    if (k === "punt") return S.shoot({ volley: true, lob: true, target: "zone" });
    if (k === "bowl") return { v: "side", dur: 2, props: [{ k: "gate", x: 200 }], frames: [
      { t: 0, f: [pose(70, { hR: [-14, -2] })], b: [56, 98] },
      { t: .3, f: [pose(76, Object.assign({}, SQ, { hR: [26, 30], hL: [-10, 0] }), 10)], b: [104, BY] },
      { t: .75, f: [pose(76, SQ, 10)], b: [206, BY] }, { t: 1, f: [pose(70, { hR: [-14, -2] })], b: null }] };
    if (k === "save") return { v: "side", dur: 2, props: [{ k: "torL", x: 196 }], frames: [
      { t: 0, f: [pose(40, KB), pose(196, { kL: [-12, 22], fL: [-16, 48], kR: [12, 22], fR: [16, 48], hL: [-16, -10], hR: [16, -10] }, 0, 0, -1)], b: [66, BY] },
      { t: .2, f: [pose(42, KC), pose(196, { kL: [-12, 22], fL: [-16, 48], kR: [12, 22], fR: [16, 48], hL: [-16, -10], hR: [16, -10] }, 0, 0, -1)], b: [70, BY] },
      { t: .55, f: [pose(44), pose(196, { hL: [-18, -26], hR: [-22, -24] }, 0, 0, -1)], b: [176, 88] },
      { t: .85, f: [pose(44), pose(196, { hL: [-12, -20], hR: [-16, -18] }, 0, 0, -1)], b: [180, 92] },
      { t: 1, f: [pose(40, KB), pose(196, { kL: [-12, 22], fL: [-16, 48], kR: [12, 22], fR: [16, 48], hL: [-16, -10], hR: [16, -10] }, 0, 0, -1)], b: [66, BY] }] };
    /* Ball kommt von rechts zur Brust */
    return { v: "side", dur: 1.6, props: o.wall ? [{ k: "wall", x: 214 }] : [], frames: [
      { t: 0, f: [pose(100, { hL: [-12, -4], hR: [12, -4] })], b: [226, 70] },
      { t: .5, f: [pose(100, W2)], b: [124, 72] },
      { t: .8, f: [pose(100, { hL: [6, -14], hR: [10, -12] })], b: [114, 84] },
      { t: 1, f: [pose(100, { hL: [-12, -4], hR: [12, -4] })], b: [226, 70] }] };
  };
  S.head = o => {
    const k = o.kind || "keep", ball = o.soft ? "ball" : "balloon";
    if (k === "self") return { v: "side", dur: 1.6, ball, frames: [
      { t: 0, f: [pose(100, { hL: [14, -20], hR: [18, -18] })], b: [118, 76] },
      { t: .35, f: [pose(100, { hL: [14, -40], hR: [18, -38] })], b: [112, 30] },
      { t: .5, f: [pose(100, { h: [6, -54] })], b: [116, 36] },
      { t: .8, f: [pose(100, { hL: [14, -24], hR: [18, -22] })], b: [118, 70] }, { t: 1, f: [pose(100, { hL: [14, -20], hR: [18, -18] })], b: [118, 76] }] };
    if (k === "chest") return { v: "side", dur: 2.2, frames: [
      { t: 0, f: [pose(100, { hL: [10, -24], hR: [14, -22] })], b: [114, 60] },
      { t: .25, f: [pose(100, { hL: [-20, -20], hR: [22, -20] })], b: [114, 20] },
      { t: .45, f: [pose(98, { h: [-6, -54], s: [-3, -38], hL: [-24, -24], hR: [24, -24] })], b: [106, 66] },
      { t: .7, f: [pose(100, { kR: [16, 16], fR: [24, 34] })], b: [124, BY] }, { t: 1, f: [pose(100, { hL: [10, -24], hR: [14, -22] })], b: [114, 60] }] };
    if (k === "partner" || k === "net") return { v: "side", dur: 2, ball, props: k === "net" ? [{ k: "net", x: 120 }] : [], frames: [
      { t: 0, f: [pose(60, { h: [4, -54] }), pose(180, {}, 0, 0, -1)], b: [66, 34] },
      { t: .5, f: [pose(60), pose(180, { h: [4, -54] }, 0, 0, -1)], b: [174, 34] },
      { t: 1, f: [pose(60, { h: [4, -54] }), pose(180, {}, 0, 0, -1)], b: [66, 34] }].map((f, i) => (f.mid = 1, f)) };
    if (k === "kneel") return { v: "side", dur: 1.8, ball, frames: [
      { t: 0, f: [pose(70, { kL: [8, 32], fL: [-14, 34], kR: [12, 32], fR: [-10, 34], h: [-4, -54] }, 18), pose(180, { hL: [-20, -20], hR: [-24, -18] }, 0, 0, -1)], b: [156, 76] },
      { t: .45, f: [pose(70, { kL: [8, 32], fL: [-14, 34], kR: [12, 32], fR: [-10, 34], h: [6, -52] }, 18), pose(180, {}, 0, 0, -1)], b: [80, 50] },
      { t: .9, f: [pose(70, { kL: [8, 32], fL: [-14, 34], kR: [12, 32], fR: [-10, 34] }, 18), pose(180, { hL: [-20, -20], hR: [-24, -18] }, 0, 0, -1)], b: [156, 76] },
      { t: 1, f: [pose(70, { kL: [8, 32], fL: [-14, 34], kR: [12, 32], fR: [-10, 34], h: [-4, -54] }, 18), pose(180, { hL: [-20, -20], hR: [-24, -18] }, 0, 0, -1)], b: [156, 76] }] };
    if (k === "target" || k === "goal" || k === "dive") {
      const tg = k === "goal" || k === "dive" ? "tor" : "korbU";
      return { v: "side", dur: 2.2, ball, props: [{ k: tg, x: 200 }], frames: [
        { t: 0, f: [pose(80, { hL: [10, -30], hR: [14, -28] })], b: [96, 66] },
        { t: .3, f: [pose(80, k === "dive" ? {} : UP)], b: [90, 20] },
        { t: .45, f: [pose(k === "dive" ? 96 : 80, { h: [8, -52] }, k === "dive" ? 10 : 0, k === "dive" ? 60 : 0)], b: [100, 40] },
        { t: .75, f: [pose(k === "dive" ? 110 : 80, {}, k === "dive" ? 40 : 0, k === "dive" ? 85 : 0)], b: [200, tg === "tor" ? 118 : 128] },
        { t: 1, f: [pose(80, { hL: [10, -30], hR: [14, -28] })], b: null }] };
    }
    if (k === "wall") return { v: "side", dur: 1.1, ball, props: [{ k: "wall", x: 150 }], frames: [
      { t: 0, f: [pose(110, { h: [6, -54] })], b: [124, 40] },
      { t: .5, f: [pose(110, { h: [-2, -54] })], b: [140, 30] },
      { t: 1, f: [pose(110, { h: [6, -54] })], b: [124, 40] }] };
    if (k === "jump") return { v: "side", dur: 1.8, ball, frames: [
      { t: 0, f: [pose(110, SQ, SQY)], b: [116, 10] },
      { t: .4, f: [pose(110, { h: [4, -54], kR: [14, 8], fR: [6, 30], hL: [-20, -20], hR: [20, -20] }, -26)], b: [118, 30] },
      { t: .7, f: [pose(110)], b: [122, -16] }, { t: 1, f: [pose(110, SQ, SQY)], b: [116, 10] }] };
    return S.juggle({ part: "kopf", balloon: !o.soft });
  };
  S.bounce = o => ({ v: "side", dur: .9, frames: [
    { t: 0, f: [pose(100, { hR: [20, -4] })], b: [122, 104] },
    { t: .5, f: [pose(104, { hR: [20, 2] })], b: [124, BY] },
    { t: 1, f: [pose(100, { hR: [20, -4] })], b: [122, 104] }] });
  S.eight = o => {
    const F = { kL: [-12, 25], fL: [-20, 50], kR: [12, 25], fR: [20, 50] };
    return { v: "side", front: true, dur: 2, frames: [
      { t: 0, f: [pose(120, Object.assign({}, F, { hL: [-26, 26], hR: [-6, 24] }), 6)], b: [98, 128] },
      { t: .25, f: [pose(120, Object.assign({}, F, { hL: [-4, 28], hR: [4, 28] }), 6)], b: [120, 132] },
      { t: .5, f: [pose(120, Object.assign({}, F, { hL: [6, 24], hR: [26, 26] }), 6)], b: [142, 128] },
      { t: .75, f: [pose(120, Object.assign({}, F, { hL: [-4, 28], hR: [4, 28] }), 6)], b: [120, 132] },
      { t: 1, f: [pose(120, Object.assign({}, F, { hL: [-26, 26], hR: [-6, 24] }), 6)], b: [98, 128] }] };
  };
  S.seq = o => {
    const parts = o.parts.map(p => S[p[0]](p[1] || {})), n = parts.length, frames = [];
    parts.forEach((sp, i) => sp.frames.forEach(f => frames.push(Object.assign({}, f, { t: (i + f.t * .999) / n }))));
    return { v: "side", front: false, dur: parts.reduce((a, p) => a + Math.max(1.4, p.dur), 0), frames, labels: o.labels };
  };

  /* ---------- Vorlagen Ansicht von oben ---------- */
  function cr(p0, p1, p2, p3, t) { const t2 = t * t, t3 = t2 * t; return [0, 1].map(i => .5 * ((2 * p1[i]) + (-p0[i] + p2[i]) * t + (2 * p0[i] - 5 * p1[i] + 4 * p2[i] - p3[i]) * t2 + (-p0[i] + 3 * p1[i] - 3 * p2[i] + p3[i]) * t3)); }
  function smooth(pts, loop) {
    const out = [], n = pts.length;
    for (let i = 0; i < (loop ? n : n - 1); i++) {
      const g = k => loop ? pts[(k + n) % n] : pts[Math.max(0, Math.min(n - 1, k))];
      for (let s = 0; s < 12; s++) out.push(cr(g(i - 1), g(i), g(i + 1), g(i + 2), s / 12));
    }
    if (!loop) out.push(pts[n - 1]); return out;
  }
  function framesAlong(pts, o) {
    o = o || {}; const seg = [0]; for (let i = 1; i < pts.length; i++) seg.push(seg[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    const L = seg[seg.length - 1] || 1, fr = [], N = 60, at = d => { let i = 1; while (i < seg.length - 1 && seg[i] < d) i++; const k = (d - seg[i - 1]) / ((seg[i] - seg[i - 1]) || 1); return [lerp(pts[i - 1][0], pts[i][0], k), lerp(pts[i - 1][1], pts[i][1], k)]; };
    for (let i = 0; i <= N; i++) {
      let u = i / N, d; if (o.pp) d = (u < .5 ? u * 2 : 2 - u * 2) * L; else d = u * L;
      const back = o.pp && u >= .5, p = at(d), q = at(Math.max(0, Math.min(L, d + (back ? -7 : 7))));
      fr.push({ t: u, P: [p], b: o.ball ? q : null, lin: 1 });
    }
    return fr;
  }
  const T = {};
  T.slalom = o => {
    const n = o.n || 5, gap = o.gap || 28, x0 = 40, props = [], pts = [[20, 85]];
    for (let i = 0; i < n; i++) { const x = x0 + i * gap; props.push({ k: o.cone ? "cone" : "cup", x, y: 85 }); pts.push([x + gap / 2, i % 2 ? 66 : 104]); }
    pts.push([x0 + (n - 1) * gap + 22, 85]);
    if (o.zig) { props.forEach((p, i) => p.y = i % 2 ? 60 : 110); }
    const path = smooth(pts);
    const lab = o.label ? [{ k: "dim", x1: x0, y1: 128, x2: x0 + gap, y2: 128, txt: o.label }, { k: "dim", x1: 20, y1: 40, x2: x0, y2: 40, txt: o.label }] : [];
    return { v: "top", dur: o.dur || 6, props: [{ k: "start", x: 20 }].concat(props, lab), frames: framesAlong(path, { pp: true, ball: o.ball !== false }), trail: path };
  };
  T.straight = o => {
    const x1 = 30, x2 = 210, pts = o.turn ? [[x1, 85], [x2 - 8, 85], [x2 + 8, 76], [x2 + 8, 94], [x2 - 8, 85], [x1, 85]] : [[x1, 85], [x2 + 8, 85]];
    const props = [{ k: "start", x: x1 }, { k: o.turn ? "cone" : "goalLine", x: x2, y: 85 }];
    if (o.mid) props.push({ k: "cone", x: 120, y: 85 });
    if (o.label) props.push({ k: "dim", x1: x1, y1: 120, x2: x2, y2: 120, txt: o.label });
    const path = o.turn ? smooth(pts) : pts;
    return { v: "top", dur: o.dur || 3, props, frames: framesAlong(path, { pp: false, ball: !!o.ball }), trail: path };
  };
  T.shuttle = o => {
    const xs = o.xs || [30, 120, 30, 210, 30], props = [{ k: "start", x: xs[0] }];
    [...new Set(xs.slice(1))].forEach(x => props.push(o.lines ? { k: "goalLine", x, y: 85 } : { k: "cone", x, y: 85 }));
    if (o.label) props.push({ k: "dim", x1: xs[0], y1: 120, x2: xs[1], y2: 120, txt: o.label });
    const pts = xs.map((x, i) => [x, 85 + (i % 2 ? -4 : 4)]);
    return { v: "top", dur: o.dur || 5, props, frames: framesAlong(pts, { ball: !!o.ball }), trail: pts };
  };
  T.eight = o => {
    const pts = []; for (let i = 0; i <= 64; i++) { const a = i / 64 * Math.PI * 2; pts.push([120 + 60 * Math.sin(a), 85 + 30 * Math.sin(a) * Math.cos(a)]); }
    return { v: "top", dur: 5, props: [{ k: "cup", x: 90, y: 85 }, { k: "cup", x: 150, y: 85 }], frames: framesAlong(pts, { ball: true }), trail: pts };
  };
  T.circle = o => {
    const r = o.r || 26, cx = 120, cy = 85, pts = []; for (let i = 0; i <= 48; i++) { const a = i / 48 * Math.PI * 2; pts.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); }
    const sp = { v: "top", dur: o.dur || 3, props: o.center === "ball" ? [] : [{ k: o.center || "cup", x: cx, y: cy }], frames: framesAlong(pts, { ball: o.center !== "ball" }), trail: pts };
    if (o.center === "ball") sp.frames.forEach(f => { f.b = [cx, cy]; });
    if (o.ballOrbit) sp.frames.forEach(f => { f.b = f.P[0]; f.P = [[cx, cy]]; });
    return sp;
  };
  T.square = o => {
    const c = [120, 85], cs = [[80, 50], [160, 50], [160, 120], [80, 120]], pts = [c];
    cs.forEach(p => { pts.push([lerp(c[0], p[0], .85), lerp(c[1], p[1], .85)]); pts.push(c); });
    return { v: "top", dur: 6, props: cs.map(p => ({ k: "cup", x: p[0], y: p[1] })), frames: framesAlong(pts, { ball: true }), trail: pts };
  };
  T.visit = o => {
    const cs = o.cups || [[60, 50], [110, 120], [160, 45], [200, 110], [140, 85], [80, 110], [190, 60], [40, 120]];
    const pts = [[20, 85]].concat(cs.map(p => [p[0] - 8, p[1]])).concat([[20, 85]]);
    return { v: "top", dur: o.dur || 8, props: [{ k: "start", x: 20 }].concat(cs.map(p => ({ k: o.cone ? "cone" : "cup", x: p[0], y: p[1] }))), frames: framesAlong(smooth(pts), { ball: o.ball !== false }), trail: smooth(pts) };
  };
  T.tunnel = o => {
    const pts = [[60, 85], [120, 85], [170, 85], [190, 60], [120, 50], [60, 60], [60, 85]];
    const fr = framesAlong(smooth(pts), { ball: false });
    fr.forEach(f => { const u = f.t; f.b = u < .3 ? [lerp(66, 180, u / .3), 85] : u < .6 ? [180, 85] : [lerp(180, 66, (u - .6) / .4), 85]; f.P = [u < .1 ? [60, 85] : f.P[0]]; });
    return { v: "top", dur: 4, props: [{ k: "chair", x: 120, y: 85 }], frames: fr, trail: smooth(pts) };
  };
  T.wander = o => {
    const pts = o.pts || [[40, 60], [100, 40], [170, 60], [200, 110], [140, 130], [70, 120]];
    const sm = smooth(pts, true); sm.push(sm[0]);
    const sp = { v: "top", dur: o.dur || 7, props: o.props || [], frames: framesAlong(sm, { ball: o.ball !== false }), trail: sm, whistle: o.whistle };
    return sp;
  };
  T.ladder = o => {
    const props = [{ k: "ladder", x: 50, y: 85, n: 6 }], fr = [];
    const steps = o.inout ? [[44, 85], [62, 80], [62, 90], [80, 70], [80, 100], [98, 80], [98, 90], [116, 70], [116, 100], [134, 80], [134, 90], [152, 70], [152, 100], [170, 80], [170, 90], [190, 85]]
      : [[40, 85], [58, 80], [58, 90], [80, 80], [80, 90], [102, 80], [102, 90], [124, 80], [124, 90], [146, 80], [146, 90], [168, 80], [168, 90], [190, 85]];
    if (o.line) { props[0] = { k: "tape", x1: 30, x2: 210, y: 85 }; }
    const pts = o.line ? [[30, 85], [210, 85]] : [[30, 85], [200, 85]];
    const sp = { v: "top", dur: o.line ? 6 : 4, props, frames: framesAlong(pts, { pp: !!o.line }), trail: null, feet: o.line ? null : steps };
    return sp;
  };
  T.pillows = o => ({ v: "top", dur: 4, props: [50, 90, 130, 170].map(x => ({ k: "pillow", x, y: 85 })).concat([{ k: "start", x: 20 }]), frames: framesAlong([[20, 85], [205, 85]], { pp: true }), trail: [[20, 85], [205, 85]] });
  T.bank = o => {
    const tgt = o.target || "cup";
    return { v: "top", dur: 2.4, props: [{ k: "wallH", y: 22 }, { k: tgt, x: 190, y: 120 }], frames: [
      { t: 0, P: [[40, 130]], b: [50, 124] }, { t: .45, P: [[40, 130]], b: [120, 26] }, { t: .85, P: [[40, 130]], b: [186, 116] }, { t: 1, P: [[40, 130]], b: null }], trail: [[50, 124], [120, 26], [186, 116]] };
  };
  T.partner = o => {
    const k = o.kind || "pass";
    if (k === "pass") return { v: "top", dur: 1.6, props: o.props || [], frames: [
      { t: 0, P: [[50, 85], [190, 85]], b: [58, 85] }, { t: .5, P: [[50, 85], [190, 85]], b: [182, 85] }, { t: 1, P: [[50, 85], [190, 85]], b: [58, 85] }] };
    if (k === "run") return { v: "top", dur: 4, props: [], frames: [
      { t: 0, P: [[30, 60], [30, 120]], b: [36, 64] }, { t: .25, P: [[80, 60], [80, 120]], b: [100, 118] },
      { t: .5, P: [[130, 60], [130, 120]], b: [150, 62] }, { t: .75, P: [[180, 60], [180, 120]], b: [200, 118] }, { t: .99, P: [[210, 60], [210, 120]], b: [214, 64] }], trail: [[30, 60], [210, 60]] };
    if (k === "shortlong") return { v: "top", dur: 3, props: [], frames: [
      { t: 0, P: [[40, 85], [100, 85]], b: [46, 85] }, { t: .25, P: [[40, 85], [100, 85]], b: [94, 85] }, { t: .45, P: [[40, 85], [200, 85]], b: [48, 85] }, { t: .75, P: [[40, 85], [200, 85]], b: [194, 85] }, { t: 1, P: [[40, 85], [100, 85]], b: [46, 85] }] };
    if (k === "passrun") return { v: "top", dur: 3, props: [{ k: "cone", x: 30, y: 50 }], frames: [
      { t: 0, P: [[50, 85], [190, 85]], b: [58, 85] }, { t: .3, P: [[44, 64], [190, 85]], b: [182, 85] }, { t: .55, P: [[24, 44], [190, 85]], b: [182, 85] },
      { t: .8, P: [[44, 80], [190, 85]], b: [62, 84] }, { t: 1, P: [[50, 85], [190, 85]], b: [58, 85] }], trail: [[50, 85], [44, 64], [24, 44], [44, 80]] };
    if (k === "gates") return { v: "top", dur: 3, props: [{ k: "cup", x: 186, y: 50 }, { k: "cup", x: 186, y: 70 }, { k: "cup", x: 186, y: 100 }, { k: "cup", x: 186, y: 120 }, { k: "label", x: 214, y: 64, txt: "1" }, { k: "label", x: 214, y: 114, txt: "2" }], frames: [
      { t: 0, P: [[50, 85], [222, 85]], b: [58, 85] }, { t: .4, P: [[50, 85], [222, 85]], b: [196, 60] }, { t: .5, P: [[50, 85], [222, 85]], b: null }, { t: .55, P: [[50, 85], [222, 85]], b: [58, 85] }, { t: .95, P: [[50, 85], [222, 85]], b: [196, 110] }, { t: 1, P: [[50, 85], [222, 85]], b: null }] };
    if (k === "mirror") return { v: "top", dur: 3, props: [{ k: "dash", y: 85 }], ball2: o.ball, frames: [
      { t: 0, P: [[80, 60], [80, 110]], b: o.ball ? [88, 60] : null }, { t: .25, P: [[150, 50], [150, 120]], b: o.ball ? [158, 50] : null }, { t: .5, P: [[180, 65], [180, 105]], b: o.ball ? [188, 65] : null }, { t: .75, P: [[110, 55], [110, 115]], b: o.ball ? [102, 55] : null }, { t: 1, P: [[80, 60], [80, 110]], b: o.ball ? [88, 60] : null }] };
    if (k === "chase") return { v: "top", dur: 4, props: [], frames: [0, .25, .5, .75, 1].map(t => { const a = t * Math.PI * 2; return { t, P: [[120 + 70 * Math.cos(a), 85 + 45 * Math.sin(a)], [120 + 70 * Math.cos(a - .9), 85 + 45 * Math.sin(a - .9)]], b: o.ball ? [120 + 78 * Math.cos(a + .15), 85 + 50 * Math.sin(a + .15)] : null }; }) };
    if (k === "oneone") return { v: "top", dur: 4, props: [{ k: "goalV", x: 20, y: 85 }, { k: "goalV", x: 220, y: 85, flip: 1 }], frames: [
      { t: 0, P: [[60, 85], [150, 85]], b: [68, 85] }, { t: .3, P: [[120, 60], [150, 80]], b: [128, 60] }, { t: .55, P: [[170, 70], [140, 90]], b: [178, 72] }, { t: .75, P: [[180, 72], [150, 90]], b: [218, 85] }, { t: 1, P: [[60, 85], [150, 85]], b: [68, 85] }] };
    if (k === "rushout") return { v: "top", dur: 3, props: [{ k: "goalV", x: 20, y: 85 }], frames: [
      { t: 0, P: [[30, 85], [200, 80]], b: [192, 82] }, { t: .5, P: [[80, 85], [130, 84]], b: [122, 84] }, { t: .7, P: [[110, 85], [126, 84]], b: [112, 85] }, { t: .9, P: [[110, 85], [140, 84]], b: [112, 85] }, { t: 1, P: [[30, 85], [200, 80]], b: [192, 82] }] };
    if (k === "sidestep") return { v: "top", dur: 2, props: [{ k: "cup", x: 80, y: 85 }, { k: "cup", x: 160, y: 85 }], frames: [
      { t: 0, P: [[90, 95]] }, { t: .5, P: [[150, 95]] }, { t: 1, P: [[90, 95]] }] };
    return T.partner({ kind: "pass" });
  };
  T.nutmeg = o => ({ v: "top", dur: 4, props: [{ k: "legs", x: 140, y: 85 }], cap: [[0, "1 · Ball durch die Beine"], [.3, "2 · Selbst außen herum"], [.7, "3 · Ball holen"]], frames: [
    { t: 0, P: [[50, 85]], b: [60, 85] }, { t: .3, P: [[96, 85]], b: [196, 85] }, { t: .5, P: [[140, 58]], b: [196, 85] }, { t: .75, P: [[186, 85]], b: [196, 85] }, { t: .9, P: [[200, 85]], b: [210, 85] }, { t: 1, P: [[50, 85]], b: [60, 85] }],
    trail: smooth([[96, 85], [140, 58], [186, 85]]) });
  T.dribbleShoot = o => {
    const pts = smooth([[20, 85], [60, 70], [100, 100], [140, 70], [170, 85]]);
    const fr = framesAlong(pts, { ball: true }).map(f => (f.t *= .7, f));
    fr.push({ t: .85, P: [[170, 85]], b: [222, 85] }, { t: 1, P: [[170, 85]], b: null });
    return { v: "top", dur: 5, props: [{ k: "cone", x: 60, y: 85 }, { k: "cone", x: 100, y: 85 }, { k: "cone", x: 140, y: 85 }, { k: "goalV", x: 226, y: 85, flip: 1 }], frames: fr, trail: pts };
  };
  T.turnsprint = o => ({ v: "top", dur: 2.6, props: [], whistle: 1, frames: [
    { t: 0, P: [[60, 85]], d: [-1, 0] }, { t: .35, P: [[60, 85]], d: [-1, 0] }, { t: .45, P: [[64, 85]], d: [1, 0] }, { t: .7, P: [[150, 85]], d: [1, 0] }, { t: .99, P: [[60, 85]], d: [-1, 0] }] });

  /* ---------- Vorlagen Fußansicht (von oben, für Tricks) ----------
     Frame: { t, L:[x,y,winkel,heben], R:[x,y,winkel,heben], B:[x,y], body:[x,y,winkel], o: sichtbar 0..1 }
     Winkel 0 = Zehen zeigen nach oben (Laufrichtung). heben 0 = Fuß am Boden, 1 = in der Luft. */
  const F = {};
  const fr = (t, L, R, B, body, extra) => Object.assign({ t, L, R, B, body: body || [(L[0] + R[0]) / 2, (L[1] + R[1]) / 2 + 2, (L[2] + R[2]) / 2], o: 1 }, extra || {});
  function shiftF(sp, dx, dy) { sp.frames.forEach(f => ["L", "R", "B", "body"].forEach(k => { if (f[k]) { f[k] = f[k].slice(); f[k][0] += dx; f[k][1] += dy; } })); return sp; }
  function fadeLoop(list) { const a = list[0], z = list[list.length - 1]; return [Object.assign({}, a, { t: 0, o: 0 }), Object.assign({}, a, { t: .05, o: 1 })].concat(list.slice(1).map(f => f)).concat([Object.assign({}, z, { t: .96, o: 0 }), Object.assign({}, a, { t: 1, o: 0 })]); }
  F.cruyff = o => ({ v: "foot", dur: 7, opp: [120, 80], hits: [.6], frames: fadeLoop([
    fr(0, [104, 162, 0, 0], [132, 150, 0, 0], [128, 132]),
    fr(.16, [106, 138, 0, .6], [132, 150, 0, 0], [128, 118]),
    fr(.28, [108, 118, 0, 0], [134, 144, 0, .8], [128, 112], [121, 130, 0]),
    fr(.4, [108, 118, 0, 0], [134, 132, 0, .5], [128, 112], [121, 124, 0]),
    fr(.52, [108, 118, -10, 0], [142, 114, -75, .3], [128, 112], [122, 120, -10]),
    fr(.6, [108, 118, -30, 0], [120, 128, -85, .3], [98, 136], [112, 124, -50]),
    fr(.72, [108, 118, -170, 0], [116, 134, -175, .5], [94, 146], [112, 128, -170]),
    fr(.86, [98, 150, -180, .5], [110, 142, -180, 0], [88, 160], [104, 146, -180]),
    fr(.93, [92, 164, -180, 0], [102, 158, -180, .5], [86, 166], [97, 160, -180])]),
    cap: [[0, "1 · Anlaufen wie zum Schuss"], [.26, "2 · Standbein neben den Ball"], [.36, "3 · Schuss antäuschen – nicht schießen!"], [.5, "4 · Innenseite: hinters Standbein"], [.66, "5 · Auf dem Standbein umdrehen"], [.8, "6 · Weg vom Gegner!"]] });
  F.stepover = o => shiftF({ v: "foot", dur: 6, opp: o.cup ? null : [120, 96], cupAt: o.cup ? [120, 100] : null, hits: [.68], frames: fadeLoop([
    fr(0, [106, 132, 0, 0], [134, 132, 0, 0], [120, 104]),
    fr(.14, [106, 132, 0, 0], [114, 112, -10, .7], [120, 104]),
    fr(.26, [106, 132, 0, 0], [118, 92, 0, 1], [120, 104], [118, 120, 5]),
    fr(.38, [106, 132, 0, 0], [140, 100, 15, .6], [120, 104], [126, 118, 12]),
    fr(.48, [108, 130, 10, 0], [146, 112, 15, 0], [120, 104], [132, 120, 18]),
    fr(.6, [128, 114, -25, .5], [146, 112, 10, 0], [120, 104], [134, 116, 0]),
    fr(.7, [124, 108, -40, .2], [146, 114, 0, 0], [96, 92], [130, 114, -20]),
    fr(.84, [100, 98, -45, 0], [118, 112, -40, .5], [72, 78], [108, 104, -40]),
    fr(.93, [86, 90, -45, .4], [100, 104, -45, 0], [60, 70], [94, 96, -45])]),
    cap: [[0, "1 · Ball vor dir, Gegner kommt"], [.12, "2 · Rechts kreist vor dem Ball nach außen"], [.4, "3 · Rechts aufsetzen und antäuschen"], [.58, "4 · Linke Außenseite nimmt ihn mit"], [.8, "5 · Und weg!"]] }, 0, 30);
  F.croqueta = o => ({ v: "foot", dur: 4, hits: [.18, .32, .62, .76], frames: [
    fr(0, [108, 120, 0, 0], [134, 120, 0, 0], [124, 108]),
    fr(.18, [108, 120, 0, 0], [130, 116, -10, .3], [116, 108]),
    fr(.32, [96, 118, 10, .3], [130, 116, 0, 0], [84, 108]),
    fr(.45, [80, 120, 0, 0], [108, 120, 0, .4], [74, 108]),
    fr(.5, [80, 120, 0, 0], [106, 120, 0, 0], [74, 108]),
    fr(.62, [86, 116, 10, .3], [106, 120, 0, 0], [92, 108]),
    fr(.76, [86, 116, 0, 0], [118, 118, -10, .3], [126, 108]),
    fr(.9, [108, 120, 0, .4], [134, 120, 0, 0], [124, 108]),
    fr(1, [108, 120, 0, 0], [134, 120, 0, 0], [124, 108])],
    cap: [[0, "1 · Rechte Innenseite schiebt nach links"], [.25, "2 · Linke Innenseite schiebt weiter"], [.4, "3 · Seitlich mitgehen"], [.55, "4 · Und zurück"]] });
  F.vpull = o => ({ v: "foot", dur: 4, hits: [.62], frames: fadeLoop([
    fr(0, [104, 124, 0, 0], [130, 104, 0, .3], [130, 98]),
    fr(.3, [104, 124, 0, 0], [130, 128, 0, .3], [130, 122]),
    fr(.45, [104, 124, 0, 0], [140, 128, -30, .3], [130, 122]),
    fr(.62, [104, 124, 0, 0], [130, 118, -40, .3], [96, 88]),
    fr(.8, [96, 104, -30, .5], [118, 110, -35, 0], [86, 80], [108, 108, -30]),
    fr(.92, [90, 92, -35, 0], [106, 100, -35, .5], [80, 74], [98, 96, -35])]),
    cap: [[0, "1 · Sohle auf den Ball"], [.15, "2 · Ball zurückziehen"], [.45, "3 · Innenseite schräg nach vorne"], [.75, "Fertig ist das V"]] });
  F.pullpush = o => ({ v: "foot", dur: 3, hits: [.62], frames: [
    fr(0, [104, 124, 0, 0], [130, 104, 0, .3], [130, 98]),
    fr(.35, [104, 124, 0, 0], [130, 130, 0, .3], [130, 124]),
    fr(.5, [104, 124, 0, 0], [140, 134, -60, .2], [130, 124]),
    fr(.65, [104, 124, 0, 0], [138, 118, -60, .2], [130, 100]),
    fr(.85, [104, 124, 0, 0], [130, 104, 0, .3], [130, 98]),
    fr(1, [104, 124, 0, 0], [130, 104, 0, .3], [130, 98])],
    cap: [[0, "1 · Sohle zieht den Ball zurück"], [.45, "2 · Gleicher Fuß tippt ihn vor"], [.8, "3 · Sohle wieder drauf"]] });
  F.heel = o => ({ v: "foot", dur: 5.5, hits: [.38], frames: fadeLoop([
    fr(0, [106, 140, 0, 0], [132, 132, 0, 0], [124, 108]),
    fr(.16, [108, 116, 0, .5], [132, 132, 0, 0], [124, 100]),
    fr(.3, [108, 110, 0, 0], [124, 86, 0, .9], [124, 100]),
    fr(.38, [108, 110, 0, 0], [124, 90, 0, .2], [124, 100]),
    fr(.5, [108, 110, 0, 0], [124, 92, 0, 0], [124, 150]),
    fr(.66, [116, 112, -180, 0], [132, 98, -180, .5], [124, 150], [122, 104, -180]),
    fr(.84, [114, 140, -180, .5], [130, 128, -180, 0], [124, 154], [122, 132, -180]),
    fr(.93, [114, 150, -180, 0], [130, 144, -180, .4], [122, 156], [122, 146, -180])]),
    cap: [[0, "1 · Ball vor dir"], [.2, "2 · Fuß über den Ball stellen"], [.36, "3 · Mit der Hacke nach hinten"], [.58, "4 · Umdrehen"], [.78, "5 · Ball holen und weiter"]] });
  F.inout = o => ({ v: "foot", dur: 2, hits: [.15, .65], frames: [
    fr(0, [100, 124, 0, 0], [134, 112, 0, .3], [124, 98]),
    fr(.15, [100, 124, 0, 0], [122, 110, -10, .3], [108, 98]),
    fr(.4, [100, 124, 0, 0], [114, 112, 10, .3], [104, 98]),
    fr(.65, [100, 124, 0, 0], [116, 110, 10, .3], [130, 98]),
    fr(.9, [100, 124, 0, 0], [134, 112, 0, .3], [126, 98]),
    fr(1, [100, 124, 0, 0], [134, 112, 0, .3], [124, 98])],
    cap: [[0, "1 · Innenseite nach innen"], [.5, "2 · Außenseite nach außen"]] });
  F.tiktak = o => ({ v: "foot", dur: 1.2, hits: [.02, .5], look: o.look, frames: [
    fr(0, [100, 116, -10, 0], [140, 116, 10, 0], [112, 110]),
    fr(.5, [100, 116, -10, 0], [140, 116, 10, 0], [128, 110]),
    fr(1, [100, 116, -10, 0], [140, 116, 10, 0], [112, 110])],
    cap: o.look ? [[0, "Füße Tik-Tak, Augen auf den Punkt"]] : [[0, "Innenseite links – Innenseite rechts"]] });
  F.rollstop = o => ({ v: "foot", dur: 3.2, hits: [.4, .9], frames: [
    fr(0, [92, 122, 0, 0], [140, 106, 0, .3], [140, 100]),
    fr(.35, [92, 122, 0, 0], [114, 106, 0, .3], [104, 100]),
    fr(.42, [92, 116, 20, .2], [122, 120, 0, 0], [100, 100]),
    fr(.5, [100, 106, 0, .3], [140, 122, 0, 0], [100, 100]),
    fr(.85, [126, 106, 0, .3], [140, 122, 0, 0], [136, 100]),
    fr(.92, [100, 122, 0, 0], [146, 114, -20, .2], [140, 100]),
    fr(1, [92, 122, 0, 0], [140, 106, 0, .3], [140, 100])],
    cap: [[0, "1 · Rechte Sohle rollt nach links"], [.38, "2 · Linke Innenseite stoppt"], [.5, "3 · Linke Sohle rollt nach rechts"], [.88, "4 · Rechte Innenseite stoppt"]] });
  F.solecircle = o => {
    const list = []; for (let i = 0; i <= 12; i++) { const a = i / 12 * Math.PI * 2, bx = 124 + 10 * Math.cos(a), by = 100 + 10 * Math.sin(a); list.push(fr(i / 12, [100, 126, 0, 0], [bx, by + 6, 0, .3], [bx, by])); }
    return { v: "foot", dur: 2.6, frames: list.map(f => (f.lin = 1, f)), cap: [[0, "Sohle oben drauf – kleine Kreise"]] };
  };
  F.soleroll = o => ({ v: "foot", dur: 2.4, frames: [
    fr(0, [98, 126, 0, 0], [122, 106, 0, .3], [122, 100]),
    fr(.5, [98, 126, 0, 0], [146, 106, 0, .3], [146, 100]),
    fr(1, [98, 126, 0, 0], [122, 106, 0, .3], [122, 100])], cap: [[0, "Sohle rollt zur Seite und zurück"]] });
  F.minicircle = o => {
    const list = []; for (let i = 0; i <= 12; i++) { const a = -Math.PI / 2 + i / 12 * Math.PI * 2, bx = 110 + 24 * Math.cos(a), by = 116 + 24 * Math.sin(a); list.push(fr(i / 12, [110, 116, 0, 0], [110 + 34 * Math.cos(a - .5), 116 + 34 * Math.sin(a - .5), (a * 180 / Math.PI) + 60, .3], [bx, by])); }
    return { v: "foot", dur: 3, frames: list.map(f => (f.lin = 1, f)), cap: [[0, "Ball mit Innenseite um den Standfuß"]] };
  };
  F.dance = o => {
    const list = []; for (let i = 0; i <= 12; i++) { const a = Math.PI / 2 + i / 12 * Math.PI * 2; list.push(fr(i / 12, [120 + 30 * Math.cos(a), 118 + 30 * Math.sin(a), (a * 180 / Math.PI) - 90 + 180, i % 2 ? .6 : 0], [120 + 12 * Math.cos(a), 118 + 12 * Math.sin(a) + 4, (a * 180 / Math.PI) - 90 + 180, .3], [120, 118], [120 + 21 * Math.cos(a), 118 + 21 * Math.sin(a), (a * 180 / Math.PI) + 90])); }
    return { v: "foot", dur: 4, frames: list.map(f => (f.lin = 1, f)), cap: [[0, "Sohle drauf, anderes Bein hüpft herum"]] };
  };
  F.soletap = o => {
    const one = o.one;
    return { v: "foot", dur: one ? 1.2 : 1.4, hits: one ? [.3, .8] : [.25, .75], frames: [
      fr(0, [102, 126, 0, one ? .15 : 0], [138, 126, 0, 0], [120, 100]),
      fr(.25, [102, 126, 0, one ? .15 : 0], [124, 106, -10, .4], [120, 100]),
      fr(.5, [102, 126, 0, one ? .15 : 0], [138, 126, 0, 0], [120, 100]),
      fr(.75, one ? [102, 126, 0, .15] : [116, 106, 10, .4], one ? [124, 106, -10, .4] : [138, 126, 0, 0], [120, 100]),
      fr(1, [102, 126, 0, one ? .15 : 0], [138, 126, 0, 0], [120, 100])],
      cap: one ? [[0, "Auf einem Bein, rechts tippt"]] : [[0, "Rechte Sohle tippt"], [.5, "Linke Sohle tippt"]] };
  };
  F.receive = o => ({ v: "foot", dur: 3, wall: true, hits: [.3, .7], frames: [
    fr(0, [104, 130, 0, 0], [130, 128, 0, 0], [120, 72]),
    fr(.3, [104, 130, 0, 0], [126, 116, -40, .2], [122, 106]),
    fr(.45, [104, 130, 0, 0], [140, 124, -10, .3], [150, 110]),
    fr(.6, [120, 130, 0, .4], [150, 128, 0, 0], [152, 110]),
    fr(.7, [128, 130, 0, 0], [148, 122, -10, .3], [152, 108]),
    fr(.95, [104, 130, 0, 0], [130, 128, 0, 0], [130, 72]),
    fr(1, [104, 130, 0, 0], [130, 128, 0, 0], [120, 72])],
    cap: o.stop ? [[0, "1 · Ball kommt von der Wand"], [.28, "2 · Sohle drauf: Stopp"], [.62, "3 · Pass zurück"]] : [[0, "1 · Ball kommt von der Wand"], [.28, "2 · Innenseite nimmt ihn mit"], [.62, "3 · Pass zurück"]] });
  F.stopsole = o => ({ v: "foot", dur: 3, wall: true, hits: [.32, .62], frames: [
    fr(0, [104, 130, 0, 0], [130, 128, 0, 0], [124, 72]),
    fr(.3, [104, 130, 0, 0], [130, 112, 0, .3], [128, 106]),
    fr(.45, [104, 130, 0, 0], [130, 112, 0, .3], [128, 106]),
    fr(.55, [104, 130, 0, 0], [138, 122, -50, .2], [128, 106]),
    fr(.95, [104, 130, 0, 0], [130, 128, 0, 0], [124, 72]),
    fr(1, [104, 130, 0, 0], [130, 128, 0, 0], [124, 72])],
    cap: [[0, "1 · Ball kommt von der Wand"], [.28, "2 · Sohle wie ein Deckel drauf"], [.55, "3 · Innenseite: Pass zurück"]] });

  /* ---------- Tricks-Bereich ---------- */
  const rotv = (v, a) => { const r = a * Math.PI / 180, c = Math.cos(r), s2 = Math.sin(r); return [v[0] * c - v[1] * s2, v[0] * s2 + v[1] * c]; };
  F.chop = o => ({ v: "foot", dur: 6, opp: [120, 80], hits: [.56], frames: fadeLoop([
    fr(0, [104, 164, 0, 0], [132, 156, 0, 0], [126, 140]),
    fr(.16, [110, 142, 0, .6], [132, 156, 0, 0], [125, 130]),
    fr(.3, [114, 114, 0, 0], [134, 140, 0, .6], [124, 124], [124, 124, 0]),
    fr(.46, [114, 114, 0, 0], [140, 126, -80, .4], [124, 124], [124, 120, -10]),
    fr(.58, [114, 114, -20, 0], [104, 132, -95, .4], [84, 128], [112, 122, -50]),
    fr(.74, [96, 118, -90, .5], [100, 132, -90, 0], [66, 126], [98, 124, -90]),
    fr(.9, [80, 118, -90, 0], [84, 132, -90, .5], [52, 124], [82, 124, -90])]),
    cap: [[0, "1 · Dribbeln"], [.26, "2 · Standbein vor den Ball"], [.42, "3 · Rechts schwingt hinterm Standbein durch"], [.6, "4 · Ball nach links – und weg!"]] });
  F.elastico = o => ({ v: "foot", dur: 5.5, opp: [120, 80], hits: [.38, .58], frames: fadeLoop([
    fr(0, [104, 146, 0, 0], [132, 140, 0, 0], [122, 122]),
    fr(.25, [104, 146, 0, 0], [110, 126, 10, .3], [122, 122]),
    fr(.38, [104, 146, 0, 0], [122, 124, 20, .3], [134, 120]),
    fr(.48, [104, 146, 0, 0], [148, 120, -30, .5], [136, 120]),
    fr(.58, [104, 146, -10, 0], [132, 118, -50, .3], [96, 108], [116, 132, -25]),
    fr(.75, [96, 128, -40, .5], [112, 116, -45, 0], [80, 98], [104, 122, -42]),
    fr(.9, [84, 112, -45, 0], [96, 102, -45, .5], [68, 88], [90, 108, -45])]),
    cap: [[0, "1 · Außenrist schiebt kurz nach rechts"], [.42, "2 · Fuß springt um den Ball herum"], [.54, "3 · Innenseite zieht nach links"], [.7, "Ganz schnell hintereinander – weg!"]] });
  F.roulette = o => {
    const steps = [[0, "R", [124, 118]], [-90, "R", [120, 126]], [-180, "L", [116, 128]], [-270, "L", [112, 124]], [-360, "L", [110, 118]]];
    const list = steps.map((st, i) => {
      const a = st[0], b = st[2], onR = st[1] === "R";
      const on = [b[0] + rotv([0, 4], a)[0], b[1] + rotv([0, 4], a)[1], a, .3], off = rotv([onR ? -18 : 18, 12], a);
      const other = [b[0] + off[0], b[1] + off[1], a, i % 2 ? .4 : 0];
      return fr(.08 + i * .16, onR ? other : on, onR ? on : other, b, [b[0] + rotv([0, 14], a)[0], b[1] + rotv([0, 14], a)[1], a]);
    });
    list.push(fr(.9, [96, 106, -360, .5], [118, 92, -360, 0], [110, 80], [108, 100, -360]));
    return { v: "foot", dur: 6, opp: [120, 78], frames: fadeLoop(list), cap: [[0, "1 · Rechte Sohle zieht zurück – drehen"], [.36, "2 · Linke Sohle übernimmt"], [.6, "3 · Ganze Drehung, Rücken zum Gegner"], [.84, "4 · Weiter nach vorne"]] };
  };
  F.feint = o => ({ v: "foot", dur: 5, opp: [120, 80], hits: [.62], frames: fadeLoop([
    fr(0, [106, 140, 0, 0], [134, 140, 0, 0], [120, 120]),
    fr(.3, [86, 134, -15, 0], [126, 142, -5, 0], [120, 120], [102, 134, -15]),
    fr(.45, [92, 136, -10, .3], [128, 140, 0, 0], [120, 120], [108, 134, -10]),
    fr(.62, [108, 140, 10, 0], [116, 126, 20, .3], [150, 108], [116, 132, 15]),
    fr(.8, [130, 122, 25, .5], [144, 116, 25, 0], [162, 98], [136, 120, 25]),
    fr(.92, [146, 108, 25, 0], [156, 100, 25, .5], [172, 90], [150, 104, 25])]),
    cap: [[0, "1 · Ball vor dir"], [.15, "2 · Großer Schritt nach links – Körper mit!"], [.5, "3 · Gegner fällt drauf rein …"], [.6, "4 · Außenrist nach rechts – weg!"]] });
  const cut = side => ({ v: "foot", dur: 4.6, opp: [120, 80], hits: [.45], frames: fadeLoop([
    fr(0, [106, 164, 0, 0], [132, 154, 0, 0], [126, 136]),
    fr(.2, [108, 140, 0, .6], [132, 154, 0, 0], [126, 124]),
    fr(.34, [110, 128, 0, 0], side < 0 ? [138, 124, -60, .4] : [114, 122, 50, .4], [124, 116], [121, 128, 0]),
    fr(.48, [110, 128, side * 30, 0], side < 0 ? [122, 120, -80, .3] : [128, 118, 80, .3], [side < 0 ? 94 : 154, 114]),
    fr(.66, side < 0 ? [96, 128, -90, .5] : [138, 128, 90, .5], side < 0 ? [100, 114, -90, 0] : [134, 114, 90, 0], [side < 0 ? 76 : 172, 114]),
    fr(.88, side < 0 ? [76, 128, -90, 0] : [160, 128, 90, 0], side < 0 ? [82, 114, -90, .5] : [154, 114, 90, .5], [side < 0 ? 56 : 190, 114])]),
    cap: [[0, "1 · Dribbeln"], [.3, side < 0 ? "2 · Innenseite: scharf nach links" : "2 · Außenseite: scharf nach rechts"], [.6, "3 · Sofort Tempo machen!"]] });
  F.innencut = o => cut(-1);
  F.aussencut = o => cut(1);
  F.pullturn = o => ({ v: "foot", dur: 5, opp: [120, 80], frames: fadeLoop([
    fr(0, [106, 150, 0, 0], [132, 140, 0, 0], [126, 120]),
    fr(.2, [108, 128, 0, .5], [130, 120, 0, .3], [128, 114]),
    fr(.4, [108, 128, 0, 0], [128, 132, 0, .3], [128, 128], [118, 132, 0]),
    fr(.55, [110, 128, 90, 0], [128, 138, 120, .3], [128, 136], [120, 132, 90]),
    fr(.68, [114, 130, 180, 0], [130, 140, 180, .3], [126, 146], [122, 134, 180]),
    fr(.84, [128, 140, 180, .5], [112, 150, 180, 0], [122, 162], [120, 146, 180])]),
    cap: [[0, "1 · Dribbeln"], [.25, "2 · Sohle drauf, Ball zurückziehen"], [.48, "3 · Dabei umdrehen"], [.75, "4 · In die andere Richtung"]] });
  F.steponturn = o => ({ v: "foot", dur: 5.5, opp: [120, 80], frames: fadeLoop([
    fr(0, [106, 150, 0, 0], [132, 140, 0, 0], [124, 122]),
    fr(.22, [106, 150, 0, 0], [124, 124, 0, .3], [124, 118]),
    fr(.38, [110, 104, 0, .5], [124, 124, 0, .3], [124, 118], [118, 116, 0]),
    fr(.52, [114, 104, 180, 0], [124, 124, 180, .3], [124, 118], [118, 112, 180]),
    fr(.66, [114, 104, 180, 0], [124, 140, 180, .3], [124, 136], [118, 122, 180]),
    fr(.84, [116, 124, 180, .5], [126, 152, 180, 0], [124, 158], [120, 140, 180])]),
    cap: [[0, "1 · Auf den Ball steigen"], [.32, "2 · Mit dem anderen Bein vorbei"], [.46, "3 · Umdrehen, Sohle bleibt drauf"], [.62, "4 · Ball zurückrollen und los"]] });
  F.doublestep = o => ({ v: "foot", dur: 7, opp: [120, 80], hits: [.8], frames: fadeLoop([
    fr(0, [104, 146, 0, 0], [134, 146, 0, 0], [120, 124]),
    fr(.14, [104, 146, 0, 0], [116, 120, -10, .8], [120, 124]),
    fr(.24, [104, 146, 0, 0], [122, 104, 0, 1], [120, 124]),
    fr(.34, [106, 144, 0, 0], [142, 128, 15, 0], [120, 124], [126, 136, 12]),
    fr(.46, [124, 120, 10, .8], [142, 128, 15, 0], [120, 124]),
    fr(.56, [118, 104, 0, 1], [142, 128, 10, 0], [120, 124]),
    fr(.66, [98, 128, -15, 0], [140, 130, 0, 0], [120, 124], [116, 136, -12]),
    fr(.8, [100, 130, 10, 0], [130, 120, 25, .3], [152, 110], [118, 130, 15]),
    fr(.92, [130, 114, 25, .5], [146, 106, 25, 0], [164, 100], [138, 112, 25])]),
    cap: [[0, "1 · Rechts kreist nach außen"], [.4, "2 · Links kreist nach außen"], [.72, "3 · Rechter Außenrist – weg!"]] });
  F.matthews = o => ({ v: "foot", dur: 4.6, opp: [120, 80], hits: [.25, .55], frames: fadeLoop([
    fr(0, [104, 140, 0, 0], [134, 140, 0, 0], [124, 122]),
    fr(.25, [96, 138, -10, 0], [128, 128, -10, .3], [112, 120], [108, 134, -12]),
    fr(.4, [94, 136, -10, 0], [116, 128, 10, .3], [112, 120], [106, 134, -12]),
    fr(.55, [98, 138, 10, 0], [106, 124, 30, .3], [152, 104], [110, 132, 15]),
    fr(.75, [130, 118, 25, .5], [142, 112, 25, 0], [164, 96], [134, 118, 25]),
    fr(.9, [148, 104, 25, 0], [156, 96, 25, .5], [174, 88], [150, 102, 25])]),
    cap: [[0, "1 · Innenseite: kleiner Tipper nach links"], [.32, "2 · Körper zeigt nach links"], [.5, "3 · Außenrist: schnell nach rechts!"]] });
  F.stopgo = o => ({ v: "foot", dur: 5, opp: [136, 84], hits: [.34, .6], frames: fadeLoop([
    fr(0, [106, 166, 0, 0], [132, 156, 0, 0], [126, 138]),
    fr(.2, [108, 146, 0, .6], [132, 156, 0, 0], [126, 124]),
    fr(.34, [110, 138, 0, 0], [126, 120, 0, .3], [126, 116]),
    fr(.58, [110, 138, 0, 0], [126, 120, 0, .3], [126, 116]),
    fr(.66, [110, 138, 0, 0], [128, 130, 0, .3], [126, 96]),
    fr(.8, [112, 110, 0, .6], [130, 116, 0, 0], [126, 80]),
    fr(.92, [112, 96, 0, 0], [130, 92, 0, .6], [126, 72])]),
    cap: [[0, "1 · Dribbeln"], [.3, "2 · Sohle drauf: STOPP!"], [.46, "3 · Gegner bremst auch …"], [.62, "4 · Und plötzlich: Vollgas!"]] });
  F.fakepass = o => ({ v: "foot", dur: 5.5, hits: [.6], mate: [60, 84], frames: fadeLoop([
    fr(0, [104, 156, 0, 0], [132, 148, 0, 0], [126, 130]),
    fr(.18, [108, 132, 0, .6], [132, 148, 0, 0], [126, 120]),
    fr(.3, [112, 118, -20, 0], [138, 136, -30, .7], [126, 116], [124, 126, -20]),
    fr(.45, [112, 118, -20, 0], [134, 124, -40, .5], [126, 116], [124, 122, -20]),
    fr(.6, [112, 118, 0, 0], [118, 128, 20, .3], [140, 96], [118, 120, 10]),
    fr(.78, [128, 108, 15, .5], [142, 100, 15, 0], [150, 80], [134, 104, 15]),
    fr(.92, [140, 94, 15, 0], [152, 86, 15, .5], [158, 72], [146, 90, 15])]),
    cap: [[0, "1 · Dribbeln, Mitspieler links"], [.25, "2 · Pass zum Mitspieler antäuschen"], [.55, "3 · Ball doch mitnehmen – nach vorne!"]] });
  S.lift = o => ({ v: "side", dur: 2.6, cap: [[0, "1 · Sohle auf den Ball"], [.2, "2 · Zu dir rollen"], [.38, "3 · Fußspitze drunter"], [.5, "4 · Hochlupfen"], [.7, "5 · Mit den Händen fangen"]], frames: [
    { t: 0, f: [pose(100, { kR: [18, 18], fR: [30, 36] })], b: [130, BY] },
    { t: .3, f: [pose(100, { kR: [10, 20], fR: [14, 40] })], b: [116, BY] },
    { t: .42, f: [pose(100, { kR: [10, 24], fR: [12, 48] })], b: [118, BY] },
    { t: .55, f: [pose(100, { kR: [14, 18], fR: [22, 34] })], b: [118, 96] },
    { t: .72, f: [pose(100, { hL: [12, -18], hR: [16, -16] })], b: [114, 86] },
    { t: .9, f: [pose(100, { hL: [12, -18], hR: [16, -16] })], b: [114, 86] },
    { t: 1, f: [pose(100, { kR: [18, 18], fR: [30, 36] })], b: null }] });
  S.rainbow = o => ({ v: "side", dur: 3, cap: [[0, "1 · Ball zwischen die Füße"], [.2, "2 · Rechts rollt ihn an die linke Wade"], [.4, "3 · Linke Ferse kickt nach oben"], [.55, "4 · Regenbogen über den Kopf!"]], frames: [
    { t: 0, f: [pose(90, { kR: [8, 25], fR: [16, 50], kL: [-6, 25], fL: [-14, 50] })], b: [98, BY] },
    { t: .25, f: [pose(90, { kR: [4, 22], fR: [-2, 44], kL: [-6, 25], fL: [-14, 50] })], b: [76, 130] },
    { t: .42, f: [pose(92, { kR: [6, 25], fR: [10, 50], kL: [-14, 22], fL: [-30, 26] })], b: [70, 112] },
    { t: .62, f: [pose(94)], b: [110, 6] },
    { t: .85, f: [pose(96)], b: [170, BY] },
    { t: 1, f: [pose(90, { kR: [8, 25], fR: [16, 50], kL: [-6, 25], fL: [-14, 50] })], b: null }] });
  S.atw = o => ({ v: "side", dur: 2.2, cap: [[0, "1 · Ball hochkicken"], [.25, "2 · Fuß kreist um den Ball"], [.72, "3 · Wieder treffen!"]], frames: [
    { t: 0, f: [pose(100, { kR: [12, 18], fR: [24, 34] })], b: [124, 128] },
    { t: .25, f: [pose(100, { kR: [18, 16], fR: [32, 24] })], b: [124, 96] },
    { t: .4, f: [pose(100, { kR: [20, 10], fR: [34, 8] })], b: [124, 92] },
    { t: .52, f: [pose(100, { kR: [16, 6], fR: [22, 0] })], b: [124, 96] },
    { t: .64, f: [pose(100, { kR: [10, 14], fR: [12, 20] })], b: [124, 106] },
    { t: .8, f: [pose(100, { kR: [12, 18], fR: [22, 32] })], b: [124, 122] },
    { t: 1, f: [pose(100, { kR: [12, 18], fR: [24, 34] })], b: [124, 128] }] });
  /* ---------- Zuordnung ---------- */
  const MAP = {
    b1: [["F", "soletap"], ["S", "tap"]], b2: [["F", "tiktak"], ["S", "tiktak"]], b3: [["F", "soleroll"], ["S", "roll"]], b4: [["F", "pullpush"], ["S", "drag"]], b5: ["S", "juggle"], b6: [["F", "dance"], ["T", "circle", { center: "ball", r: 18, dur: 2.4 }]],
    b7: [["F", "solecircle"], ["S", "roll"]], b8: [["F", "inout"], ["S", "tiktak", { one: 1 }]], b9: [["F", "rollstop"], ["S", "roll"]], b10: ["S", "juggle", { bounce: 1 }], b11: ["S", "juggle", { part: "knie" }], b12: [["F", "vpull"], ["S", "drag"]],
    b13: [["F", "croqueta"], ["S", "tiktak", { move: 1 }]], b14: ["S", "airstop"], b15: ["S", "juggle"], b16: [["F", "heel"], ["S", "drag", { heel: 1 }]], b17: [["F", "minicircle"]],
    b18: [["F", "tiktak", { look: 1 }], ["S", "tiktak", { look: 1 }]], b19: ["S", "juggle", { mix: 1 }],
    d1: ["T", "slalom"], d2: ["T", "wander", { light: 1 }], d3: ["T", "eight"], d4: [["F", "stepover"], ["S", "tiktak", { step: 1 }]], d5: ["T", "visit", { cone: 1, cups: [[60, 45], [110, 115], [160, 50], [200, 115], [140, 85], [80, 90]] }],
    d6: ["T", "straight", { ball: 1, turn: 1, label: "15 Schritte" }], d7: ["T", "visit"], d8: ["T", "partner", { kind: "mirror", ball: 1 }], d9: ["T", "tunnel"], d10: ["T", "slalom"],
    d11: ["T", "circle", { r: 30 }], d12: ["T", "slalom", { dur: 8 }], d13: ["T", "square"], d14: [["F", "cruyff"]], d15: [["F", "stepover", { cup: 1 }], ["S", "tiktak", { step: 1 }]],
    d16: ["T", "wander", { whistle: 1 }], d17: ["T", "partner", { kind: "chase", ball: 1 }], d18: ["T", "shuttle", { xs: [20, 60, 20, 100, 20, 140, 20, 180, 20], ball: 1, dur: 9 }],
    d19: ["T", "wander", { whistle: 1 }], d20: ["T", "partner", { kind: "oneone" }],
    p1: ["S", "wallpass"], p2: ["S", "shoot", { target: "gate" }], p3: [["F", "stopsole"], ["S", "wallpass", { stop: 1 }]], p4: ["S", "wallpass", { cross: 1 }], p5: ["T", "partner", { kind: "run" }],
    p6: ["S", "shoot", { target: "zone", lob: 1 }], p7: ["T", "partner", { kind: "pass" }], p8: ["S", "wallpass", { hard: 1 }], p9: ["S", "wallpass", { alt: 1 }], p10: ["S", "shoot", { target: "stuhl" }],
    p11: ["T", "bank"], p12: ["S", "wallpass"], p13: [["F", "receive"], ["S", "wallpass", { stop: 1 }]], p14: ["T", "partner", { kind: "passrun" }], p15: ["T", "partner", { kind: "shortlong" }],
    p16: ["S", "shoot", { target: "zone", lob: 1 }], p17: ["T", "partner", { kind: "gates" }], p18: ["S", "wallpass"],
    k1: ["S", "shoot", { target: "none" }], k2: ["S", "shoot", { target: "kissen" }], k3: ["S", "jump"], k4: ["S", "balance", { swing: 1 }], k5: ["S", "shoot", { target: "tor", run: 1 }],
    k6: ["S", "shoot", { target: "zone", lob: 1 }], k7: ["S", "hold", { kind: "wallsit" }], k8: ["S", "hold", { kind: "lunge" }], k9: ["S", "hold", { kind: "chair" }], k10: ["S", "hold", { kind: "calf" }],
    k11: ["S", "hold", { kind: "plank" }], k12: ["S", "hold", { kind: "side" }], k13: ["S", "shoot", { target: "kissen", volley: 1 }], k14: ["S", "balance", { hip: 1 }], k15: ["S", "hold", { kind: "superman" }],
    k16: ["S", "shoot", { target: "tor" }], k17: ["S", "shoot", { target: "tor", run: 1 }], k18: ["S", "wallpass", { hard: 1, dist: "6 Schritte" }], k19: ["S", "jump", { kind: "step" }],
    z1: ["S", "shoot", { target: "korb" }], z2: ["S", "shoot", { target: "pyr" }], z3: ["S", "shoot", { target: "gate" }], z4: ["S", "shoot", { target: "korb" }], z5: ["S", "shoot", { target: "tor", high: 1 }],
    z6: ["S", "shoot", { target: "tor", volley: 1 }], z7: ["S", "shoot", { target: "tier" }], z8: ["S", "shoot", { target: "becher" }], z9: ["S", "shoot", { target: "kissen" }], z10: ["T", "bank", { target: "basket" }],
    z11: ["S", "shoot", { target: "stuhl" }], z12: ["S", "shoot", { target: "korbU", lob: 1 }], z13: ["S", "shoot", { target: "tor" }], z14: ["T", "dribbleShoot"], z15: ["S", "catch", { kind: "save" }],
    z16: ["S", "shoot", { target: "korb" }], z17: ["S", "shoot", { target: "tor", lob: 1, props: [{ k: "mauer", x: 140 }] }], z18: ["S", "shoot", { target: "becher" }], z19: ["S", "shoot", { target: "tor" }],
    s1: ["S", "run"], s2: ["S", "jump", { kind: "side" }], s3: ["S", "getup", { whistle: 1 }], s4: ["S", "jump", { kind: "frog" }], s5: ["T", "straight", { label: "12 Schritte" }],
    s6: ["T", "shuttle", { xs: [30, 120, 30, 210, 30], label: "5 Schritte" }], s7: ["S", "jack"], s8: ["S", "run", { kind: "knee" }], s9: ["S", "run", { kind: "kick" }], s10: ["S", "jump", { kind: "star" }],
    s11: ["S", "run", { kind: "hurdle" }], s12: ["S", "jump", { kind: "side", one: 1 }], s13: ["T", "turnsprint"], s14: ["S", "catch", { kind: "drop" }], s15: ["S", "jump", { kind: "tuck" }],
    s16: ["S", "run", { kind: "climb" }], s17: ["T", "straight", { mid: 1, label: "10 + 10 Schritte" }], s18: ["S", "run", { kind: "hill" }], s19: ["T", "partner", { kind: "chase" }], s20: ["T", "slalom", { zig: 1, cone: 1, ball: false, dur: 4 }],
    c1: ["S", "balance"], c2: ["T", "ladder"], c3: ["S", "catch", { kind: "clap" }], c4: ["S", "balance", { ball: 1 }], c5: ["S", "jack", { cross: 1 }], c6: ["S", "rope"], c7: ["S", "hold", { kind: "crab" }],
    c8: ["S", "hold", { kind: "bear" }], c9: ["T", "ladder", { inout: 1 }], c10: ["S", "eight"], c11: ["S", "balance", { eyes: 1 }], c12: ["S", "balance", { pillow: 1, catch: 1 }], c13: ["S", "tap"],
    c14: ["S", "somersault"], c15: ["T", "ladder", { line: 1 }], c16: ["T", "partner", { kind: "mirror" }], c17: ["S", "jack", { clap: 1 }], c18: ["S", "bounce"], c19: ["S", "rope", { cross: 1 }], c20: [["F", "soletap", { one: 1 }], ["S", "tap", { one: 1 }]],
    t1: ["S", "wallthrow"], t2: ["S", "catch", { kind: "stance" }], t3: ["S", "catch", { kind: "fall" }], t4: ["S", "catch", { kind: "drop" }], t5: ["S", "catch", { kind: "save" }], t6: ["S", "catch", { kind: "dive" }],
    t7: ["S", "catch", { kind: "around" }], t8: ["S", "catch", { kind: "lying" }], t9: ["S", "catch", { kind: "kneel" }], t10: ["S", "catch", { kind: "high" }], t11: ["S", "catch", { kind: "ground", wall: 1 }],
    t12: ["S", "catch", { kind: "bowl" }], t13: ["S", "catch", { kind: "punt" }], t14: ["T", "partner", { kind: "sidestep" }], t15: ["S", "catch"], t16: ["S", "wallthrow"], t17: ["S", "getup"], t18: ["S", "catch", { kind: "fist" }],
    t19: ["T", "partner", { kind: "rushout" }],
    h1: ["S", "head"], h2: ["S", "juggle", { mix: 1, balloon: 1 }], h3: ["S", "head", { kind: "partner" }], h4: ["S", "head", { kind: "self" }], h5: ["S", "head", { kind: "kneel" }], h6: ["S", "head", { kind: "target" }],
    h7: ["S", "head", { kind: "jump" }], h8: ["S", "head", { kind: "chest" }], h9: ["S", "head", { kind: "net" }], h10: ["S", "head", { kind: "wall" }], h11: ["S", "head", { kind: "goal", soft: 1 }], h12: ["S", "head", { kind: "dive" }],
    a1: ["S", "seq", { parts: [["jack"], ["jump"], ["run", { kind: "climb" }], ["run"]] }], a2: ["S", "run", { kind: "knee" }], a3: ["S", "run", { kind: "stairs" }], a4: ["S", "jack"],
    a5: ["T", "wander", { dur: 9 }], a6: ["S", "rope"], a7: ["T", "wander", { ball: false, pts: [[40, 50], [200, 50], [200, 120], [40, 120]] }], a8: ["T", "wander", { ball: false, dur: 6 }],
    a9: ["T", "shuttle", { xs: [40, 200, 40, 200, 40], label: "15 Schritte", dur: 5 }], a10: ["T", "wander", { dur: 9 }],
    x1: [["F", "chop"]], x2: [["F", "elastico"]], x3: [["F", "roulette"]], x4: [["F", "feint"]], x5: [["F", "innencut"]], x6: [["F", "aussencut"]], x7: [["F", "pullturn"]], x8: [["F", "steponturn"]],
    x9: [["F", "doublestep"]], x10: [["F", "matthews"]], x11: [["F", "stopgo"]], x12: [["F", "fakepass"]], x13: ["S", "lift"], x14: ["T", "nutmeg"], x15: ["S", "rainbow"], x16: ["S", "atw"],
    T1: ["T", "straight", { label: "10 m" }], T2: ["T", "shuttle", { xs: [40, 200, 40, 200, 40], lines: 1, label: "5 m" }], T3: ["S", "jump", { kind: "long" }],
    T4: ["T", "slalom", { n: 6, gap: 28, label: "1 m" }], T5: ["T", "straight", { ball: 1, turn: 1, label: "10 m" }], T6: ["S", "juggle"], T7: [["F", "soletap"], ["S", "tap"]],
    T8: ["S", "wallpass", { dist: "2 m" }], T9: ["S", "shoot", { target: "korb", props: [{ k: "dist2", x1: 80, x2: 200, txt: "4 m" }] }], T10: ["S", "balance", { hips: 1 }], T11: ["S", "rope"],
    T12: ["S", "wallthrow", { dist: "2 m" }], T13: ["S", "shoot", { target: "zone", lob: 1, props: [{ k: "tape", x1: 80, x2: 236 }] }], T14: ["S", "head"], T15: ["S", "jack"]
  };

  /* ---------- Zeichnen ---------- */
  const mk = (p, t, a) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); p.appendChild(e); return e; };
  function sideProp(g, pr) {
    const k = pr.k, x = pr.x;
    if (k === "wall") mk(g, "rect", { x, y: 30, width: 14, height: GY - 30, fill: C.wall, rx: 2 });
    else if (k === "wallL") mk(g, "rect", { x: x - 12, y: 30, width: 12, height: GY - 30, fill: C.wall, rx: 2 });
    else if (k === "korb") { mk(g, "path", { d: `M${x - 18} ${GY}h36l-4-26h-28z`, fill: "none", stroke: C.korb, "stroke-width": 3, "stroke-linejoin": "round" }); mk(g, "path", { d: `M${x - 14} ${GY - 24}v24`, stroke: C.korb, "stroke-width": 2 }); }
    else if (k === "korbU") mk(g, "path", { d: `M${x - 16} ${GY - 34}l4 34h24l4-34`, fill: "none", stroke: C.korb, "stroke-width": 3, "stroke-linejoin": "round" });
    else if (k === "kissen") mk(g, "rect", { x: x - (pr.w || 34) / 2, y: GY - 14, width: pr.w || 34, height: 14, rx: 6, fill: "#7bdff2" });
    else if (k === "tor" || k === "torL") { const a = k === "torL" ? x - 30 : x - 10; mk(g, "path", { d: `M${a} ${GY}V${GY - 62}H${a + 44}V${GY}`, fill: "none", stroke: C.goal, "stroke-width": 4, "stroke-linejoin": "round" }); mk(g, "path", { d: `M${a + 6} ${GY - 56}l32 50M${a + 38} ${GY - 56}l-32 50`, stroke: "rgba(255,255,255,.25)", "stroke-width": 1 }); }
    else if (k === "becher") mk(g, "path", { d: `M${x - 6} ${GY}l2-14h8l2 14z`, fill: C.cup });
    else if (k === "pyr") { [[-14, 0], [0, 0], [14, 0], [-7, -15], [7, -15], [0, -30]].forEach(o => mk(g, "path", { d: `M${x + o[0] - 6} ${GY + o[1]}l2-14h8l2 14z`, fill: C.cup })); }
    else if (k === "gate") { mk(g, "path", { d: `M${x - 16} ${GY}l2-14h8l2 14z`, fill: C.cup }); mk(g, "path", { d: `M${x + 6} ${GY}l2-14h8l2 14z`, fill: C.cup }); }
    else if (k === "stuhl" || k === "stuhlS" || k === "tier") { const a = k === "stuhlS" ? x - 20 : x - 14; mk(g, "path", { d: `M${a} ${GY}V${GY - 26}H${a + 28}V${GY}M${a + 28} ${GY - 26}V${GY - 56}`, fill: "none", stroke: C.wall, "stroke-width": 4, "stroke-linejoin": "round" }); if (k === "tier") { mk(g, "circle", { cx: x + 2, cy: GY - 38, r: 10, fill: C.korb }); mk(g, "circle", { cx: x + 2, cy: GY - 54, r: 7, fill: C.korb }); } }
    else if (k === "zone") mk(g, "rect", { x: 186, y: GY - 3, width: 44, height: 6, rx: 3, fill: "rgba(255,214,10,.5)" });
    else if (k === "mauer") { mk(g, "rect", { x: x - 6, y: GY - 34, width: 12, height: 34, fill: C.wall, rx: 2 }); }
    else if (k === "step") mk(g, "rect", { x, y: GY - pr.h, width: pr.w, height: pr.h, fill: C.wall, rx: 2 });
    else if (k === "stairs") { let d = `M40 ${GY}`; for (let i = 0; i < 6; i++) d += `H${80 + i * 18}v-5`; d += `H230`; mk(g, "path", { d, fill: "none", stroke: C.wall, "stroke-width": 4 }); }
    else if (k === "hill") mk(g, "path", { d: `M20 ${GY}L210 ${GY - 46}L240 ${GY - 46}`, fill: "none", stroke: "#9ef01a", "stroke-width": 3 });
    else if (k === "net") mk(g, "path", { d: `M${x} ${GY}V${GY - 60}`, stroke: C.line, "stroke-width": 3, "stroke-dasharray": "4 4" });
    else if (k === "mat") mk(g, "rect", { x: 40, y: GY - 6, width: 150, height: 6, rx: 3, fill: "#7bdff2" });
    else if (k === "lineV") mk(g, "path", { d: `M${x - 10} ${GY + 2}h20`, stroke: C.leg, "stroke-width": 4 });
    else if (k === "cross") mk(g, "path", { d: `M${x - 6} ${pr.y - 6}l12 12M${x + 6} ${pr.y - 6}l-12 12`, stroke: C.red, "stroke-width": 3 });
    else if (k === "spot") mk(g, "circle", { cx: x, cy: pr.y, r: 5, fill: C.red });
    else if (k === "tape" || k === "dist" || k === "dist2") {
      const y = GY + 10; mk(g, "path", { d: `M${pr.x1} ${y}H${pr.x2}`, stroke: C.line, "stroke-width": 1.5 });
      if (k === "tape") for (let i = pr.x1; i <= pr.x2; i += 16) mk(g, "path", { d: `M${i} ${y - 3}v6`, stroke: C.line, "stroke-width": 1.5 });
      else { mk(g, "path", { d: `M${pr.x1} ${y - 4}v8M${pr.x2} ${y - 4}v8`, stroke: C.line, "stroke-width": 1.5 }); const t = mk(g, "text", { x: (pr.x1 + pr.x2) / 2, y: y + 14, "text-anchor": "middle", "font-size": 12, "font-weight": 800, fill: C.ink }); t.textContent = pr.txt; }
    }
  }
  function topProp(g, pr) {
    const k = pr.k, x = pr.x, y = pr.y;
    if (k === "cup") mk(g, "circle", { cx: x, cy: y, r: 5.5, fill: C.cup });
    else if (k === "cone") mk(g, "path", { d: `M${x} ${y - 7}l6 11h-12z`, fill: C.cup });
    else if (k === "start") mk(g, "path", { d: `M${x} 50V120`, stroke: C.line, "stroke-width": 2, "stroke-dasharray": "3 4" });
    else if (k === "goalLine") mk(g, "path", { d: `M${x} 50V120`, stroke: C.leg, "stroke-width": 3 });
    else if (k === "chair") mk(g, "rect", { x: x - 12, y: y - 12, width: 24, height: 24, fill: "none", stroke: C.wall, "stroke-width": 3, rx: 2 });
    else if (k === "pillow") mk(g, "rect", { x: x - 8, y: y - 14, width: 16, height: 28, rx: 5, fill: "#7bdff2" });
    else if (k === "ladder") { for (let i = 0; i <= (pr.n || 6); i++) mk(g, "path", { d: `M${x + i * 22} ${y - 16}v32`, stroke: C.leg, "stroke-width": 2 }); mk(g, "path", { d: `M${x} ${y - 16}h${(pr.n || 6) * 22}M${x} ${y + 16}h${(pr.n || 6) * 22}`, stroke: C.leg, "stroke-width": 2 }); }
    else if (k === "tape") mk(g, "path", { d: `M${pr.x1} ${y}H${pr.x2}`, stroke: C.leg, "stroke-width": 3 });
    else if (k === "wallH") mk(g, "rect", { x: 20, y: y - 8, width: 200, height: 8, fill: C.wall, rx: 2 });
    else if (k === "basket") mk(g, "rect", { x: x - 12, y: y - 9, width: 24, height: 18, rx: 3, fill: "none", stroke: C.korb, "stroke-width": 3 });
    else if (k === "goalV") { const d = pr.flip ? -1 : 1; mk(g, "path", { d: `M${x + 10 * d} ${y - 24}H${x}V${y + 24}H${x + 10 * d}`, fill: "none", stroke: C.goal, "stroke-width": 3 }); }
    else if (k === "dash") mk(g, "path", { d: `M20 ${y}H220`, stroke: C.line, "stroke-width": 1.5, "stroke-dasharray": "4 5" });
    else if (k === "label") { const t = mk(g, "text", { x, y, "text-anchor": "middle", "font-size": 14, "font-weight": 900, fill: C.ink }); t.textContent = pr.txt; }
    else if (k === "legs") { mk(g, "circle", { cx: x, cy: y, r: 9, fill: C.red, stroke: C.ink, "stroke-width": 2 }); mk(g, "ellipse", { cx: x, cy: y - 14, rx: 3, ry: 4.5, fill: C.ink }); mk(g, "ellipse", { cx: x, cy: y + 14, rx: 3, ry: 4.5, fill: C.ink }); }
    else if (k === "dim") { mk(g, "path", { d: `M${pr.x1} ${pr.y1}H${pr.x2}M${pr.x1} ${pr.y1 - 4}v8M${pr.x2} ${pr.y1 - 4}v8`, stroke: C.line, "stroke-width": 1.5 }); const t = mk(g, "text", { x: (pr.x1 + pr.x2) / 2, y: pr.y1 + 14, "text-anchor": "middle", "font-size": 12, "font-weight": 800, fill: C.ink }); t.textContent = pr.txt; }
  }
  function rot(px, py, cx, cy, a) { if (!a) return [px, py]; const r = a * Math.PI / 180, c = Math.cos(r), s = Math.sin(r); return [cx + (px - cx) * c - (py - cy) * s, cy + (px - cx) * s + (py - cy) * c]; }

  let RUN = [];
  function stopAll() { RUN.forEach(r => r.stop = true); RUN = []; }
  function has(id) { return !!MAP[id]; }
  const entries = id => { const m = MAP[id]; if (!m) return []; return Array.isArray(m[0]) ? m : [m]; };
  function views(id) { return entries(id).length; }
  function build(id, v) { const es = entries(id); if (!es.length) return null; const m = es[(v || 0) % es.length]; const lib = m[0] === "S" ? S : m[0] === "F" ? F : T; return lib[m[1]](m[2] || {}); }
  function caption(svg) {
    const g = mk(svg, "g", {}); mk(g, "rect", { x: 4, y: 184, width: W - 8, height: 20, rx: 8, fill: "rgba(0,0,0,.38)" });
    const t = mk(g, "text", { x: W / 2, y: 198, "text-anchor": "middle", "font-size": 11.5, "font-weight": 800, fill: C.ink }); let cur = null;
    return (spec, u) => { if (!spec.cap) { g.setAttribute("opacity", 0); return; } let c = spec.cap[0][1]; spec.cap.forEach(x => { if (u >= x[0]) c = x[1]; });
      if (c !== cur) { cur = c; t.textContent = c; if (c.length > 40) { t.setAttribute("textLength", W - 20); t.setAttribute("lengthAdjust", "spacingAndGlyphs"); } else t.removeAttribute("textLength"); } };
  }
  const SHOE = "M0 -11C5 -11 6 -4 5.5 2C5 8 3.5 11 0 11C-3.5 11 -5 8 -5.5 2C-6 -4 -5 -11 0 -11Z";

  function mount(host, id, opt) {
    opt = opt || {};
    const spec = build(id, opt.view); if (!spec) return null;
    const svg = mk(host, "svg", { viewBox: `0 0 ${W} ${H}`, role: "img", "aria-label": "Animation der Übung" });
    svg.style.cssText = "width:100%;height:100%;display:block";
    const jersey = opt.color || C.ink;
    const st = { stop: false, speed: 1, at: opt.at }; RUN.push(st);
    if (spec.v === "side") {
      mk(svg, "path", { d: `M6 ${GY}H${W - 6}`, stroke: "#9ef01a", "stroke-width": 3, "stroke-linecap": "round", opacity: .8 });
      const pg = mk(svg, "g", {}); (spec.props || []).forEach(p => sideProp(pg, p));
      const rope = spec.rope ? mk(svg, "path", { fill: "none", stroke: C.cup, "stroke-width": 2.5 }) : null;
      const figs = spec.frames[0].f.map((_, i) => {
        const g = mk(svg, "g", { "stroke-linecap": "round", "stroke-linejoin": "round", fill: "none" });
        const o = { armL: mk(g, "polyline", { stroke: C.ink, "stroke-width": 3.5, opacity: .6 }), legL: mk(g, "polyline", { stroke: C.ink, "stroke-width": 4.5, opacity: .7 }), shoeL: mk(g, "line", { stroke: C.ink, "stroke-width": 6, opacity: .7 }),
          neck: mk(g, "line", { stroke: C.ink, "stroke-width": 3 }), body: mk(g, "line", { stroke: i ? "#9fb8a8" : jersey, "stroke-width": 9 }), shorts: mk(g, "line", { stroke: "#0b1f12", "stroke-width": 9 }),
          legR: mk(g, "polyline", { stroke: i ? C.ink : C.leg, "stroke-width": 5 }), shoeR: mk(g, "line", { stroke: i ? C.ink : C.leg, "stroke-width": 7 }),
          armR: mk(g, "polyline", { stroke: C.ink, "stroke-width": 3.5 }), head: mk(g, "circle", { r: 8.5, fill: "#0a4d27", stroke: C.ink, "stroke-width": 3 }),
          nose: spec.front ? null : mk(g, "circle", { r: 2, fill: C.ink, stroke: "none" }), eye: spec.eyes && !i ? mk(g, "path", { stroke: C.ink, "stroke-width": 2 }) : null };
        if (spec.front) { o.eyeL = mk(g, "circle", { r: 1.5, fill: C.ink, stroke: "none" }); o.eyeR = mk(g, "circle", { r: 1.5, fill: C.ink, stroke: "none" }); }
        return o;
      });
      const isBalloon = spec.ball === "balloon";
      const ball = mk(svg, "circle", { r: isBalloon ? 11 : 7, fill: isBalloon ? C.balloon : "#fff", stroke: "#0b1f12", "stroke-width": 2 });
      const fl = spec.flash ? mk(svg, "rect", { x: 0, y: 0, width: W, height: 180, fill: "#fff", opacity: 0 }) : null;
      const capF = caption(svg);
      const draw = (fr, u) => {
        capF(spec, u);
        fr.f.forEach((a, i) => {
          const F = figs[i]; if (!F) return; const r = a[18], px = a[4], py = a[5];
          const P = k => { const j = J.indexOf(k); return rot(a[j * 2], a[j * 2 + 1], px, py, r); };
          const h = P("h"), s = P("s"), p = P("p"), kL = P("kL"), fL = P("fL"), kR = P("kR"), fR = P("fR"), hL = P("hL"), hR = P("hR");
          const d = a[19] || 1, rr = v => rot(v[0], v[1], 0, 0, r);
          const toe = (f, side) => { const v = spec.front ? [side * 6, 0] : rr([d * 9, 0]); return [f[0] + v[0], f[1] + v[1]]; };
          const elb = (h2, side) => { const m = [(s[0] + h2[0]) / 2, (s[1] + h2[1]) / 2], v = spec.front ? [side * 4, 1] : rr([-d * 4, 2]); return [m[0] + v[0], m[1] + v[1]]; };
          const tL = toe(fL, -1), tR = toe(fR, 1), eL = elb(hL, -1), eR = elb(hR, 1);
          const dir = [h[0] - s[0], h[1] - s[1]], dl = Math.hypot(dir[0], dir[1]) || 1, nk = [h[0] - dir[0] / dl * 8, h[1] - dir[1] / dl * 8];
          const pv = [p[0] - s[0], p[1] - s[1]], pl = Math.hypot(pv[0], pv[1]) || 1, hip0 = [p[0] - pv[0] / pl * 6, p[1] - pv[1] / pl * 6], hip1 = [p[0] + pv[0] / pl * 3, p[1] + pv[1] / pl * 3];
          const L2 = (el, a2, b2) => { el.setAttribute("x1", a2[0]); el.setAttribute("y1", a2[1]); el.setAttribute("x2", b2[0]); el.setAttribute("y2", b2[1]); };
          F.head.setAttribute("cx", h[0]); F.head.setAttribute("cy", h[1]);
          L2(F.neck, nk, s); L2(F.body, s, hip0); L2(F.shorts, hip0, hip1);
          F.armL.setAttribute("points", `${s[0]},${s[1]} ${eL[0]},${eL[1]} ${hL[0]},${hL[1]}`);
          F.armR.setAttribute("points", `${s[0]},${s[1]} ${eR[0]},${eR[1]} ${hR[0]},${hR[1]}`);
          F.legL.setAttribute("points", `${p[0]},${p[1]} ${kL[0]},${kL[1]} ${fL[0]},${fL[1]}`);
          F.legR.setAttribute("points", `${p[0]},${p[1]} ${kR[0]},${kR[1]} ${fR[0]},${fR[1]}`);
          L2(F.shoeL, [fL[0] - (tL[0] - fL[0]) * .3, fL[1] - (tL[1] - fL[1]) * .3], tL); L2(F.shoeR, [fR[0] - (tR[0] - fR[0]) * .3, fR[1] - (tR[1] - fR[1]) * .3], tR);
          if (F.nose) { const nv = rr([d * 8, 1]); F.nose.setAttribute("cx", h[0] + nv[0]); F.nose.setAttribute("cy", h[1] + nv[1]); }
          if (F.eyeL) { F.eyeL.setAttribute("cx", h[0] - 3); F.eyeL.setAttribute("cy", h[1] - 1); F.eyeR.setAttribute("cx", h[0] + 3); F.eyeR.setAttribute("cy", h[1] - 1); }
          if (F.eye) F.eye.setAttribute("d", `M${h[0] - 4} ${h[1] - 1}h8`);
          if (rope && i === 0) { const ph = Math.cos(u * Math.PI * 2), cy = (hL[1] + hR[1]) / 2 + ph * 70 - 8, front = Math.sin(u * Math.PI * 2) > 0; rope.setAttribute("d", `M${hL[0]} ${hL[1]}Q${(hL[0] + hR[0]) / 2} ${Math.min(cy, GY + 50)} ${hR[0]} ${hR[1]}`); rope.setAttribute("opacity", front ? 1 : .45); }
        });
        if (fr.b) { ball.setAttribute("cx", fr.b[0]); ball.setAttribute("cy", fr.b[1]); ball.setAttribute("opacity", 1); } else ball.setAttribute("opacity", 0);
        if (fl) fl.setAttribute("opacity", u > spec.flash[0] && u < spec.flash[1] ? .18 : 0);
      };
      loop(spec, st, draw);
    } else if (spec.v === "foot") {
      mk(svg, "rect", { x: 4, y: 14, width: W - 8, height: 164, rx: 10, fill: "rgba(255,255,255,.05)", stroke: "rgba(158,240,26,.6)", "stroke-width": 2 });
      if (spec.wall) mk(svg, "rect", { x: 20, y: 16, width: 200, height: 9, rx: 2, fill: C.wall });
      const zoom = mk(svg, "g", { transform: "translate(120 96) scale(1.6) translate(-118 -118)" });
      if (spec.opp) { mk(zoom, "circle", { cx: spec.opp[0], cy: spec.opp[1], r: 8, fill: C.red, stroke: C.ink, "stroke-width": 1.5 }); const t = mk(zoom, "text", { x: spec.opp[0] + 14, y: spec.opp[1] + 3, "font-size": 8, "font-weight": 800, fill: C.ink }); t.textContent = "Gegner"; }
      if (spec.mate) { mk(zoom, "circle", { cx: spec.mate[0], cy: spec.mate[1], r: 8, fill: "#9fb8a8", stroke: C.ink, "stroke-width": 1.5 }); const t2 = mk(zoom, "text", { x: spec.mate[0] - 6, y: spec.mate[1] + 18, "font-size": 7, "font-weight": 800, fill: C.ink }); t2.textContent = "Mitspieler"; }
      if (spec.cupAt) mk(zoom, "circle", { cx: spec.cupAt[0], cy: spec.cupAt[1], r: 5, fill: C.cup });
      if (spec.look) mk(zoom, "circle", { cx: 120, cy: 78, r: 4, fill: C.red });
      const tr = []; for (let i = 0; i <= 120; i++) { const u = i / 120, q = interp(spec, u); if ((q.o == null ? 1 : q.o) > .5 && q.B) tr.push(q.B); }
      mk(zoom, "polyline", { points: tr.map(q => q.map(v => v.toFixed(1)).join(",")).join(" "), fill: "none", stroke: C.path, "stroke-width": 1.4, "stroke-dasharray": "2.5 3" });
      const all = mk(zoom, "g", {});
      const shadows = [0, 1].map(() => mk(all, "ellipse", { rx: 7, ry: 11, fill: "#000", opacity: 0 }));
      const ballG = mk(all, "g", {}); mk(ballG, "circle", { r: 7.5, fill: "#fff", stroke: "#0b1f12", "stroke-width": 2 }); const pent = mk(ballG, "path", { d: "M0 -3.2L3 -1 1.9 2.6H-1.9L-3 -1Z", fill: "#0b1f12" });
      const ring = mk(all, "circle", { r: 13, fill: "none", stroke: C.leg, "stroke-width": 3, opacity: 0 });
      const shoe = (col, inside) => { const g = mk(all, "g", {}); mk(g, "path", { d: SHOE, fill: col, stroke: "#0b1f12", "stroke-width": 1.5 }); mk(g, "rect", { x: inside < 0 ? -5.6 : 3.4, y: -4, width: 2.2, height: 9, rx: 1, fill: C.red }); mk(g, "path", { d: "M-2 -6h4M-2 -3h4", stroke: "#0b1f12", "stroke-width": 1.2 }); const t = mk(g, "text", { x: 0, y: 7, "text-anchor": "middle", "font-size": 7, "font-weight": 900, fill: "#0b1f12" }); t.textContent = col === C.leg ? "R" : "L"; return g; };
      const sL = shoe(C.ink, 1), sR = shoe(C.leg, -1);
      const bodyG = mk(all, "g", { fill: "none", stroke: C.ink, "stroke-width": 1.6, opacity: .5 }); mk(bodyG, "ellipse", { rx: 17, ry: 6, stroke: jersey === C.ink ? C.ink : jersey, "stroke-width": 2.2 }); mk(bodyG, "circle", { r: 6 }); mk(bodyG, "path", { d: "M-3 -7L0 -11 3 -7", "stroke-width": 2 });
      const capF = caption(svg); let lastB = null, spin = 0;
      const draw = (q, u) => {
        capF(spec, u);
        all.setAttribute("opacity", q.o == null ? 1 : Math.max(0, Math.min(1, q.o)));
        [[sL, q.L, shadows[0]], [sR, q.R, shadows[1]]].forEach(([g, f, sh]) => { const sc = 1 + .22 * f[3]; g.setAttribute("transform", `translate(${f[0]} ${f[1]}) rotate(${f[2]}) scale(${sc})`); sh.setAttribute("transform", `translate(${f[0] + 3 * f[3]} ${f[1] + 5 * f[3]}) rotate(${f[2]})`); sh.setAttribute("opacity", .28 * f[3]); });
        if (lastB) spin += Math.hypot(q.B[0] - lastB[0], q.B[1] - lastB[1]) * 12; lastB = q.B;
        ballG.setAttribute("transform", `translate(${q.B[0]} ${q.B[1]})`); pent.setAttribute("transform", `rotate(${spin})`);
        ring.setAttribute("cx", q.B[0]); ring.setAttribute("cy", q.B[1]);
        let hit = 0; (spec.hits || []).forEach(h => { const dd = Math.abs(u - h); if (dd < .06) hit = Math.max(hit, 1 - dd / .06); }); ring.setAttribute("opacity", hit);
        const b = q.body; bodyG.setAttribute("transform", `translate(${b[0]} ${b[1]}) rotate(${b[2]})`);
      };
      loop(spec, st, draw);
    } else {
      mk(svg, "rect", { x: 4, y: 14, width: W - 8, height: 142, rx: 10, fill: "rgba(255,255,255,.05)", stroke: "rgba(158,240,26,.6)", "stroke-width": 2 });
      const pg = mk(svg, "g", {}); (spec.props || []).forEach(p => topProp(pg, p));
      if (spec.trail) mk(svg, "polyline", { points: spec.trail.map(q => q.map(v => v.toFixed(1)).join(",")).join(" "), fill: "none", stroke: C.path, "stroke-width": 2, "stroke-dasharray": "3 5" });
      const feet = spec.feet ? spec.feet.map((q, i) => mk(svg, "ellipse", { cx: q[0], cy: q[1], rx: 4, ry: 2.6, fill: i % 2 ? C.leg : C.ink, opacity: 0 })) : null;
      const n = spec.frames[0].P.length;
      const pl = []; for (let i = 0; i < n; i++) { const g = mk(svg, "g", {}); pl.push({ c: mk(g, "circle", { r: 8, fill: i ? "#9fb8a8" : jersey, stroke: C.ink, "stroke-width": 2.5 }), d: mk(g, "circle", { r: 2.5, fill: C.ink }) }); }
      const ball = mk(svg, "circle", { r: 4.5, fill: "#fff", stroke: "#0b1f12", "stroke-width": 1.5 });
      const wtxt = spec.whistle ? mk(svg, "text", { x: W / 2, y: 34, "text-anchor": "middle", "font-size": 14, "font-weight": 900, fill: C.leg, opacity: 0 }) : null; if (wtxt) wtxt.textContent = "PFIFF!";
      let last = null; const capT = caption(svg);
      const draw = (fr, u) => {
        capT(spec, u);
        fr.P.forEach((q, i) => { const o = pl[i]; o.c.setAttribute("cx", q[0]); o.c.setAttribute("cy", q[1]);
          let dx = fr.d ? fr.d[0] : 0, dy = fr.d ? fr.d[1] : 0; if (!fr.d && i === 0 && last) { dx = q[0] - last[0]; dy = q[1] - last[1]; } const L = Math.hypot(dx, dy) || 1; if (Math.hypot(dx, dy) > .01 || fr.d) { o.d.setAttribute("cx", q[0] + dx / L * 5); o.d.setAttribute("cy", q[1] + dy / L * 5); } });
        last = fr.P[0];
        if (fr.b) { ball.setAttribute("cx", fr.b[0]); ball.setAttribute("cy", fr.b[1]); ball.setAttribute("opacity", 1); } else ball.setAttribute("opacity", 0);
        if (feet) { const k = Math.floor(u * (feet.length + 3)); feet.forEach((f, i) => f.setAttribute("opacity", i <= k && i > k - 4 ? 1 - (k - i) * .22 : 0)); }
        if (wtxt) wtxt.setAttribute("opacity", (spec.whistle === 1 ? u > .32 && u < .5 : (u % .5) > .3 && (u % .5) < .42) ? 1 : 0);
      };
      loop(spec, st, draw);
    }
    return st;
  }
  function interp(spec, u) {
    const fr = spec.frames; let i = 0; while (i < fr.length - 1 && fr[i + 1].t <= u) i++;
    const a = fr[i], b = fr[i + 1] || fr[0], span = ((b.t > a.t ? b.t : 1) - a.t) || 1;
    let k = Math.min(1, Math.max(0, (u - a.t) / span)); if (!a.lin) k = .5 - .5 * Math.cos(Math.PI * k);
    const mixArr = (x, y) => x.map((v, j) => lerp(v, y[j], k));
    const out = { b: a.b && b.b ? mixArr(a.b, b.b) : (k < .5 ? a.b : b.b) };
    if (a.f) out.f = a.f.map((p, j) => mixArr(p, (b.f && b.f[j]) || p));
    if (a.P) out.P = a.P.map((p, j) => mixArr(p, (b.P && b.P[j]) || p));
    if (a.d) out.d = k < .5 ? a.d : (b.d || a.d);
    ["L", "R", "B", "body"].forEach(n => { if (a[n]) out[n] = mixArr(a[n], (b[n]) || a[n]); });
    if (a.o != null) out.o = lerp(a.o, b.o == null ? 1 : b.o, k);
    return out;
  }
  const reduce = () => { try { return matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) { return false; } };
  function loop(spec, st, draw) {
    if (st.at != null) { draw(interp(spec, st.at), st.at); return; }
    let t0 = null, acc = 0;
    const step = ms => {
      if (st.stop) return;
      if (t0 == null) t0 = ms; acc += (ms - t0) / 1000 * st.speed; t0 = ms;
      const u = reduce() ? .3 : (acc / spec.dur) % 1;
      draw(interp(spec, u), u);
      if (!reduce()) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }
  window.AKA_ANIM = { mount, stopAll, has, views, ids: () => Object.keys(MAP) };
})();
