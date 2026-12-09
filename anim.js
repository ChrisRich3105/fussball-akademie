/* Erklär-Animationen der Fußball-Akademie.
   Zwei Ansichten: "side" (Strichmännchen von der Seite) und "top" (Aufbau und Laufweg von oben).
   Jede Übung bekommt über die Tabelle MAP eine Vorlage mit Einstellungen. */
(function () {
  "use strict";
  const NS = "http://www.w3.org/2000/svg";
  const W = 240, H = 186, GY = 150, BY = 143;
  const C = { ink: "#f4f8f2", leg: "#ffd60a", cup: "#ff9f1c", wall: "#9fb8a8", goal: "#ffffff", korb: "#c08a4e", line: "rgba(255,255,255,.55)", path: "rgba(255,214,10,.55)", balloon: "#ff7eb6", red: "#ff5a4e" };

  /* ---------- Skelett ---------- */
  const J = ["h", "s", "p", "kL", "fL", "kR", "fR", "hL", "hR"];
  const ST = { h: [0, -54], s: [0, -38], p: [0, 0], kL: [-3, 25], fL: [-6, 50], kR: [3, 25], fR: [6, 50], hL: [-14, -8], hR: [14, -8] };
  /* pose(x, overrides, yOffset, rotationDeg, dir) -> flaches Array */
  function pose(x, o, y, r, d) {
    d = d || 1; const a = [];
    J.forEach(k => { const v = (o && o[k]) || ST[k]; a.push(x + d * v[0], 100 + (y || 0) + v[1]); });
    a.push(r || 0); return a;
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
    return { v: "side", dur: 2.4, frames: fr, props: [{ k: tg, x: tx }].concat(o.props || []) };
  };
  S.wallpass = o => {
    const stop = o.stop, alt = o.alt;
    const fr = [
      { t: 0, f: [pose(70, KC)], b: [96, BY] },
      { t: .4, f: [pose(70)], b: [206, BY] },
      { t: .75, f: [pose(70, stop ? { kR: [16, 18], fR: [24, 36] } : {})], b: [94, BY] },
      { t: .88, f: [pose(70, alt ? { kL: [14, 20], fL: [28, 40] } : KB)], b: [94, BY] },
      { t: 1, f: [pose(70, KC)], b: [96, BY] }];
    return { v: "side", dur: o.hard ? 1.2 : 1.8, frames: fr, props: [{ k: "wall", x: 214 }, { k: "dist", x1: 70, x2: 212, txt: o.dist || "2 Schritte" }].concat(o.cross ? [{ k: "cross", x: 213, y: 128 }] : []) };
  };
  S.wallthrow = o => ({ v: "side", dur: 1.6, frames: [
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
    return { v: "side", front: k === "star", dur: 1.3, frames: [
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
      { t: 0, f: [pose(50)] }, { t: .45, f: [pose(170, a, -48)] }, { t: .55, f: [pose(170, {}, -48)] }, { t: 1, f: [pose(50)] }], props: [{ k: "stairs" }] };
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
  S.getup = o => ({ v: "side", dur: 2.6, props: o.whistle ? [{ k: "whistle" }] : [], frames: [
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
  T.dribbleShoot = o => {
    const pts = smooth([[20, 85], [60, 70], [100, 100], [140, 70], [170, 85]]);
    const fr = framesAlong(pts, { ball: true }).map(f => (f.t *= .7, f));
    fr.push({ t: .85, P: [[170, 85]], b: [222, 85] }, { t: 1, P: [[170, 85]], b: null });
    return { v: "top", dur: 5, props: [{ k: "cone", x: 60, y: 85 }, { k: "cone", x: 100, y: 85 }, { k: "cone", x: 140, y: 85 }, { k: "goalV", x: 226, y: 85, flip: 1 }], frames: fr, trail: pts };
  };
  T.turnsprint = o => ({ v: "top", dur: 2.6, props: [], whistle: 1, frames: [
    { t: 0, P: [[60, 85]], d: [-1, 0] }, { t: .35, P: [[60, 85]], d: [-1, 0] }, { t: .45, P: [[64, 85]], d: [1, 0] }, { t: .7, P: [[150, 85]], d: [1, 0] }, { t: .99, P: [[60, 85]], d: [-1, 0] }] });

  /* ---------- Zuordnung ---------- */
  const MAP = {
    b1: ["S", "tap"], b2: ["S", "tiktak"], b3: ["S", "roll"], b4: ["S", "drag"], b5: ["S", "juggle"], b6: ["T", "circle", { center: "ball", r: 18, dur: 2.4 }],
    b7: ["S", "roll"], b8: ["S", "tiktak", { one: 1 }], b9: ["S", "roll"], b10: ["S", "juggle", { bounce: 1 }], b11: ["S", "juggle", { part: "knie" }], b12: ["S", "drag"],
    b13: ["S", "tiktak", { move: 1 }], b14: ["S", "airstop"], b15: ["S", "juggle"], b16: ["S", "drag", { heel: 1 }], b17: ["T", "circle", { ballOrbit: 1, r: 14, dur: 2 }],
    b18: ["S", "tiktak", { look: 1 }], b19: ["S", "juggle", { mix: 1 }],
    d1: ["T", "slalom"], d2: ["T", "wander", { light: 1 }], d3: ["T", "eight"], d4: ["S", "tiktak", { step: 1 }], d5: ["T", "visit", { cone: 1, cups: [[60, 45], [110, 115], [160, 50], [200, 115], [140, 85], [80, 90]] }],
    d6: ["T", "straight", { ball: 1, turn: 1, label: "15 Schritte" }], d7: ["T", "visit"], d8: ["T", "partner", { kind: "mirror", ball: 1 }], d9: ["T", "tunnel"], d10: ["T", "slalom"],
    d11: ["T", "circle", { r: 30 }], d12: ["T", "slalom", { dur: 8 }], d13: ["T", "square"], d14: ["S", "drag", { heel: 1 }], d15: ["S", "tiktak", { step: 1 }],
    d16: ["T", "wander", { whistle: 1 }], d17: ["T", "partner", { kind: "chase", ball: 1 }], d18: ["T", "shuttle", { xs: [20, 60, 20, 100, 20, 140, 20, 180, 20], ball: 1, dur: 9 }],
    d19: ["T", "wander", { whistle: 1 }], d20: ["T", "partner", { kind: "oneone" }],
    p1: ["S", "wallpass"], p2: ["S", "shoot", { target: "gate" }], p3: ["S", "wallpass", { stop: 1 }], p4: ["S", "wallpass", { cross: 1 }], p5: ["T", "partner", { kind: "run" }],
    p6: ["S", "shoot", { target: "zone", lob: 1 }], p7: ["T", "partner", { kind: "pass" }], p8: ["S", "wallpass", { hard: 1 }], p9: ["S", "wallpass", { alt: 1 }], p10: ["S", "shoot", { target: "stuhl" }],
    p11: ["T", "bank"], p12: ["S", "wallpass"], p13: ["S", "wallpass", { stop: 1 }], p14: ["T", "partner", { kind: "passrun" }], p15: ["T", "partner", { kind: "shortlong" }],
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
    c14: ["S", "somersault"], c15: ["T", "ladder", { line: 1 }], c16: ["T", "partner", { kind: "mirror" }], c17: ["S", "jack", { clap: 1 }], c18: ["S", "bounce"], c19: ["S", "rope", { cross: 1 }], c20: ["S", "tap", { one: 1 }],
    t1: ["S", "wallthrow"], t2: ["S", "catch", { kind: "stance" }], t3: ["S", "catch", { kind: "fall" }], t4: ["S", "catch", { kind: "drop" }], t5: ["S", "catch", { kind: "save" }], t6: ["S", "catch", { kind: "dive" }],
    t7: ["S", "catch", { kind: "around" }], t8: ["S", "catch", { kind: "lying" }], t9: ["S", "catch", { kind: "kneel" }], t10: ["S", "catch", { kind: "high" }], t11: ["S", "catch", { kind: "ground", wall: 1 }],
    t12: ["S", "catch", { kind: "bowl" }], t13: ["S", "catch", { kind: "punt" }], t14: ["T", "partner", { kind: "sidestep" }], t15: ["S", "catch"], t16: ["S", "wallthrow"], t17: ["S", "getup"], t18: ["S", "catch", { kind: "fist" }],
    t19: ["T", "partner", { kind: "rushout" }],
    h1: ["S", "head"], h2: ["S", "juggle", { mix: 1, balloon: 1 }], h3: ["S", "head", { kind: "partner" }], h4: ["S", "head", { kind: "self" }], h5: ["S", "head", { kind: "kneel" }], h6: ["S", "head", { kind: "target" }],
    h7: ["S", "head", { kind: "jump" }], h8: ["S", "head", { kind: "chest" }], h9: ["S", "head", { kind: "net" }], h10: ["S", "head", { kind: "wall" }], h11: ["S", "head", { kind: "goal", soft: 1 }], h12: ["S", "head", { kind: "dive" }],
    a1: ["S", "seq", { parts: [["jack"], ["jump"], ["run", { kind: "climb" }], ["run"]] }], a2: ["S", "run", { kind: "knee" }], a3: ["S", "run", { kind: "stairs" }], a4: ["S", "jack"],
    a5: ["T", "wander", { dur: 9 }], a6: ["S", "rope"], a7: ["T", "wander", { ball: false, pts: [[40, 50], [200, 50], [200, 120], [40, 120]] }], a8: ["T", "wander", { ball: false, dur: 6 }],
    a9: ["T", "shuttle", { xs: [40, 200, 40, 200, 40], label: "15 Schritte", dur: 5 }], a10: ["T", "wander", { dur: 9 }],
    T1: ["T", "straight", { label: "10 m" }], T2: ["T", "shuttle", { xs: [40, 200, 40, 200, 40], lines: 1, label: "5 m" }], T3: ["S", "jump", { kind: "long" }],
    T4: ["T", "slalom", { n: 6, gap: 28, label: "1 m" }], T5: ["T", "straight", { ball: 1, turn: 1, label: "10 m" }], T6: ["S", "juggle"], T7: ["S", "tap"],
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
    else if (k === "stairs") { let d = `M40 ${GY}`; for (let i = 0; i < 6; i++) d += `H${80 + i * 18}v-8`; d += `H230`; mk(g, "path", { d, fill: "none", stroke: C.wall, "stroke-width": 4 }); }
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
    else if (k === "dim") { mk(g, "path", { d: `M${pr.x1} ${pr.y1}H${pr.x2}M${pr.x1} ${pr.y1 - 4}v8M${pr.x2} ${pr.y1 - 4}v8`, stroke: C.line, "stroke-width": 1.5 }); const t = mk(g, "text", { x: (pr.x1 + pr.x2) / 2, y: pr.y1 + 14, "text-anchor": "middle", "font-size": 12, "font-weight": 800, fill: C.ink }); t.textContent = pr.txt; }
  }
  function rot(px, py, cx, cy, a) { if (!a) return [px, py]; const r = a * Math.PI / 180, c = Math.cos(r), s = Math.sin(r); return [cx + (px - cx) * c - (py - cy) * s, cy + (px - cx) * s + (py - cy) * c]; }

  let RUN = [];
  function stopAll() { RUN.forEach(r => r.stop = true); RUN = []; }
  function has(id) { return !!MAP[id]; }
  function build(id) { const m = MAP[id]; if (!m) return null; const lib = m[0] === "S" ? S : T; return lib[m[1]](m[2] || {}); }

  function mount(host, id, opt) {
    opt = opt || {};
    const spec = build(id); if (!spec) return null;
    const svg = mk(host, "svg", { viewBox: `0 0 ${W} ${H}`, role: "img", "aria-label": "Animation der Übung" });
    svg.style.cssText = "width:100%;height:100%;display:block";
    const jersey = opt.color || C.ink;
    const st = { stop: false, speed: 1 }; RUN.push(st);
    if (spec.v === "side") {
      mk(svg, "path", { d: `M6 ${GY}H${W - 6}`, stroke: "#9ef01a", "stroke-width": 3, "stroke-linecap": "round", opacity: .8 });
      const pg = mk(svg, "g", {}); (spec.props || []).forEach(p => sideProp(pg, p));
      const rope = spec.rope ? mk(svg, "path", { fill: "none", stroke: C.cup, "stroke-width": 2.5 }) : null;
      const figs = spec.frames[0].f.map((_, i) => {
        const g = mk(svg, "g", { "stroke-linecap": "round", "stroke-linejoin": "round", fill: "none" });
        return { legL: mk(g, "polyline", { stroke: C.ink, "stroke-width": 4, opacity: .75 }), body: mk(g, "line", { stroke: i ? C.ink : jersey, "stroke-width": 6 }),
          armL: mk(g, "line", { stroke: C.ink, "stroke-width": 3.5, opacity: .75 }), armR: mk(g, "line", { stroke: C.ink, "stroke-width": 3.5 }),
          legR: mk(g, "polyline", { stroke: i ? C.ink : C.leg, "stroke-width": 4.5 }), head: mk(g, "circle", { r: 8.5, fill: "#0a4d27", stroke: C.ink, "stroke-width": 3 }),
          eye: spec.eyes && !i ? mk(g, "path", { stroke: C.ink, "stroke-width": 2 }) : null };
      });
      const isBalloon = spec.ball === "balloon";
      const ball = mk(svg, "circle", { r: isBalloon ? 11 : 7, fill: isBalloon ? C.balloon : "#fff", stroke: "#0b1f12", "stroke-width": 2 });
      const fl = spec.flash ? mk(svg, "rect", { x: 0, y: 0, width: W, height: H, fill: "#fff", opacity: 0 }) : null;
      const draw = (fr, u) => {
        fr.f.forEach((a, i) => {
          const F = figs[i]; if (!F) return; const r = a[18], px = a[4], py = a[5];
          const P = k => { const j = J.indexOf(k); return rot(a[j * 2], a[j * 2 + 1], px, py, r); };
          const h = P("h"), s = P("s"), p = P("p"), kL = P("kL"), fL = P("fL"), kR = P("kR"), fR = P("fR"), hL = P("hL"), hR = P("hR");
          F.head.setAttribute("cx", h[0]); F.head.setAttribute("cy", h[1]);
          F.body.setAttribute("x1", s[0]); F.body.setAttribute("y1", s[1]); F.body.setAttribute("x2", p[0]); F.body.setAttribute("y2", p[1]);
          F.armL.setAttribute("x1", s[0]); F.armL.setAttribute("y1", s[1]); F.armL.setAttribute("x2", hL[0]); F.armL.setAttribute("y2", hL[1]);
          F.armR.setAttribute("x1", s[0]); F.armR.setAttribute("y1", s[1]); F.armR.setAttribute("x2", hR[0]); F.armR.setAttribute("y2", hR[1]);
          F.legL.setAttribute("points", `${p[0]},${p[1]} ${kL[0]},${kL[1]} ${fL[0]},${fL[1]}`);
          F.legR.setAttribute("points", `${p[0]},${p[1]} ${kR[0]},${kR[1]} ${fR[0]},${fR[1]}`);
          if (F.eye) F.eye.setAttribute("d", `M${h[0] - 4} ${h[1] - 1}h8`);
          if (rope && i === 0) { const ph = Math.cos(u * Math.PI * 2), cy = (hL[1] + hR[1]) / 2 + ph * 70 - 8, front = Math.sin(u * Math.PI * 2) > 0; rope.setAttribute("d", `M${hL[0]} ${hL[1]}Q${(hL[0] + hR[0]) / 2} ${Math.min(cy, GY + 50)} ${hR[0]} ${hR[1]}`); rope.setAttribute("opacity", front ? 1 : .45); }
        });
        if (fr.b) { ball.setAttribute("cx", fr.b[0]); ball.setAttribute("cy", fr.b[1]); ball.setAttribute("opacity", 1); } else ball.setAttribute("opacity", 0);
        if (fl) fl.setAttribute("opacity", u > spec.flash[0] && u < spec.flash[1] ? .18 : 0);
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
      let last = null;
      const draw = (fr, u) => {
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
    return out;
  }
  const reduce = () => { try { return matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) { return false; } };
  function loop(spec, st, draw) {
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
  window.AKA_ANIM = { mount, stopAll, has, ids: () => Object.keys(MAP) };
})();
