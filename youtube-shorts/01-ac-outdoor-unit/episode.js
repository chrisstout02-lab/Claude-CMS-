// Episode 1 — The AC Outdoor Unit (condenser)
(function () {
const C = {
  cab: [198, 202, 207], base: [92, 98, 108], pad: [128, 130, 128], coil: [172, 180, 188],
  copper: [196, 118, 62], comp: [36, 38, 43], motor: [86, 92, 101], blade: [58, 62, 70], wire: [24, 26, 30],
  brass: [205, 165, 72], insul: [28, 29, 32], plate: [150, 156, 164], white: [232, 232, 226], cap: [196, 202, 210],
};

function build(t, E) {
  const { box, face, line, revolve, tube, circle, add, lerp, clamp, off, explode } = E;
  box('pad', -1.35, -0.14, -1.35, 1.35, 0, 1.35, C.pad);
  box('cabinet', -1.08, 0, -1.08, 1.08, 0.13, 1.08, C.base, { gloss: .1 });
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    const x0 = sx > 0 ? 0.96 : -1.06, z0 = sz > 0 ? 0.96 : -1.06;
    box('cabinet', x0, 0.13, z0, x0 + 0.1, 1.9, z0 + 0.1, C.cab, { gloss: .2 });
  }
  { const o = off('panel', t), a = E.fade('panel', t);
    if (a > 0.01) {
      box('panel', 0.97 + o[0], 0.13, 0.1 + o[2], 1.03 + o[0], 1.9, 0.96 + o[2], C.cab, { alpha: a, gloss: .2 });
      for (let i = 0; i < 6; i++) { const y = 0.32 + i * 0.07;
        line('panel', [[1.035 + o[0], y, 0.3 + o[2]], [1.035 + o[0], y, 0.76 + o[2]]], [120, 124, 130], 0.012, { alpha: a }); }
    } }
  // compressor
  { const o = off('compressor', t), c = add([-0.15, 0.12, -0.15], o);
    const prof = [[0.36, 0], [0.36, 0.04], [0.30, 0.06], [0.30, 0.5]];
    for (let k = 1; k <= 6; k++) { const a = k / 6 * Math.PI / 2; prof.push([k === 6 ? 0 : 0.30 * Math.cos(a), 0.5 + 0.28 * Math.sin(a)]); }
    revolve('compressor', c, prof, 28, C.comp, { gloss: .55, shine: 28 });
    box('compressor', -0.27 + o[0], 0.42 + o[1], 0.12 + o[2], -0.03 + o[0], 0.6 + o[1], 0.2 + o[2], [62, 66, 72]);
    tube('compressor', add([0.12, 0.47, -0.15], o), add([0.32, 0.47, -0.15], o), 0.035, C.copper, { gloss: .4 });
    tube('compressor', add([-0.15, 0.88, -0.15], o), add([-0.15, 1.04, -0.15], o), 0.03, C.copper, { gloss: .4 });
  }
  // condenser coil
  { const o = off('coil', t), y0 = 0.15 + o[1], y1 = 1.85 + o[1];
    const panel = (pa, pb, cols) => {
      for (let i = 0; i < cols; i++) {
        const u0 = i / cols, u1 = (i + 1) / cols;
        const xa = lerp(pa[0], pb[0], u0), za = lerp(pa[1], pb[1], u0), xb = lerp(pa[0], pb[0], u1), zb = lerp(pa[1], pb[1], u1);
        face('coil', [[xa, y0, za], [xb, y0, zb], [xb, y1, zb], [xa, y1, za]], C.coil, { fins: 9, tubes: 13, gloss: .12 });
      }
    };
    panel([-0.93, 0.93], [0.93, 0.93], 6); panel([-0.93, -0.93], [0.93, -0.93], 6);
    panel([-0.93, -0.93], [-0.93, 0.93], 6); panel([0.93, -0.93], [0.93, 0.1], 3);
    for (let i = 0; i < 7; i++) { const y = lerp(y0 + 0.1, y1 - 0.1, i / 6);
      tube('coil', [0.93, y, 0.1], [0.93, y, 0.16], 0.03, C.copper, { gloss: .4 }, 8); }
  }
  // fan blade
  { const o = off('fan', t), c = add([0, 1.55, 0], o), phi = t * 2 * Math.PI * 0.55, rs = [0.12, 0.34, 0.56, 0.78];
    for (let b = 0; b < 4; b++) {
      const a = phi + b * Math.PI / 2;
      const sect = rs.map((r, k) => { const w = lerp(0.24, 0.40, k / 3), s = 0.18 * k / 3;
        return [[c[0] + r * Math.cos(a + s + w), c[1] + 0.06, c[2] + r * Math.sin(a + s + w)],
                [c[0] + r * Math.cos(a + s - w), c[1] - 0.06, c[2] + r * Math.sin(a + s - w)]]; });
      for (let k = 0; k < 3; k++) face('fan', [sect[k][0], sect[k + 1][0], sect[k + 1][1], sect[k][1]], C.blade, { gloss: .35 });
    }
    revolve('fan', add(c, [0, -0.05, 0]), [[0.12, 0], [0.12, 0.09], [0.08, 0.12]], 20, [70, 74, 82], { gloss: .3 });
  }
  // fan motor
  { const o = off('motor', t);
    revolve('motor', o, [[0.06, 1.6], [0.19, 1.63], [0.21, 1.66], [0.21, 1.87], [0.18, 1.92], [0.0, 1.93]], 26, C.motor, { gloss: .3 });
    tube('motor', add([0, 1.5, 0], o), add([0, 1.61, 0], o), 0.022, [200, 204, 210], { gloss: .6 }, 10);
    for (let k = 0; k < 4; k++) { const a = Math.PI / 4 + k * Math.PI / 2;
      line('motor', [add([0.2 * Math.cos(a), 1.86, 0.2 * Math.sin(a)], o), add([0.62 * Math.cos(a), 1.97, 0.62 * Math.sin(a)], o)], [70, 74, 80], 0.03); }
  }
  // top panel + fan guard
  { const o = off('grille', t), y = 1.98 + o[1], seg = 48, ri = 0.82;
    for (let j = 0; j < seg; j++) {
      const pts = [j, j + 1].map(k => { const a = k / seg * 2 * Math.PI, s = 1.08 / Math.max(Math.abs(Math.cos(a)), Math.abs(Math.sin(a)));
        return [[ri * Math.cos(a), y, ri * Math.sin(a)], [s * Math.cos(a), y, s * Math.sin(a)]]; });
      face('grille', [pts[0][0], pts[0][1], pts[1][1], pts[1][0]], C.cab, { n: [0, 1, 0], gloss: .2 });
    }
    box('grille', -1.08, y - 0.08, -1.08, 1.08, y - 0.005, 1.08, C.cab, { gloss: .2, skip: ['-y', '+y'] });
    for (let r = 0.13; r <= 0.82; r += 0.069) line('grille', circle([0, y + 0.015, 0], r, 'y'), C.wire, 0.016, { bias: -0.8 });
    for (let k = 0; k < 24; k++) { const a = k / 24 * 2 * Math.PI;
      line('grille', [[0.1 * Math.cos(a), y + 0.016, 0.1 * Math.sin(a)], [0.84 * Math.cos(a), y + 0.016, 0.84 * Math.sin(a)]], C.wire, 0.014, { bias: -0.8 }); }
    revolve('grille', [0, y, 0], [[0.11, 0], [0.11, 0.025], [0, 0.03]], 18, [40, 42, 46]);
  }
  // electrical
  { const o = off('elec', t), X = p => add(p, o);
    box('elec', 0.80 + o[0], 0.9 + o[1], 0.22 + o[2], 0.84 + o[0], 1.65 + o[1], 0.92 + o[2], C.plate, { gloss: .25 });
    box('elec', 0.84 + o[0], 1.22 + o[1], 0.30 + o[2], 0.96 + o[0], 1.50 + o[1], 0.58 + o[2], C.white, { gloss: .2 });
    box('elec', 0.96 + o[0], 1.30 + o[1], 0.36 + o[2], 1.0 + o[0], 1.42 + o[1], 0.52 + o[2], [45, 45, 48]);
    for (const z of [0.34, 0.44, 0.54]) box('elec', 0.88 + o[0], 1.50 + o[1], z - 0.02 + o[2], 0.92 + o[0], 1.54 + o[1], z + 0.02 + o[2], C.brass);
    revolve('elec', X([0.93, 0.96, 0.76]), [[0.09, 0], [0.09, 0.40], [0.075, 0.43]], 24, C.cap, { gloss: .7, shine: 40 });
    for (const dz of [-0.03, 0, 0.03]) box('elec', 0.91 + o[0], 1.39 + o[1], 0.76 + dz - 0.012 + o[2], 0.95 + o[0], 1.43 + o[1], 0.76 + dz + 0.012 + o[2], C.brass);
    line('elec', [X([0.93, 1.43, 0.73]), X([0.95, 1.58, 0.70]), X([0.93, 1.55, 0.44])], [210, 40, 40], 0.018);
    line('elec', [X([0.93, 1.43, 0.79]), X([0.97, 1.62, 0.66]), X([0.93, 1.55, 0.34])], [230, 200, 40], 0.018);
    line('elec', [X([0.90, 1.25, 0.44]), X([0.86, 1.0, 0.40]), X([0.84, 0.92, 0.38])], [25, 25, 25], 0.02);
  }
  // service valves + line set
  { const o = off('valves', t), X = p => add(p, o);
    box('valves', 0.84 + o[0], 0.18, 0.5 + o[2], 0.86 + o[0], 0.66, 0.75 + o[2], C.plate);
    box('valves', 0.86 + o[0], 0.42, 0.55 + o[2], 1.0 + o[0], 0.58, 0.70 + o[2], C.brass, { gloss: .5 });
    box('valves', 0.88 + o[0], 0.24, 0.57 + o[2], 1.0 + o[0], 0.34, 0.67 + o[2], C.brass, { gloss: .5 });
    revolve('valves', X([0.93, 0.58, 0.625]), [[0.035, 0], [0.035, 0.07], [0.0, 0.075]], 12, C.brass, { gloss: .5 });
    revolve('valves', X([0.94, 0.34, 0.62]), [[0.028, 0], [0.028, 0.06], [0.0, 0.065]], 12, C.brass, { gloss: .5 });
    tube('valves', X([1.0, 0.5, 0.625]), X([1.15, 0.5, 0.625]), 0.045, C.copper, { gloss: .4 });
    tube('valves', X([1.15, 0.5, 0.625]), X([1.95, 0.5, 0.625]), 0.085, C.insul, { gloss: .15 });
    tube('valves', X([1.0, 0.29, 0.62]), X([1.95, 0.29, 0.62]), 0.026, C.copper, { gloss: .5 });
  }
}

// airflow arrows: cool air in through the coil, hot air out the top
function airFlow(g, t, E, a) {
  if (a <= 0) return;
  const { P, at, add, lerp, arrowHead } = E;
  g.save();
  const top = at('grille', t, [0, 2.0, 0]);
  for (let i = 0; i < 3; i++) {
    const base = P(add(top, [(i - 1) * 0.5, 0.05, 0])), hgt = E.CAM.zoom * 0.6 + 30;
    const ph = (t * 0.9 + i * 0.33) % 1, al = Math.sin(ph * Math.PI);
    g.globalAlpha = a * (0.35 + 0.65 * al);
    const y0 = base[1] - 20 - ph * 40, y1 = Math.max(350, y0 - hgt);
    const grad = g.createLinearGradient(0, y0, 0, y1); grad.addColorStop(0, 'rgba(255,90,60,0.2)'); grad.addColorStop(1, 'rgba(255,150,60,1)');
    g.strokeStyle = grad; g.lineWidth = 12; g.lineCap = 'round'; g.beginPath();
    for (let s = 0; s <= 1.0001; s += 0.05) { const x = base[0] + Math.sin(s * 9 + t * 5 + i) * 14 * (1 - s * .5), y = lerp(y0, y1, s); s ? g.lineTo(x, y) : g.moveTo(x, y); }
    g.stroke(); g.fillStyle = 'rgb(255,150,60)'; arrowHead(g, base[0], y1 + 20, base[0], y1 - 14, 36);
  }
  for (let i = 0; i < 3; i++) {
    const y = lerp(0.45, 1.55, i / 2), ph = (t * 0.8 + i * 0.27) % 1;
    for (const [from, to] of [[[-1.9, y, 0.1], [-1.15, y, 0.1]], [[-0.2, y, 2.0], [-0.2, y, 1.15]]]) {
      const A = P(at('coil', t, from)), B = P(at('coil', t, to));
      const s = lerp(-0.25, 0.15, ph), x0 = lerp(A[0], B[0], s), y0 = lerp(A[1], B[1], s), x1 = lerp(A[0], B[0], s + 0.85), y1 = lerp(A[1], B[1], s + 0.85);
      g.globalAlpha = a * Math.sin(ph * Math.PI) * 0.9;
      g.strokeStyle = '#9fdcff'; g.fillStyle = '#9fdcff'; g.lineWidth = 8; g.lineCap = 'round';
      g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); arrowHead(g, x0, y0, x1 + (x1 - x0) * 0.12, y1 + (y1 - y0) * 0.12, 30);
    }
  }
  g.restore();
}

