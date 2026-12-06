// Episode 4 — The (gas, tank-style) Water Heater, shown as a cutaway + exploded view
// Coordinates: y up; the tank axis is vertical. Angle θ around the tank: (cos θ, sin θ) -> (x, z).
(function () {
const DEG = Math.PI / 180;
const C = {
  jacket: [228, 226, 216], foam: [234, 198, 92], lining: [74, 98, 128], steel: [70, 74, 80], brass: [205, 165, 72],
  copper: [200, 120, 64], white: [240, 240, 236], dark: [42, 44, 48], iron: [50, 52, 56], anode: [150, 150, 142], hood: [184, 190, 198],
};
const CUT = [75 * DEG, 320 * DEG];          // jacket/tank drawn over this arc; the rest is cut away
const RJ = 0.78, RT = 0.6;                   // jacket and tank radius
const at = (th, r, y) => [r * Math.cos(th * DEG), y, r * Math.sin(th * DEG)];
let R;

// water temperature colours inside the tank (only during "how it works")
function waterCol(h, t, E, S) {
  const T = E.T, w = R(T.STEPS - 0.2, T.STEPS + 0.6, t) * (1 - R(T.SUMMARY - 0.4, T.SUMMARY, t));
  if (w <= 0) return C.lining;
  const s4 = T.STEPS + 3 * T.STEP, s2 = T.STEPS + T.STEP;
  let thr = 0.62;
  if (t >= s2 && t < s4) thr = 0.62 - 0.1 * R(s2, s2 + 3, t);  // cold water refills the bottom
  if (t >= s4) thr = 0.52 - 0.4 * R(s4, s4 + 4.5, t);          // burner heats it back up
  const k = E.clamp((h - thr) / 0.3 + 0.5), cold = [60, 130, 220], hot = [225, 80, 60];
  const c = cold.map((v, i) => E.lerp(v, hot[i], k));
  return C.lining.map((v, i) => E.lerp(v, c[i], w));
}

function build(t, E, S) {
  const { box, face, line, revolve, tube, pipe, circle, helix, add, off, lerp } = E;
  R = E.ramp;
  const T = E.T, s3 = T.STEPS + 2 * T.STEP;
  const burnerOn = R(s3 + 1.0, s3 + 1.5, t) * (1 - R(T.SUMMARY - 0.4, T.SUMMARY, t));

  // ---- jacket (outer shell) with cutaway ----
  revolve('jacket', [0, 0, 0], [[0.8, 0], [0.8, 0.1], [RJ, 0.1], [RJ, 3.2]], 40, C.jacket, { arc: CUT, gloss: .3 });
  revolve('jacket', [0, 0, 0], [[RJ - 0.005, 0.1], [RJ - 0.005, 3.2]], 40, [180, 178, 168], { arc: CUT, twoSided: true });
  for (let j = 0; j < 40; j++) {                                    // top cap (partial disc)
    const a0 = CUT[0] + (CUT[1] - CUT[0]) * j / 40, a1 = CUT[0] + (CUT[1] - CUT[0]) * (j + 1) / 40;
    face('jacket', [[0, 3.2, 0], [RJ * Math.cos(a0), 3.2, RJ * Math.sin(a0)], [RJ * Math.cos(a1), 3.2, RJ * Math.sin(a1)]], C.jacket, { n: [0, 1, 0], gloss: .3 });
  }
  for (const a of CUT) {                                            // cut faces: foam insulation between jacket and tank
    const c = Math.cos(a), s = Math.sin(a);
    face('jacket', [[RT * c, 0.5, RT * s], [RJ * c, 0.5, RJ * s], [RJ * c, 3.2, RJ * s], [RT * c, 3.2, RT * s]], C.foam, {});
    face('jacket', [[0, 3.0, 0], [RT * c, 3.0, RT * s], [RT * c, 3.2, RT * s], [0, 3.2, 0]], C.foam, {});
    line('jacket', [[RT * c, 0.5, RT * s], [RT * c, 3.0, RT * s], [0, 3.0, 0]], C.steel, 0.012);
  }
  box('jacket', -0.12, 1.4, 0.77, 0.12, 1.75, 0.785, [250, 210, 60], { emissive: true });  // rating label

  // ---- steel tank: glass-lined inner wall, coloured by water temperature ----
  { const bands = 10;
    for (let b = 0; b < bands; b++) {
      const y0 = lerp(0.55, 3.0, b / bands), y1 = lerp(0.55, 3.0, (b + 1) / bands);
      revolve('tank', [0, 0, 0], [[RT, y0], [RT, y1]], 30, waterCol((b + .5) / bands, t, E, S), { arc: CUT, twoSided: true, gloss: .15 });
    }
    for (let j = 0; j < 30; j++) { const a0 = CUT[0] + (CUT[1] - CUT[0]) * j / 30, a1 = CUT[0] + (CUT[1] - CUT[0]) * (j + 1) / 30;
      face('tank', [[0, 0.55, 0], [RT * Math.cos(a0), 0.55, RT * Math.sin(a0)], [RT * Math.cos(a1), 0.55, RT * Math.sin(a1)]], waterCol(0, t, E, S), { n: [0, 1, 0] }); }
    revolve('tank', [0, 0, 0], [[0.45, 0.1], [0.45, 0.5]], 30, C.dark, { arc: CUT, twoSided: true });  // combustion chamber
    // hot outlet nipple (red) + pipe
    tube('tank', [0.4, 3.2, 0.15], [0.4, 3.45, 0.15], 0.05, C.brass, { gloss: .5 }, 10);
    tube('tank', [0.4, 3.32, 0.15], [0.4, 3.38, 0.15], 0.065, [210, 50, 50], {}, 10);
    tube('tank', [0.4, 3.45, 0.15], [0.4, 3.95, 0.15], 0.04, C.copper, { gloss: .5 }, 10);
  }

  // ---- flue (through the middle) ----
  tube('flue', [0, 0.5, 0], [0, 3.3, 0], 0.1, C.steel, { gloss: .3 }, 16);

  // ---- draft hood + vent + flue baffle ----
  { const o = off('hood', t);
    revolve('hood', add([0, 0, 0], o), [[0.11, 3.32], [0.11, 3.4], [0.3, 3.52], [0.3, 3.62], [0.12, 3.7], [0.12, 4.15]], 24, C.hood, { twoSided: true, capStart: false, capEnd: false, gloss: .5 });
    for (let k = 0; k < 3; k++) { const a = k * 2.094 + 0.5;
      line('hood', [add([0.28 * Math.cos(a), 3.52, 0.28 * Math.sin(a)], o), add([0.34 * Math.cos(a), 3.25, 0.34 * Math.sin(a)], o)], [150, 156, 164], 0.02); }
    line('hood', helix(add([0, 1.0, 0], o), add([0, 3.3, 0], o), 0.06, 7, 140), [120, 126, 134], 0.03);
  }

  // ---- cold inlet + dip tube (blue) ----
  { const o = off('dip', t), X = p => add(p, o);
    tube('dip', X([-0.4, 3.2, 0.15]), X([-0.4, 3.45, 0.15]), 0.05, C.brass, { gloss: .5 }, 10);
    tube('dip', X([-0.4, 3.32, 0.15]), X([-0.4, 3.38, 0.15]), 0.065, [60, 120, 220], {}, 10);
    tube('dip', X([-0.4, 3.45, 0.15]), X([-0.4, 3.95, 0.15]), 0.04, C.copper, { gloss: .5 }, 10);
    tube('dip', X([-0.4, 0.75, 0.15]), X([-0.4, 3.2, 0.15]), 0.035, C.white, { gloss: .3 }, 10);
  }

  // ---- anode rod ----
  { const o = off('anode', t), X = p => add(p, o);
    box('anode', -0.07 + o[0], 3.2 + o[1], -0.47 + o[2], 0.07 + o[0], 3.3 + o[1], -0.33 + o[2], C.brass, { gloss: .5 });
    tube('anode', X([0, 0.95, -0.4]), X([0, 3.2, -0.4]), 0.035, C.anode, { gloss: .1 }, 10);
    for (let i = 0; i < 6; i++) { const y = 1.1 + i * 0.35; tube('anode', X([0, y, -0.4]), X([0, y + 0.08, -0.4]), 0.045, [128, 128, 120], {}, 10); }
  }

  // ---- T&P relief valve + discharge pipe ----
  { const o = off('tp', t), X = p => add(p, o), th = 115, p0 = at(th, RJ - 0.02, 2.9), p1 = at(th, 0.96, 2.9);
    tube('tp', X(p0), X(p1), 0.05, C.brass, { gloss: .5 }, 10);
    box('tp', p1[0] - 0.07 + o[0], 2.82 + o[1], p1[2] - 0.07 + o[2], p1[0] + 0.07 + o[0], 3.0 + o[1], p1[2] + 0.07 + o[2], C.brass, { gloss: .5 });
    line('tp', [X([p1[0], 3.0, p1[2]]), X([p1[0] + 0.02, 3.1, p1[2] + 0.12])], [190, 40, 40], 0.03);
    pipe('tp', [X([p1[0], 2.82, p1[2]]), X([p1[0], 2.6, p1[2]]), X([p1[0] - 0.02, 0.45, p1[2]])], 0.035, C.copper, { gloss: .5 }, 10);
  }

  // ---- gas control valve / thermostat ----
  { const o = off('gas', t), X = p => add(p, o), c = at(100, 0.86, 0.85);
    box('gas', c[0] - 0.14 + o[0], 0.68 + o[1], c[2] - 0.06 + o[2], c[0] + 0.14 + o[0], 1.02 + o[1], c[2] + 0.1 + o[2], C.iron, { gloss: .3 });
    revolve('gas', X([c[0] - 0.05, 0.93, c[2] + 0.1]), [[0.045, 0], [0.045, 0.05]], 14, [200, 40, 40], { axis: 'z' });
    revolve('gas', X([c[0] + 0.05, 0.78, c[2] + 0.1]), [[0.055, 0], [0.055, 0.03]], 16, [220, 220, 214], { axis: 'z' });
    tube('gas', X([c[0], 0.85, c[2] - 0.06]), X(at(100, 0.3, 0.85)), 0.025, [190, 194, 200], { gloss: .6 }, 8);   // thermostat probe
    pipe('gas', [X([c[0] - 0.14, 0.85, c[2] + 0.02]), X([c[0] - 0.6, 0.85, c[2] + 0.02]), X([c[0] - 0.6, 1.6, c[2] + 0.02])], 0.04, C.iron, { gloss: .3 }, 10);
  }

  // ---- burner + pilot + flames ----
  { const o = off('burner', t), X = p => add(p, o);
    revolve('burner', X([0, 0.18, 0]), [[0.34, 0], [0.34, 0.06], [0.22, 0.09], [0.05, 0.09]], 28, [150, 156, 164], { gloss: .4 });
    line('burner', circle(X([0, 0.27, 0]), 0.28, 'y', 40), [60, 60, 64], 0.012);
    pipe('burner', [X(at(100, 0.6, 0.62)), X(at(100, 0.42, 0.24)), X([0.0, 0.24, 0.05])], 0.03, [170, 176, 184], { gloss: .5 }, 8);
    tube('burner', X([0.3, 0.22, 0.1]), X([0.36, 0.34, 0.1]), 0.015, [200, 204, 210], {}, 6);
    if (burnerOn > 0) for (let k = 0; k < 18; k++) {
      const a = k / 18 * 2 * Math.PI, fl = 0.13 + 0.03 * Math.sin(t * 17 + k * 2.1), r = 0.27;
      const b0 = X([r * Math.cos(a - 0.12), 0.27, r * Math.sin(a - 0.12)]), b1 = X([r * Math.cos(a + 0.12), 0.27, r * Math.sin(a + 0.12)]);
      const tip = X([r * 0.85 * Math.cos(a), 0.27 + fl * burnerOn, r * 0.85 * Math.sin(a)]);
      face('burner', [b0, b1, tip], k % 2 ? [90, 150, 255] : [255, 160, 60], { emissive: true, alpha: 0.9 * burnerOn });
    }
  }

  // ---- drain valve ----
  { const o = off('drain', t), X = p => add(p, o), th = 135, p0 = at(th, RJ - 0.02, 0.38), p1 = at(th, 1.0, 0.38);
    tube('drain', X(p0), X(p1), 0.05, C.white, { gloss: .3 }, 10);
    revolve('drain', X([p1[0], 0.38, p1[2]]), [[0.07, 0], [0.07, 0.06], [0.0, 0.07]], 12, [60, 120, 200], {});
    tube('drain', X(at(th, 0.94, 0.38)), X(at(th, 1.1, 0.38)), 0.042, C.white, {}, 10);
  }
}

function overlay(g, t, E, S) {
  if (S.stepIdx < 0) return;
  const { at: A, ramp, T, flow, P } = E;
  const out = 1 - ramp(T.SUMMARY - 0.4, T.SUMMARY, t), st = i => T.STEPS + i * T.STEP;
  const W = i => out * (S.stepIdx === i ? ramp(st(i), st(i) + 0.6, t) : (S.stepIdx > i ? 0.6 : 0));
  flow(g, t, [A('tank', t, [0.4, 2.85, 0.15]), A('tank', t, [0.4, 3.45, 0.15]), A('tank', t, [0.4, 3.98, 0.15])], s => [255, 90, 79], W(0), S.stepIdx === 0);
  if (W(0) > 0) { const p = P(A('tank', t, [0.4, 3.98, 0.15])); g.save(); g.globalAlpha = W(0); E.tag(g, 'HOT → FAUCETS', p[0] + 26, p[1] - 10, '#ff8a7f'); g.restore(); }
  flow(g, t, [A('dip', t, [-0.4, 3.98, 0.15]), A('dip', t, [-0.4, 3.2, 0.15]), A('dip', t, [-0.4, 0.75, 0.15]), A('tank', t, [0.0, 0.62, 0.3])], s => [79, 179, 255], W(1), S.stepIdx === 1);
  if (W(1) > 0) { const p = P(A('dip', t, [-0.4, 3.98, 0.15])); g.save(); g.globalAlpha = W(1); E.tag(g, 'COLD IN ↓', p[0] - 26, p[1] - 10, '#7fc0ff', 'right'); g.restore(); }
  const gc = [100, 0.86];
  const gv = th => [0.86 * Math.cos(100 * Math.PI / 180), 0.85, 0.86 * Math.sin(100 * Math.PI / 180)];
  flow(g, t, [A('gas', t, [gv()[0] - 0.6, 1.6, gv()[2] + 0.02]), A('gas', t, [gv()[0] - 0.6, 0.85, gv()[2] + 0.02]), A('gas', t, gv()),
    A('burner', t, [0.6 * Math.cos(100 * Math.PI / 180), 0.62, 0.6 * Math.sin(100 * Math.PI / 180)]), A('burner', t, [0, 0.24, 0.05])], s => [255, 214, 90], W(2), S.stepIdx === 2);
  if (W(2) > 0) { const p = P(A('gas', t, [gv()[0] - 0.6, 1.6, gv()[2]])); g.save(); g.globalAlpha = W(2); E.tag(g, 'GAS', p[0], p[1] - 24, '#ffd65a', 'center'); g.restore(); }
  flow(g, t, [A('flue', t, [0, 0.45, 0]), A('flue', t, [0, 3.3, 0]), A('hood', t, [0, 3.6, 0]), A('hood', t, [0, 4.25, 0])],
    s => [255 - 70 * s, 140 + 40 * s, 90 + 100 * s], W(3), S.stepIdx === 3, { r: 8 });
  if (W(3) > 0) { const p = P(A('hood', t, [0, 4.25, 0])); g.save(); g.globalAlpha = W(3); E.tag(g, '↑ EXHAUST TO OUTSIDE', p[0] + 40, p[1] + 40, '#c8c8d0', 'left'); g.restore(); }
}

window.EPISODE = {
  number: 4, title: 'The Water Heater', subtitle: 'gas, tank style · cutaway view', next: null,
  hook: ['How does your', 'water heater work?'],
  comps: {
    jacket: {}, tank: {}, flue: {},
    hood: { off: [0, 0.8, 0], dOut: 0, dIn: .9 }, dip: { off: [0, 0.8, 0], dOut: .3, dIn: .7 }, anode: { off: [0, 1.0, 0], dOut: .5, dIn: .6 },
    tp: { off: [-0.3, 0, 0.6], dOut: .7, dIn: .4 }, gas: { off: [-0.3, 0, 0.8], dOut: .9, dIn: .3 },
    burner: { off: [0, 0, 1.2], dOut: 1.1, dIn: .1 }, drain: { off: [-0.5, 0, 0.5], dOut: 1.3, dIn: 0 },
  },
  shadow: { c: [0, 0, 0], r: 1.3 },
  cams: {
    assem: { tx: 0, ty: 1.9, tz: 0, yaw: 30, pitch: 10, zoom: 235, cy: 1180 },
    over: { tx: -0.15, ty: 2.25, tz: 0.4, yaw: 30, pitch: 10, zoom: 182, cy: 880 },
    outro: { tx: 0, ty: 1.9, tz: 0, yaw: 30, pitch: 10, zoom: 185, cy: 950 },
  },
  build, overlay,
  parts: [
    { comps: ['hood', 'flue'], name: 'Flue & Draft Hood', short: 'Flue & Draft Hood',
      desc: 'Hot exhaust rises up a **pipe through the middle** of the tank, past a twisty **baffle** that slows it down to give more heat to the water.',
      anchor: ['hood', [0.3, 3.57, 0.0]], cam: { tx: 0, ty: 3.5, tz: 0, yaw: 30, pitch: 12, zoom: 280 }, side: 'R' },
    { comps: ['tp'], name: 'T&P Relief Valve', short: 'T&P Valve',
      desc: 'The **safety valve**. If the water ever gets too hot or the pressure too high, it opens and dumps water down the pipe.',
      anchor: ['tp', [-0.4, 2.95, 0.87]], cam: { tx: -0.6, ty: 2.4, tz: 1.2, yaw: 30, pitch: 10, zoom: 320 } },
    { comps: ['dip'], name: 'Cold Inlet & Dip Tube', short: 'Dip Tube',
      desc: 'Cold water enters on top, but the **dip tube** carries it all the way to the **bottom**, right where the burner heats it.',
      anchor: ['dip', [-0.4, 2.2, 0.15]], cam: { tx: -0.2, ty: 2.6, tz: 0.15, yaw: 30, pitch: 10, zoom: 250 } },
    { comps: ['anode'], name: 'Anode Rod', short: 'Anode Rod',
      desc: 'A **sacrificial** metal rod. Rust attacks it instead of your tank. Replace it every few years and your tank **lasts longer**.',
      anchor: ['anode', [0.03, 2.5, -0.38]], cam: { tx: 0, ty: 2.8, tz: -0.2, yaw: 30, pitch: 10, zoom: 250 }, side: 'R' },
    { comps: ['tank', 'jacket'], name: 'Tank & Insulation', short: 'Tank & Insulation',
      desc: 'A **glass-lined steel tank**, usually 40–50 gallons, wrapped in **foam insulation** so the water stays hot for hours.',
      anchor: ['jacket', [0.62, 2.2, -0.45]], cam: { tx: 0, ty: 1.8, tz: 0, yaw: 30, pitch: 10, zoom: 235 }, side: 'R' },
    { comps: ['gas'], name: 'Gas Valve & Thermostat', short: 'Gas Valve',
      desc: 'Its probe senses the **water temperature**. When the water cools down, it opens the gas to the burner. The dial sets the temperature.',
      anchor: ['gas', [-0.1, 0.95, 0.96]], cam: { tx: -0.45, ty: 0.95, tz: 1.5, yaw: 30, pitch: 10, zoom: 330 } },
    { comps: ['burner'], name: 'Burner & Pilot', short: 'Burner',
      desc: 'Under the tank, the burner **burns natural gas**, lit by a small pilot flame or an electronic igniter.',
      anchor: ['burner', [0.2, 0.27, 0.2]], cam: { tx: 0, ty: 0.4, tz: 1.2, yaw: 30, pitch: 18, zoom: 340 }, side: 'R' },
    { comps: ['drain'], name: 'Drain Valve', short: 'Drain Valve',
      desc: 'At the very bottom. Attach a hose here to **flush out sediment** that settles in the tank and makes it noisy and slow.',
      anchor: ['drain', [-0.75, 0.42, 0.72]], cam: { tx: -0.8, ty: 0.5, tz: 1.0, yaw: 30, pitch: 12, zoom: 330 } },
  ],
  steps: {
    title: 'Hot water on demand',
    legend: [['Hot water', '#ff5a4f'], ['Cold water', '#4fb3ff'], ['Gas', '#ffd65a']],
    items: [
      { text: 'You open a hot tap. **Hot water** leaves from the **top** of the tank, because hot water rises.', color: '#ff5a4f', focus: ['tank'] },
      { text: '**Cold water** refills through the **dip tube**, released at the bottom so it doesn’t mix with the hot.', color: '#4fb3ff', focus: ['dip', 'tank'] },
      { text: 'The **thermostat** senses cooler water and opens the **gas valve**. The **burner** lights.', color: '#ffd65a', focus: ['gas', 'burner', 'tank'] },
      { text: 'Heat rises through the tank bottom and the **flue**, warming the water. Exhaust **vents safely outside**.', color: '#ff8a3d', focus: ['flue', 'hood', 'tank'] },
    ],
  },
  summary: { L: [1, 2, 5, 7], R: [0, 3, 4, 6] },
  bigIdeaSize: 74,
  bigIdea: { lines: ['Hot water rises.', 'Cold water sinks.'], accent: 'The whole design uses it.', color: '#ff8a3d' },
  tip: 'Once a year, **drain a few gallons** to flush sediment and **test the T&P valve**. Have the anode rod checked every 3–5 years.',
};
})();
