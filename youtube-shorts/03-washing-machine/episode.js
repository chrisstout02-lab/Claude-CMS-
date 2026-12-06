// Episode 3 — The (front-load) Washing Machine
// Coordinates: x = width, y = up, z = toward the viewer (door faces +z). Drum axis runs along z.
(function () {
const C = {
  cab: [236, 238, 241], tub: [74, 78, 86], drum: [200, 206, 214], lifter: [176, 182, 190], ring: [226, 229, 234],
  glass: [120, 170, 210], gasket: [62, 64, 70], dark: [40, 42, 46], pcb: [36, 120, 72], brass: [205, 165, 72],
  hose: [150, 154, 160], motor: [96, 102, 112], alu: [170, 176, 184], spring: [205, 210, 216], black: [28, 28, 30],
};
const CEN = [0, 1.25, 0];
let R;  // ramp helper captured from the engine

function drumAngle(t, T) {
  const base = t * 0.5, s2 = T.STEPS + T.STEP, s4 = T.STEPS + 3 * T.STEP;
  if (t >= s2 && t < s2 + T.STEP) return base + 1.3 * Math.sin((t - s2) * 3.0) * R(s2, s2 + 0.5, t);
  if (t >= s4 && t < s4 + T.STEP) { const u = t - s4; return base + (u < 1.5 ? 14 * u * u / 3 : 14 * (u - 0.75)); }
  return base;
}
const spinAmt = (t, T) => { const s4 = T.STEPS + 3 * T.STEP; return R(s4 + 0.3, s4 + 1.5, t) * (1 - R(T.SUMMARY - 0.3, T.SUMMARY, t)); };

function build(t, E) {
  const { box, face, line, revolve, tube, pipe, circle, helix, add, off } = E;
  R = E.ramp;
  const T = E.T, ang = drumAngle(t, T), shake = 0.018 * spinAmt(t, T) * Math.sin(t * 47);
  const J = [shake, shake * 0.6, 0];

  // ---- cabinet (fades away as it comes apart) ----
  { const a = E.fade('cabinet', t);
    if (a > 0.01) {
      box('cabinet', -1, 0.08, -1.15, 1, 2.9, 1.15, C.cab, { gloss: .25, skip: ['+z'], alpha: a });
      const seg = 48, rh = 0.62, b = { r: 1, l: 1, t: 2.55 - 1.25, d: 1.25 - 0.08 };
      for (let j = 0; j < seg; j++) {
        const pts = [j, j + 1].map(k => { const th = k / seg * 2 * Math.PI, c = Math.cos(th), s = Math.sin(th);
          let m = 1e9; if (c > 1e-6) m = Math.min(m, b.r / c); if (c < -1e-6) m = Math.min(m, b.l / -c); if (s > 1e-6) m = Math.min(m, b.t / s); if (s < -1e-6) m = Math.min(m, b.d / -s);
          return [[rh * c, 1.25 + rh * s, 1.15], [m * c, 1.25 + m * s, 1.15]]; });
        face('cabinet', [pts[0][0], pts[0][1], pts[1][1], pts[1][0]], C.cab, { n: [0, 0, 1], gloss: .25, alpha: a });
      }
      line('cabinet', circle([0, 1.25, 1.152], 0.62, 'z', 48), [200, 204, 210], 0.02, { alpha: a });
      for (const x of [-0.85, 0.85]) for (const z of [-1.0, 1.0]) box('cabinet', x - 0.07, 0, z - 0.07, x + 0.07, 0.08, z + 0.07, C.dark, { alpha: a });
    } }

  // ---- outer tub ----
  { const c = add(add(CEN, off('tub', t)), J);
    revolve('tub', c, [[0.14, -0.95], [0.84, -0.9], [0.86, 0.45], [0.64, 0.62]], 30, C.tub, { axis: 'z', twoSided: true, capEnd: false, gloss: .25 });
    tube('tub', add(c, [-0.3, 0.83, -0.2]), add(c, [0.3, 0.83, -0.2]), 0.04, [60, 64, 72], {}, 8);
  }

  // ---- inner drum (perforated, with lifters) ----
  { const c = add(add(CEN, off('drum', t)), J);
    revolve('drum', c, [[0, -0.8], [0.76, -0.78], [0.76, 0.38], [0.52, 0.5]], 30, C.drum,
      { axis: 'z', twoSided: true, capStart: false, capEnd: false, gloss: .6, shine: 30, angle: ang, dotsOn: 1, dots: [2, 9] });
    for (let k = 0; k < 3; k++) {
      const a0 = ang + k * 2 * Math.PI / 3, P2 = (r, a, z) => add(c, [r * Math.cos(a), r * Math.sin(a), z]);
      for (const sgn of [-1, 1])
        face('drum', [P2(0.755, a0 + sgn * 0.14, -0.72), P2(0.755, a0 + sgn * 0.14, 0.32), P2(0.6, a0, 0.32), P2(0.6, a0, -0.72)], C.lifter, { gloss: .3 });
    }
    tube('drum', add(c, [0, 0, -0.8]), add(c, [0, 0, -1.08]), 0.05, [190, 194, 200], { gloss: .6 }, 10);
  }

  // ---- door + door seal (boot) ----
  { const c = add(CEN, off('door', t));
    revolve('door', c, [[0.44, 1.15], [0.62, 1.16], [0.64, 1.22], [0.56, 1.3], [0.44, 1.3]], 36, C.ring, { axis: 'z', capStart: false, capEnd: false, twoSided: true, gloss: .5 });
    revolve('door', c, [[0.44, 1.29], [0.42, 1.12], [0.3, 0.98], [0.0, 0.95]], 30, C.glass, { axis: 'z', capStart: false, twoSided: true, gloss: .9, shine: 50, alpha: 0.45 });
    revolve('door', c, [[0.64, 0.62], [0.71, 0.8], [0.62, 0.95], [0.66, 1.14]], 36, C.gasket, { axis: 'z', capStart: false, capEnd: false, twoSided: true, gloss: .2 });
    box('door', -0.74 + c[0], 0.0 + c[1] - 0.15, 1.18 + c[2], -0.62 + c[0], c[1] + 0.15, 1.27 + c[2], [180, 184, 190]);
  }

  // ---- control panel + control board ----
  { const o = off('control', t), X = p => add(p, o);
    box('control', -0.3 + o[0], 2.55 + o[1], 0.98 + o[2], 1.0 + o[0], 2.9 + o[1], 1.16 + o[2], C.ring, { gloss: .3 });
    box('control', 0.0 + o[0], 2.66 + o[1], 1.16 + o[2], 0.42 + o[0], 2.8 + o[1], 1.17 + o[2], [18, 34, 52], { emissive: true });
    line('control', [X([0.05, 2.73, 1.175]), X([0.22, 2.73, 1.175])], [80, 210, 255], 0.03);
    revolve('control', X([0.72, 2.72, 1.16]), [[0.1, 0], [0.1, 0.06], [0.08, 0.08]], 24, [205, 209, 215], { axis: 'z', gloss: .6 });
    for (let i = 0; i < 3; i++) box('control', -0.22 + i * 0.07 + o[0], 2.68 + o[1], 1.16 + o[2], -0.17 + i * 0.07 + o[0], 2.74 + o[1], 1.18 + o[2], [150, 156, 166]);
    box('control', 0.05 + o[0], 2.82 + o[1], 0.35 + o[2], 0.85 + o[0], 2.85 + o[1], 0.95 + o[2], C.pcb, { gloss: .3 });
    for (const [x, z, w] of [[0.2, 0.5, 0.12], [0.45, 0.7, 0.16], [0.65, 0.45, 0.1], [0.3, 0.8, 0.08]])
      box('control', x + o[0], 2.85 + o[1], z + o[2], x + w + o[0], 2.88 + o[1], z + w + o[2], C.dark);
    line('control', [X([0.1, 2.86, 0.6]), X([0.1, 2.87, 1.0]), X([0.2, 2.8, 1.0])], [230, 200, 60], 0.012);
  }

  // ---- water inlet valves + detergent drawer ----
  { const o = off('inlet', t), X = p => add(p, o);
    box('inlet', -0.95 + o[0], 2.45 + o[1], 0.25 + o[2], -0.35 + o[0], 2.85 + o[1], 1.16 + o[2], C.cab, { gloss: .3 });
    box('inlet', -0.8 + o[0], 2.6 + o[1], 1.16 + o[2], -0.5 + o[0], 2.66 + o[1], 1.19 + o[2], [160, 166, 176]);
    [[70, 140, 220], [235, 235, 235], [110, 200, 140]].forEach((col, i) =>
      box('inlet', -0.92 + i * 0.19 + o[0], 2.85 + o[1], 0.75 + o[2], -0.76 + i * 0.19 + o[0], 2.87 + o[1], 1.08 + o[2], col));
    pipe('inlet', [X([-0.65, 2.45, 0.5]), X([-0.55, 2.2, 0.45]), X([-0.45, 2.1, 0.35])], 0.07, [95, 99, 106], { gloss: .2 });
    box('inlet', 0.3 + o[0], 2.5 + o[1], -1.12 + o[2], 0.8 + o[0], 2.72 + o[1], -0.95 + o[2], C.dark, { gloss: .3 });
    for (const [x, col] of [[0.42, [210, 50, 50]], [0.68, [60, 120, 220]]]) {
      tube('inlet', X([x, 2.6, -1.12]), X([x, 2.6, -1.36]), 0.045, C.brass, { gloss: .5 });
      tube('inlet', X([x, 2.6, -1.22]), X([x, 2.6, -1.28]), 0.058, col, { gloss: .3 });
      pipe('inlet', [X([x, 2.72, -1.0]), X([x, 2.8, -0.3]), X([-0.6 + (x - 0.42) * 0.3, 2.82, 0.3])], 0.028, C.hose, { gloss: .3 }, 8);
    }
  }

  // ---- suspension: springs on top, dampers below ----
  { const o = add(off('springs', t), J);
    for (const sx of [-1, 1]) line('springs', helix(add([sx * 0.42, 2.1, -0.2], o), add([sx * 0.58, 2.86, -0.2], [0, off('springs', t)[1], 0]), 0.05, 10), C.spring, 0.014);
  }
  { const o = off('dampers', t);
    for (const sx of [-1, 1]) {
      const top = add([sx * 0.4, 0.5, 0.05], o), bot = add([sx * 0.68, 0.1, 0.05], o), mid = E.add(top, E.mul(E.sub(bot, top), 0.55));
      tube('dampers', add(top, J), mid, 0.055, C.black, { gloss: .3 }, 10);
      tube('dampers', mid, bot, 0.022, [200, 204, 210], { gloss: .6 }, 8);
    }
  }

  // ---- drive motor + belt + drum pulley ----
  { const o = off('motor', t), X = p => add(p, o), pc = add([0, 1.25, 0], o), mc = add([0.42, 0.42, 0], o);
    revolve('motor', pc, [[0.1, -1.14], [0.62, -1.14], [0.62, -1.02], [0.1, -1.02]], 36, C.alu, { axis: 'z', gloss: .5, angle: drumAngle(t, T) });
    for (let k = 0; k < 3; k++) { const a = drumAngle(t, T) + k * 2.094;
      line('motor', [add(pc, [0.12 * Math.cos(a), 0.12 * Math.sin(a), -1.145]), add(pc, [0.58 * Math.cos(a), 0.58 * Math.sin(a), -1.145])], [130, 136, 144], 0.03); }
    revolve('motor', mc, [[0.2, -0.95], [0.21, -0.9], [0.21, -0.55], [0.18, -0.5]], 24, C.motor, { axis: 'z', gloss: .35 });
    revolve('motor', mc, [[0.05, -1.12], [0.05, -0.95]], 12, [200, 204, 210], { axis: 'z', gloss: .6 });
    // belt: external tangents between the two pulleys
    const r1 = 0.63, r2 = 0.06, d = [mc[0] - pc[0], mc[1] - pc[1]], L = Math.hypot(d[0], d[1]), phi = Math.atan2(d[1], d[0]), beta = Math.acos((r1 - r2) / L), z = -1.08 + o[2];
    const pts = [];
    for (let k = 0; k <= 40; k++) { const a = phi + beta + (2 * Math.PI - 2 * beta) * k / 40; pts.push([pc[0] + r1 * Math.cos(a), pc[1] + r1 * Math.sin(a), z]); }
    for (let k = 0; k <= 8; k++) { const a = phi - beta + 2 * beta * k / 8; pts.push([mc[0] + r2 * Math.cos(a), mc[1] + r2 * Math.sin(a), z]); }
    pts.push(pts[0]);
    line('motor', pts, [26, 26, 28], 0.035, { bias: -0.3 });
  }

  // ---- drain pump + filter + hoses ----
  { const o = off('pump', t), X = p => add(p, o), pc = add([-0.55, 0.3, 0], o);
    revolve('pump', pc, [[0.13, 0.3], [0.15, 0.4], [0.15, 0.68], [0.12, 0.72]], 22, [60, 64, 72], { axis: 'z', gloss: .3 });
    revolve('pump', pc, [[0.1, 0.72], [0.1, 0.85], [0.085, 0.87]], 22, [236, 238, 240], { axis: 'z', gloss: .4 });
    box('pump', pc[0] - 0.09, pc[1] - 0.02, pc[2] + 0.87, pc[0] + 0.09, pc[1] + 0.02, pc[2] + 0.92, [200, 204, 210]);
    revolve('pump', pc, [[0.09, 0.05], [0.09, 0.3]], 16, C.motor, { axis: 'z', gloss: .3 });
    pipe('pump', [X([-0.05, 0.42, 0.15]), X([-0.3, 0.36, 0.45]), X([-0.45, 0.34, 0.5])], 0.05, C.hose, { gloss: .2 }, 10);
    pipe('pump', [X([-0.55, 0.3, 0.05]), X([-0.55, 0.22, -0.9]), X([-0.55, 0.6, -1.3]), X([-0.55, 1.9, -1.3])], 0.045, [110, 114, 120], { gloss: .2 }, 10);
  }
}

function overlay(g, t, E, S) {
  if (S.stepIdx < 0) return;
  const { at, ramp, T, flow, P, CAM } = E;
  const out = 1 - ramp(T.SUMMARY - 0.4, T.SUMMARY, t), st = i => T.STEPS + i * T.STEP;
  const A = i => out * (S.stepIdx === i ? ramp(st(i), st(i) + 0.6, t) * (1 - ramp(st(i) + T.STEP - 0.3, st(i) + T.STEP, t)) : 0);
  const BLUE = s => [79, 179, 255], DIRTY = s => [150, 175, 150];
  // 1. fill
  for (const x of [0.42, 0.68])
    flow(g, t, [at('inlet', t, [x, 2.6, -1.4]), at('inlet', t, [x, 2.6, -1.1]), at('inlet', t, [x, 2.8, -0.3]), at('inlet', t, [-0.6, 2.82, 0.3]),
      at('inlet', t, [-0.65, 2.45, 0.5]), at('tub', t, [-0.45, 2.1, 0.35]), at('drum', t, [0, 1.3, 0.3])], BLUE, A(0));
  if (A(0) > 0) { const p = P(at('inlet', t, [0.55, 2.6, -1.4])); g.save(); g.globalAlpha = A(0); E.tag(g, 'HOT + COLD IN', p[0] + 30, p[1] - 30, '#4fb3ff'); g.restore(); }
  // 2 & 4. drum motion cues
  const dc = P(at('drum', t, [0, 1.25, 0.5])), rr = 0.95 * CAM.f / dc[2];
  if (A(1) > 0) {
    g.save(); g.globalAlpha = A(1); g.strokeStyle = '#ffc857'; g.fillStyle = '#ffc857'; g.lineWidth = 8; g.lineCap = 'round';
    const dir = Math.cos((t - st(1)) * 3.0) > 0 ? 1 : -1;
    for (const base of [-0.6, Math.PI - 0.6]) {
      const a0 = base, a1 = base + 1.0 * dir; g.beginPath(); g.arc(dc[0], dc[1], rr, Math.min(a0, a1), Math.max(a0, a1)); g.stroke();
      const ae = dir > 0 ? a1 : a0 - 0, ex = dc[0] + rr * Math.cos(dir > 0 ? a1 : a1), ey = dc[1] + rr * Math.sin(a1);
      E.arrowHead(g, dc[0] + rr * Math.cos(a1 - dir * 0.15), dc[1] + rr * Math.sin(a1 - dir * 0.15), ex, ey, 30);
    }
    E.tag(g, 'BACK & FORTH', dc[0], dc[1] - rr - 30, '#ffc857', 'center'); g.restore();
  }
  if (A(3) > 0) {
    const sp = spinAmt(t, T);
    g.save(); g.globalAlpha = A(3);
    for (let i = 0; i < 26; i++) {
      const a = i * 2.39996 + t * 0.6, ph = (t * 1.6 + i * 0.137) % 1, r0 = rr * (0.95 + ph * 0.6);
      g.globalAlpha = A(3) * sp * (1 - ph); g.fillStyle = '#7fc9ff';
      g.beginPath(); g.arc(dc[0] + r0 * Math.cos(a), dc[1] + r0 * Math.sin(a), 7, 0, 7); g.fill();
    }
    g.globalAlpha = A(3) * sp; g.strokeStyle = 'rgba(255,255,255,0.6)'; g.lineWidth = 4;
    for (let k = 0; k < 4; k++) { const a = t * 9 + k * Math.PI / 2; g.beginPath(); g.arc(dc[0], dc[1], rr * 0.72, a, a + 0.9); g.stroke(); }
    g.globalAlpha = A(3); E.tag(g, 'UP TO ~1,200 RPM', dc[0], dc[1] - rr - 30, '#7fc9ff', 'center', 36); g.restore();
  }
  // 3. drain
  flow(g, t, [at('tub', t, [0, 0.42, 0.15]), at('pump', t, [-0.3, 0.36, 0.45]), at('pump', t, [-0.55, 0.3, 0.5]), at('pump', t, [-0.55, 0.3, 0.05]),
    at('pump', t, [-0.55, 0.22, -0.9]), at('pump', t, [-0.55, 0.6, -1.3]), at('pump', t, [-0.55, 1.9, -1.3])], DIRTY, A(2));
  if (A(2) > 0) { const p = P(at('pump', t, [-0.55, 1.9, -1.3])); g.save(); g.globalAlpha = A(2); E.tag(g, 'TO DRAIN ↑', p[0] + 24, p[1], '#a8c8a0'); g.restore(); }
}

window.EPISODE = {
  number: 3, title: 'The Washing Machine', subtitle: 'front-load style', next: 'the water heater',
  hook: ["What's inside your", 'washing machine?'],
  comps: {
    cabinet: { off: [0, 0, 0], dIn: 0.9 }, tub: {}, dampers: {},
    drum: { off: [0, 0.5, 1.5], dOut: 0.6, dIn: 0.4 }, door: { off: [0, 1.0, 2.2], dOut: 0.3, dIn: 0.6 },
    control: { off: [0.5, 1.0, -0.6], dOut: 0.0, dIn: 0.8 }, inlet: { off: [-0.4, 1.1, 0.6], dOut: 0.2, dIn: 0.8 },
    springs: { off: [0, 0.45, 0], dOut: 0.4, dIn: 0.6 }, motor: { off: [0.3, 0, -1.5], dOut: 0.9, dIn: 0.2 },
    pump: { off: [0, 0, 1.4], dOut: 1.1, dIn: 0.1 },
  },
  shadow: { c: [0, 0, 0], r: 1.7 },
  cams: {
    assem: { tx: 0, ty: 1.45, tz: 0, yaw: 32, pitch: 12, zoom: 265, cy: 1200 },
    over: { tx: 0.12, ty: 1.75, tz: 0.6, yaw: 32, pitch: 12, zoom: 212, cy: 900 },
    outro: { tx: 0, ty: 1.45, tz: 0, yaw: 30, pitch: 12, zoom: 215, cy: 960 },
  },
  build, overlay,
  parts: [
    { comps: ['control'], name: 'Control Panel & Board', short: 'Control Board',
      desc: 'The **brain**. The cycle you pick tells the control board when to fill, wash, drain and spin, and for how long.',
      anchor: ['control', [0.72, 2.72, 1.24]], cam: { tx: 0.85, ty: 3.7, tz: 0.47, yaw: 30, pitch: 16, zoom: 330 }, side: 'R' },
    { comps: ['inlet'], name: 'Inlet Valves & Detergent Drawer', short: 'Valves & Drawer',
      desc: '**Hot and cold** hoses connect to electric valves. When they open, water rushes through the **drawer**, flushing in your detergent.',
      anchor: ['inlet', [-0.65, 2.63, 1.19]], cam: { tx: -0.45, ty: 3.7, tz: 0.4, yaw: 32, pitch: 14, zoom: 290 } },
    { comps: ['door'], name: 'Door & Door Seal', short: 'Door & Seal',
      desc: 'The rubber **boot** seals the door so water stays in. The door **locks** while the machine runs.',
      anchor: ['door', [0.45, 1.68, 1.27]], cam: { tx: 0, ty: 2.25, tz: 3.2, yaw: 32, pitch: 12, zoom: 330 }, side: 'R' },
    { comps: ['drum'], name: 'Inner Drum', short: 'Inner Drum',
      desc: 'Holds your clothes. Its **holes** let water in and out, and the **paddles** lift and drop clothes to scrub them.',
      anchor: ['drum', [0, 2.01, -0.2]], cam: { tx: 0, ty: 1.75, tz: 1.4, yaw: 32, pitch: 14, zoom: 300 }, side: 'R' },
    { comps: ['tub'], name: 'Outer Tub', short: 'Outer Tub',
      desc: 'The sealed tub that **holds the water**. The drum spins inside it, and it hangs from springs so it can move.',
      anchor: ['tub', [0.6, 1.85, -0.3]], cam: { tx: 0, ty: 1.25, tz: -0.2, yaw: 32, pitch: 14, zoom: 290 }, side: 'R' },
    { comps: ['motor'], name: 'Motor & Drive Belt', short: 'Motor & Belt',
      desc: 'The motor turns the big **pulley** on the back of the drum: slow tumbling to wash, **very fast** to spin water out.',
      anchor: ['motor', [0.42, 0.63, -0.7]], cam: { tx: 0.45, ty: 0.85, tz: -2.4, yaw: 32, pitch: 12, zoom: 320 }, side: 'R' },
    { comps: ['springs', 'dampers'], name: 'Springs & Dampers', short: 'Springs & Dampers',
      desc: '**Springs** above and **shock absorbers** below soak up the shaking, so the washer doesn’t walk across the floor.',
      anchor: ['springs', [0.5, 2.48, -0.2]], cam: { tx: 0, ty: 1.55, tz: -0.1, yaw: 32, pitch: 12, zoom: 235 }, side: 'R' },
    { comps: ['pump'], name: 'Drain Pump & Filter', short: 'Drain Pump',
      desc: 'Pumps used water out the drain hose. Its **filter** catches coins, hair and lint, and it’s often the source of **smells**.',
      anchor: ['pump', [-0.55, 0.42, 0.85]], cam: { tx: -0.55, ty: 0.5, tz: 1.5, yaw: 32, pitch: 14, zoom: 330 } },
  ],
  steps: {
    title: 'One load, four steps',
    legend: [['Clean water', '#4fb3ff'], ['Used water', '#96af96']],
    items: [
      { text: '**Fill:** the board opens the inlet valves, and water flows through the detergent drawer into the tub.', color: '#4fb3ff', focus: ['inlet'] },
      { text: '**Wash:** the motor rocks the drum back and forth. Paddles lift and drop clothes through the soapy water.', color: '#ffc857', focus: ['drum', 'motor'] },
      { text: '**Drain:** the pump pulls the used water through its filter and out the drain hose.', color: '#96af96', focus: ['pump'] },
      { text: '**Spin:** the drum whips around, flinging water out through its holes. Springs and dampers absorb the shake.', color: '#7fc9ff', focus: ['drum', 'springs', 'dampers'] },
    ],
  },
  summary: { L: [1, 2, 3, 7], R: [0, 4, 5, 6] },
  bigIdea: { lines: ['Every load is the', 'same simple recipe:'], accent: 'fill, wash, drain, spin.', color: '#4fb3ff' },
  bigIdeaSize: 72,
  tip: 'Every few months, **clean the pump filter** and wipe the **door seal**, then leave the door open to dry. No more musty smell.',
};
})();