const PATHS = (() => {
  const S = [['valves', [1.95, 0.5, 0.625]], ['valves', [1.0, 0.5, 0.625]], ['compressor', [0.32, 0.47, -0.15]]];
  const D = [['compressor', [-0.15, 1.04, -0.15]], ['compressor', [-0.15, 1.3, -0.15]], ['coil', [0.9, 1.75, 0.97]]];
  const Cc = [];
  [1.75, 1.46, 1.17, 0.88, 0.59, 0.30].forEach((y, i) => { const xs = i % 2 ? [-0.9, 0.9] : [0.9, -0.9]; Cc.push(['coil', [xs[0], y, 0.97]], ['coil', [xs[1], y, 0.97]]); });
  const L = [['coil', [0.9, 0.3, 0.97]], ['valves', [0.98, 0.29, 0.62]], ['valves', [1.95, 0.29, 0.62]]];
  return [
    { pts: S, col: s => [79, 179, 255] },
    { pts: D, col: s => [255, 90, 79] },
    { pts: Cc, col: s => [255, 90 + 110 * s, 79 + 8 * s] },
    { pts: L, col: s => [255, 200, 87] },
  ];
})();

function overlay(g, t, E, S) {
  const { ramp, T } = { ...E, T: E.T };
  let air = (1 - ramp(4.2, 5.2, t)) * ramp(0.8, 1.8, t);
  if (S.partIdx === 2) air = Math.max(air, S.fa);
  const s3 = T.STEPS + 2 * T.STEP;
  if (t >= s3 && t < T.SUMMARY) air = Math.max(air, ramp(s3 + .3, s3 + 1, t) * (1 - ramp(T.SUMMARY - .4, T.SUMMARY, t)));
  airFlow(g, t, E, air);
  if (S.stepIdx >= 0) {
    const out = 1 - ramp(T.SUMMARY - 0.4, T.SUMMARY, t);
    PATHS.forEach((p, i) => { if (i <= S.stepIdx) {
      const s = T.STEPS + i * T.STEP;
      E.flow(g, t, p.pts.map(([c, q]) => E.at(c, t, q)), p.col, out * (i === S.stepIdx ? ramp(s, s + 0.7, t) : 0.9), i === S.stepIdx); } });
    g.save(); g.globalAlpha = out;
    const s1 = E.P(E.at('valves', t, [1.95, 0.5, 0.625])), s2 = E.P(E.at('valves', t, [1.95, 0.29, 0.62]));
    E.tag(g, 'FROM HOUSE →', Math.min(1040, s1[0] + 40), s1[1] - 64, '#4fb3ff', 'right');
    if (S.stepIdx >= 3) E.tag(g, '← TO HOUSE', Math.min(1040, s2[0] + 40), s2[1] + 56, '#ffc857', 'right');
    g.restore();
  }
}

