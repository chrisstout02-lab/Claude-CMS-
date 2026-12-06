// Episode 2 — The Circuit Breaker Panel (load center)
// Coordinates: x = width, y = up, z = toward the viewer (panel faces +z).
(function () {
const C = {
  box: [158, 164, 172], cover: [214, 212, 204], brk: [40, 42, 47], handle: [28, 29, 32], bus: [204, 128, 70],
  insul: [32, 33, 37], bar: [196, 200, 206], brass: [205, 165, 72], white: [238, 238, 234], green: [60, 170, 90],
  copper: [200, 120, 64], black: [22, 22, 24], red: [196, 40, 36], label: [248, 248, 240],
};
const ROWS = 8, rowY = r => 0.45 - r * 0.2;            // top of breaker row r
const COLS = { L: [-0.46, -0.12], R: [0.12, 0.46] };
const BULB_ROW = 2;                                     // the circuit we follow in the story

function tripState(t, T) {
  const s4 = T.STEPS + 3 * T.STEP;
  return E_ramp(s4 + 2.3, s4 + 2.55, t) * (1 - E_ramp(T.SUMMARY + 0.2, T.SUMMARY + 0.8, t));
}
let E_ramp;

function build(t, E) {
  const { box, face, line, revolve, tube, pipe, circle, helix, add, off, at } = E;
  E_ramp = E.ramp;
  const trip = tripState(t, E.T);

  // ---- enclosure (back box) ----
  box('enclosure', -0.75, -1.5, -0.5, 0.75, 1.5, -0.46, C.box, { gloss: .25 });
  box('enclosure', -0.75, 1.46, -0.46, 0.75, 1.5, 0, C.box, { gloss: .25 });
  box('enclosure', -0.75, -1.5, -0.46, 0.75, -1.46, 0, C.box, { gloss: .25 });
  box('enclosure', -0.75, -1.46, -0.46, -0.71, 1.46, 0, C.box, { gloss: .25 });
  box('enclosure', 0.71, -1.46, -0.46, 0.75, 1.46, 0, C.box, { gloss: .25 });
  for (const [x, r] of [[-0.45, 0.07], [-0.1, 0.1], [0.3, 0.07], [0.55, 0.05]])
    line('enclosure', circle([x, 1.505, -0.23], r, 'y', 28), [110, 116, 124], 0.012);

  // ---- bus bars on an insulating base ----
  { const o = off('bus', t), X = p => add(p, o);
    box('bus', -0.2 + o[0], -1.2 + o[1], -0.45 + o[2], 0.2 + o[0], 0.55 + o[1], -0.4 + o[2], C.insul);
    for (const [k, x] of [[0, -0.075], [1, 0.035]]) {
      box('bus', x + o[0], -1.16 + o[1], -0.4 + o[2], x + 0.04 + o[0], 0.52 + o[1], -0.36 + o[2], C.bus, { gloss: .5 });
      for (let r = k; r < ROWS; r += 2) { const y = rowY(r) - 0.09;
        box('bus', -0.14 + o[0], y - 0.035 + o[1], -0.36 + o[2], 0.14 + o[0], y + 0.035 + o[1], -0.34 + o[2], C.bus, { gloss: .5 }); }
    }
  }

  // ---- neutral bar (left gutter) + ground bar (right gutter) ----
  for (const [id, x, screw, wire] of [['neutral', -0.66, C.bar, C.white], ['ground', 0.6, C.green, C.copper]]) {
    const o = off(id, t), X = p => add(p, o);
    box(id, x + o[0], -0.9 + o[1], -0.43 + o[2], x + 0.06 + o[0], 0.35 + o[1], -0.37 + o[2], C.bar, { gloss: .5 });
    for (let i = 0; i < 9; i++) { const y = 0.28 - i * 0.14;
      box(id, x + 0.01 + o[0], y - 0.025 + o[1], -0.37 + o[2], x + 0.05 + o[0], y + 0.025 + o[1], -0.35 + o[2], screw === C.bar ? C.brass : screw);
      const dir = x < 0 ? 1 : -1;
      line(id, [X([x + 0.03, y, -0.35]), X([x + 0.03 + dir * 0.06, y - 0.03, -0.3]), X([x + 0.03 + dir * 0.06, y - 0.16, -0.3])], wire, 0.014);
    }
  }

  // ---- main breaker + service entrance cables ----
  { const o = off('main', t), X = p => add(p, o);
    box('main', -0.26 + o[0], 0.62 + o[1], -0.38 + o[2], 0.26 + o[0], 1.08 + o[1], -0.06 + o[2], C.brk, { gloss: .3 });
    box('main', -0.14 + o[0], 0.86 + o[1], -0.06 + o[2], 0.14 + o[0], 0.98 + o[1], 0.08 + o[2], C.handle, { gloss: .3 });
    box('main', -0.15 + o[0], 0.79 + o[1], -0.06 + o[2], 0.15 + o[0], 0.81 + o[1], -0.03 + o[2], C.white, { emissive: true });
    for (const x of [-0.13, 0.13]) box('main', x - 0.06 + o[0], 1.08 + o[1], -0.3 + o[2], x + 0.06 + o[0], 1.16 + o[1], -0.16 + o[2], C.brass, { gloss: .5 });
  }
  { const o = off('service', t), X = p => add(p, o);
    pipe('service', [X([-0.13, 1.16, -0.23]), X([-0.13, 1.6, -0.23]), X([-0.13, 2.2, -0.23])], 0.05, C.black, { gloss: .3 });
    pipe('service', [X([0.13, 1.16, -0.23]), X([0.13, 1.6, -0.23]), X([0.13, 2.2, -0.23])], 0.05, C.red, { gloss: .3 });
    pipe('service', [X([-0.45, 2.2, -0.23]), X([-0.45, 1.3, -0.23]), X([-0.63, 0.5, -0.4])], 0.045, C.white, { gloss: .3 });
  }

  // ---- branch breakers (two columns, one double-pole at the bottom right) ----
  for (const side of ['L', 'R']) {
    const id = 'brk' + side, o = off(id, t), [x0, x1] = COLS[side], X = p => add(p, o);
    const inward = side === 'L' ? 1 : -1, outer = side === 'L' ? x0 : x1;
    for (let r = 0; r < ROWS; r++) {
      const dp = side === 'R' && r === 6; if (side === 'R' && r === 7) continue;
      const y1 = rowY(r), y0 = y1 - (dp ? 0.38 : 0.18);
      box(id, x0 + o[0], y0 + o[1], -0.36 + o[2], x1 + o[0], y1 + o[1], -0.06 + o[2], C.brk, { gloss: .3 });
      const tripped = side === 'L' && r === BULB_ROW ? trip : 0;
      const hx = (x0 + x1) / 2 + inward * 0.06 * (1 - tripped) - (side === 'L' ? 0.02 : -0.02) * tripped;
      for (const yc of dp ? [y1 - 0.09, y1 - 0.29] : [(y0 + y1) / 2])
        box(id, hx - 0.04 + o[0], yc - 0.05 + o[1], -0.06 + o[2], hx + 0.04 + o[0], yc + 0.05 + o[1], 0.09 + o[2],
          tripped > 0.5 ? [200, 60, 50] : C.handle, { gloss: .3 });
      if (dp) box(id, hx - 0.015 + o[0], y1 - 0.29 + o[1], 0.05 + o[2], hx + 0.015 + o[0], y1 - 0.09 + o[1], 0.08 + o[2], [80, 80, 86]);
      if (side === 'L' && r === 5) box(id, x0 + 0.04 + o[0], (y0 + y1) / 2 - 0.03 + o[1], -0.06 + o[2], x0 + 0.1 + o[0], (y0 + y1) / 2 + 0.03 + o[1], -0.03 + o[2], C.white);
      const ty = (y0 + y1) / 2, wc = r % 3 === 1 ? C.red : C.black;
      box(id, outer - inward * 0.06 - 0.025 + o[0], ty - 0.025 + o[1], -0.06 + o[2], outer - inward * 0.06 + 0.025 + o[0], ty + 0.025 + o[1], -0.04 + o[2], C.brass);
      line(id, [X([outer - inward * 0.06, ty, -0.05]), X([outer - inward * 0.12, ty, -0.12]), X([outer - inward * 0.16, ty - 0.1, -0.2])], wc, 0.018);
    }
  }

  // ---- dead-front cover with breaker windows + circuit directory ----
  { const o = off('cover', t), z0 = 0.02, z1 = 0.05, a = 1;
    const R = (xa, ya, xb, yb) => box('cover', xa + o[0], ya + o[1], z0 + o[2], xb + o[0], yb + o[1], z1 + o[2], C.cover, { gloss: .2, alpha: a });
    R(-0.75, -1.5, -0.47, 1.5); R(0.47, -1.5, 0.75, 1.5); R(-0.11, -1.14, 0.11, 0.46);
    R(-0.47, -1.5, 0.47, -1.14); R(-0.47, 0.46, 0.47, 0.6); R(-0.47, 0.6, -0.27, 1.1); R(0.27, 0.6, 0.47, 1.1); R(-0.47, 1.1, 0.47, 1.5);
    box('cover', -0.36 + o[0], 1.17 + o[1], z1 + o[2], 0.36 + o[0], 1.43 + o[1], z1 + 0.005 + o[2], C.label, { emissive: true });
    for (let i = 0; i < 4; i++) line('cover', [add([-0.3, 1.38 - i * 0.055, z1 + 0.01], o), add([0.3 - (i % 2) * 0.12, 1.38 - i * 0.055, z1 + 0.01], o)], [120, 130, 150], 0.008);
    for (let r = 0; r < ROWS; r++) for (const x of [-0.6, 0.6]) {
      const y = rowY(r) - 0.09; box('cover', x - 0.05 + o[0], y - 0.03 + o[1], z1 + o[2], x + 0.05 + o[0], y + 0.03 + o[1], z1 + 0.004 + o[2], C.label, { emissive: true });
    }
  }
}

// ---- overlays: electricity flow + light bulb + trip ----
const HOT = s => [255, 90, 79], NEU = s => [225, 238, 255];
function bulb(g, x, y, on, s) {
  g.save();
  if (on > 0) { const rg = g.createRadialGradient(x, y, 4, x, y, 90 * s); rg.addColorStop(0, `rgba(255,220,110,${0.85 * on})`); rg.addColorStop(1, 'rgba(255,200,80,0)');
    g.fillStyle = rg; g.beginPath(); g.arc(x, y, 90 * s, 0, 7); g.fill(); }
  g.fillStyle = on > 0.5 ? '#ffe9a0' : '#4a5160'; g.strokeStyle = '#c9d3e0'; g.lineWidth = 3;
  g.beginPath(); g.arc(x, y, 30 * s, Math.PI * 0.8, Math.PI * 2.2); g.lineTo(x + 14 * s, y + 34 * s); g.lineTo(x - 14 * s, y + 34 * s); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = '#9aa4b2'; g.fillRect(x - 14 * s, y + 36 * s, 28 * s, 16 * s);
  g.restore();
}
function overlay(g, t, E, S) {
  if (S.stepIdx < 0) return;
  const { at, ramp, T, flow, P } = E;
  const out = 1 - ramp(T.SUMMARY - 0.4, T.SUMMARY, t);
  const st = i => T.STEPS + i * T.STEP, A = (i, hi) => out * (S.stepIdx === i ? ramp(st(i), st(i) + 0.7, t) : (hi ? 0.9 : 0.75));
  const trip = tripState(t, T), yR = rowY(BULB_ROW) - 0.09;
  const bulbW = at('brkL', t, [-0.62, 1.95, -0.1]);
  // 1. service entrance
  if (S.stepIdx >= 0) {
    flow(g, t, [at('service', t, [-0.13, 2.2, -0.23]), at('service', t, [-0.13, 1.16, -0.23])], HOT, A(0), S.stepIdx === 0);
    flow(g, t, [at('service', t, [0.13, 2.2, -0.23]), at('service', t, [0.13, 1.16, -0.23])], HOT, A(0), S.stepIdx === 0);
    const sTop = P(at('service', t, [0, 2.2, -0.23]));
    g.save(); g.globalAlpha = A(0) ; E.tag(g, '← FROM UTILITY METER', sTop[0] + 50, sTop[1] + 40, '#ff8a7f', 'left'); g.restore();
  }
  // 2. main breaker -> bus bars
  if (S.stepIdx >= 1) for (const [x, mx] of [[-0.055, -0.13], [0.055, 0.13]])
    flow(g, t, [at('main', t, [mx, 0.62, -0.2]), at('bus', t, [x, 0.52, -0.36]), at('bus', t, [x, -1.16, -0.36])], HOT, A(1), S.stepIdx === 1);
  // 3. branch breaker -> wire -> light -> neutral back
  if (S.stepIdx >= 2) {
    const live = 1 - trip, over = S.stepIdx === 3 ? ramp(st(3) + 0.3, st(3) + 2.2, t) : 0;
    const hotCol = s => [255, 90 - 60 * over, 79 - 50 * over];
    const a3 = A(2, true) * live;
    flow(g, t, [at('bus', t, [-0.055, yR, -0.35]), at('brkL', t, [-0.12, yR, -0.2]), at('brkL', t, [-0.52, yR, -0.08]), at('brkL', t, [-0.62, yR + 0.1, -0.1]), bulbW], hotCol, a3, true, { speed: 150 + 300 * over });
    flow(g, t, [bulbW, at('neutral', t, [-0.75, 1.0, -0.3]), at('neutral', t, [-0.63, 0.35, -0.4])], NEU, a3, true, { speed: 150 + 300 * over });
    const b = P(bulbW), on = A(2, true) * live * ramp(st(2) + 0.5, st(2) + 1.0, t);
    g.save(); g.globalAlpha = out * ramp(st(2), st(2) + .5, t); bulb(g, b[0], b[1] - 40, on, 1 + 0.15 * over); g.restore();
    if (S.stepIdx === 3) {
      const p = P(at('brkL', t, [-0.29, yR, 0.1]));
      if (over > 0.3 && trip < 0.5) { g.save(); g.globalAlpha = out * over; E.tag(g, 'TOO MUCH CURRENT!', p[0], p[1] - 70, '#ff6a5a', 'left', 34); g.restore(); }
      if (trip > 0) {
        const k = ramp(st(3) + 2.3, st(3) + 2.9, t);
        g.save(); g.globalAlpha = out * Math.min(1, trip * 2);
        g.strokeStyle = '#ffd24a'; g.lineWidth = 6; for (let i = 0; i < 10; i++) { const an = i / 10 * 2 * Math.PI, r0 = 30 + 40 * k, r1 = r0 + 30;
          g.globalAlpha = out * (1 - k) ; g.beginPath(); g.moveTo(p[0] + r0 * Math.cos(an), p[1] + r0 * Math.sin(an)); g.lineTo(p[0] + r1 * Math.cos(an), p[1] + r1 * Math.sin(an)); g.stroke(); }
        g.globalAlpha = out; E.tag(g, 'TRIPPED!', p[0], p[1] - 70, '#ffd24a', 'left', 44); g.restore();
      }
    }
  }
}

window.EPISODE = {
  number: 2, title: 'The Breaker Panel', subtitle: 'a.k.a. the load center', next: 'the washing machine',
  hook: ['What does your', 'breaker panel do?'],
  comps: {
    enclosure: {}, bus: { off: [0, 0, 0.35], dOut: 1.2, dIn: 0 },
    neutral: { off: [-0.9, 0, 0.2], dOut: 1.0, dIn: .2 }, ground: { off: [0.75, 0, 0.3], dOut: 1.0, dIn: .2 },
    main: { off: [0, 0.55, 0.9], dOut: 0.7, dIn: .4 }, service: { off: [0, 0.55, 0.9], dOut: 0.7, dIn: .4 },
    brkL: { off: [-0.35, 0, 0.9], dOut: 0.5, dIn: .5 }, brkR: { off: [0.35, 0, 0.9], dOut: 0.5, dIn: .5 },
    cover: { off: [-1.95, 0, 0.9], dOut: 0, dIn: .9 },
  },
  shadow: null,
  cams: {
    assem: { tx: 0, ty: 0.1, tz: 0, yaw: 26, pitch: 6, zoom: 255, cy: 1230 },
    over: { tx: -0.8, ty: 0.45, tz: 0.5, yaw: 26, pitch: 7, zoom: 205, cy: 860 },
    outro: { tx: 0, ty: 0.1, tz: 0, yaw: 22, pitch: 6, zoom: 205, cy: 960 },
  },
  build, overlay,
  parts: [
    { comps: ['cover'], name: 'Dead-Front Cover', short: 'Dead-Front Cover',
      desc: 'Keeps your hands away from live metal. Only the breaker handles poke through, and the **circuit directory** tells you what each one runs.',
      anchor: ['cover', [-0.6, 0.6, 0.05]], cam: { tx: -1.95, ty: 0.1, tz: 0.9, yaw: 24, pitch: 6, zoom: 235 } },
    { comps: ['service'], name: 'Service Entrance Cables', short: 'Service Cables',
      desc: 'Thick wires from the utility meter: **two hots** and a **neutral**. They stay **live even when the main is off**, so never touch them.',
      anchor: ['service', [0.13, 1.85, -0.2]], cam: { tx: 0, ty: 1.9, tz: 0.6, yaw: 26, pitch: 8, zoom: 330 }, side: 'R' },
    { comps: ['main'], name: 'Main Breaker', short: 'Main Breaker',
      desc: 'The master switch. It shuts off **every circuit at once**, and trips if the whole house pulls more than the panel is rated for (often **200 amps**).',
      anchor: ['main', [0, 0.92, 0.08]], cam: { tx: 0, ty: 1.4, tz: 0.9, yaw: 26, pitch: 8, zoom: 380 }, side: 'R' },
    { comps: ['bus'], name: 'Bus Bars', short: 'Bus Bars',
      desc: 'Two metal bars powered by the main. Breakers **snap onto** them. Each bar is **120 V** to neutral; across both bars you get **240 V**.',
      anchor: ['bus', [0.055, -0.3, -0.34]], cam: { tx: 0, ty: -0.3, tz: 0.35, yaw: 26, pitch: 8, zoom: 300 }, side: 'R' },
    { comps: ['brkL', 'brkR'], name: 'Branch Circuit Breakers', short: 'Branch Breakers',
      desc: 'Each one protects **one circuit**, like a bedroom or the fridge. Big 240 V loads (dryer, AC) use a **double-pole** breaker on both bars.',
      anchor: ['brkL', [-0.29, -0.1, 0.09]], cam: { tx: 0, ty: -0.3, tz: 0.9, yaw: 26, pitch: 8, zoom: 260 } },
    { comps: ['neutral'], name: 'Neutral Bar', short: 'Neutral Bar',
      desc: 'Where the **white** wires land. They carry current **back** from your lights and outlets to complete the circuit.',
      anchor: ['neutral', [-0.63, -0.2, -0.35]], cam: { tx: -1.55, ty: -0.2, tz: 0.2, yaw: 26, pitch: 8, zoom: 330 } },
    { comps: ['ground'], name: 'Ground Bar', short: 'Ground Bar',
      desc: 'Bare copper and green wires land here. It’s a **safety path**: if a hot wire touches metal, the breaker trips instead of shocking you.',
      anchor: ['ground', [0.63, -0.2, -0.35]], cam: { tx: 1.35, ty: -0.2, tz: 0.3, yaw: 26, pitch: 8, zoom: 330 }, side: 'R' },
    { comps: ['enclosure'], name: 'Enclosure', short: 'Enclosure',
      desc: 'The steel box that holds it all, mounted in or on the wall. Cables come in through **knockouts** around the edges.',
      anchor: ['enclosure', [0.73, -1.0, -0.1]], cam: { tx: 0, ty: 0, tz: 0, yaw: 30, pitch: 10, zoom: 255 }, side: 'R' },
  ],
  steps: {
    title: 'Power, step by step',
    legend: [['Hot (live)', '#ff5a4f'], ['Neutral (return)', '#e1eeff']],
    items: [
      { text: 'Power arrives from the utility on two **hot** service cables, straight into the **main breaker**.', color: '#ff5a4f', focus: ['service', 'main'] },
      { text: 'The main breaker energizes the two **bus bars** running down the middle of the panel.', color: '#ff5a4f', focus: ['main', 'bus'] },
      { text: 'Each **branch breaker** taps a bus bar and feeds one circuit. Current flows out to your light and **back on the neutral**.', color: '#ffc857', focus: ['brkL', 'neutral'] },
      { text: 'Plug in too much and the current spikes. The breaker **trips** before the wire overheats. Fix the cause, then flip it **fully OFF, then ON**.', color: '#ff6a5a', focus: ['brkL'] },
    ],
  },
  summary: { L: [0, 5, 4], R: [1, 2, 3, 6, 7] },
  hookSize: 88,
  bigIdea: { lines: ['A tripped breaker', "isn't broken."], accent: "It's doing its job.", color: '#ffc857' },
  tip: '**Label every breaker** now, before an emergency. And a breaker that keeps tripping is a warning: call an **electrician**.',
};
})();