window.EPISODE = {
  number: 1, title: 'The AC Outdoor Unit', subtitle: 'a.k.a. the condenser', next: 'the breaker panel',
  hook: ["What's inside your", "AC's outdoor unit?"],
  comps: {
    pad: {}, cabinet: {}, panel: { off: [0.7, 0, 0.2], dIn: .9 },
    compressor: { off: [0, 0.45, 0], dOut: 1.3, dIn: 0 }, coil: { off: [0, 1.55, 0], dOut: .6, dIn: .5 },
    fan: { off: [0, 2.5, 0], dOut: .4, dIn: .7 }, motor: { off: [0, 3.0, 0], dOut: .2, dIn: .8 },
    grille: { off: [0, 3.6, 0], dOut: 0, dIn: .9 }, elec: { off: [1.15, 0.55, 0.25], dOut: .9, dIn: .3 },
    valves: { off: [0.95, 0, 0.55], dOut: 1.1, dIn: .2 },
  },
  shadow: { c: [0, -0.14, 0], r: 2.0 },
  cams: {
    assem: { tx: 0.15, ty: 1.0, tz: 0, yaw: 35, pitch: 20, zoom: 290, cy: 1260 },
    over: { tx: 0.55, ty: 2.75, tz: 0.15, yaw: 30, pitch: 16, zoom: 142, cy: 930 },
    outro: { tx: 0.15, ty: 1.0, tz: 0, yaw: 38, pitch: 20, zoom: 245, cy: 960 },
  },
  build,
  overlay,
  parts: [
    { comps: ['grille'], name: 'Fan Guard / Top Grille', short: 'Fan Guard',
      desc: 'Keeps hands, leaves and critters out of the fan, while letting **hot air** blow straight up and away.',
      anchor: ['grille', [0.45, 1.99, 0.75]], cam: { tx: 0, ty: 5.5, tz: 0, yaw: 30, pitch: 34, zoom: 290 } },
    { comps: ['motor'], name: 'Condenser Fan Motor', short: 'Fan Motor',
      desc: 'Hangs under the grille with its shaft pointing **down**. It spins the fan whenever the AC is running.',
      anchor: ['motor', [0.05, 1.78, 0.21]], cam: { tx: 0, ty: 4.7, tz: 0, yaw: 32, pitch: 22, zoom: 380 }, side: 'R' },
    { comps: ['fan'], name: 'Fan Blade', short: 'Fan Blade',
      desc: 'Pulls outdoor air **in through the sides** of the unit and pushes it **out the top**, carrying the heat away.',
      anchor: ['fan', [0, 1.62, 0.12]], cam: { tx: 0, ty: 4.1, tz: 0, yaw: 32, pitch: 30, zoom: 330 } },
    { comps: ['coil'], name: 'Condenser Coil', short: 'Condenser Coil',
      desc: 'Copper tubes wrapped in thin aluminum fins. **Hot refrigerant** flows through, and the fins shed its heat into the air.',
      anchor: ['coil', [-0.45, 1.1, 0.93]], cam: { tx: 0, ty: 2.55, tz: 0, yaw: 32, pitch: 20, zoom: 245 } },
    { comps: ['compressor'], name: 'Compressor', short: 'Compressor',
      desc: 'The **heart** of the system. It squeezes refrigerant gas into a **hot, high-pressure** gas and pumps it around the loop.',
      anchor: ['compressor', [-0.2, 0.72, 0.14]], cam: { tx: -0.1, ty: 1.0, tz: -0.1, yaw: 30, pitch: 20, zoom: 360 } },
    { comps: ['elec'], name: 'Contactor & Capacitor', short: 'Contactor & Capacitor',
      desc: 'When your thermostat calls for cooling, the **contactor** switches on the power. The **capacitor** gives the motors a kick to start.',
      anchor: ['elec', [0.97, 1.25, 0.72]], cam: { tx: 2.0, ty: 1.85, tz: 0.8, yaw: 62, pitch: 18, zoom: 420 }, side: 'R' },
    { comps: ['valves'], name: 'Service Valves & Line Set', short: 'Service Valves',
      desc: 'Two copper lines run to your house: the big **insulated suction line** brings refrigerant in, the small **liquid line** sends it back.',
      anchor: ['valves', [1.0, 0.5, 0.7]], cam: { tx: 2.25, ty: 0.45, tz: 1.1, yaw: 48, pitch: 20, zoom: 330 } },
    { comps: ['cabinet', 'pad'], name: 'Cabinet & Base Pan', short: 'Cabinet & Base Pan',
      desc: 'The sturdy frame and base that hold it all together, sitting **level** on a concrete or composite pad.',
      anchor: ['cabinet', [0.55, 0.07, 1.08]], cam: { tx: 0.2, ty: 0.6, tz: 0, yaw: 35, pitch: 26, zoom: 250 } },
  ],
  steps: {
    title: 'Moving heat outside',
    legend: [['Cool gas', '#4fb3ff'], ['Hot gas', '#ff5a4f'], ['Warm liquid', '#ffc857']],
    items: [
      { text: 'Cool, low-pressure refrigerant **gas** returns from inside, carrying the heat it pulled out of your home.', color: '#4fb3ff', focus: ['valves'] },
      { text: 'The **compressor** squeezes it into a **hot, high-pressure gas**, hotter than the air outside.', color: '#ff5a4f', focus: ['compressor'] },
      { text: 'The **fan** pulls outside air across the **coil**. Heat flows out, and the refrigerant condenses into a **liquid**.', color: '#ff8a3d', focus: ['coil', 'fan'] },
      { text: 'The warm liquid flows back inside, where it expands, turns **cold**, and soaks up more heat. **Repeat!**', color: '#ffc857', focus: ['valves'] },
    ],
  },
  summary: { L: [0, 2, 3, 4, 7], R: [1, 5, 6] },
  bigIdea: { lines: ["Your AC doesn't", 'make cold.'], accent: 'It moves heat outside.' },
  tip: 'Keep **2 feet of clearance** around the unit and hose the coil off each spring. A clogged coil can’t shed heat, so your AC works harder.',
};
})();
