// =====================================================================
//  KNOW YOUR HOME — shared animation engine for the YouTube Shorts series
//  Each episode folder has index.html -> loads this file, then episode.js,
//  which sets window.EPISODE. renderFrame(t) is deterministic, so render.mjs
//  can step through it frame by frame. Opening index.html in a browser
//  plays a live, looping preview.
//
//  Every episode follows the same teaching structure:
//    0–5 s    Hook: the question a homeowner would ask
//    5–10 s   Exploded view: "let's break it down"
//    10 s →   Parts tour: one callout per primary component (5 s each)
//    then     "How the parts work together": 4 animated steps (5 s each)
//    then     All parts labelled (5 s), reassemble, big idea + homeowner tip
// =====================================================================
(function () {
const W = 1080, H = 1920;
const cv = document.getElementById('c'), ctx = cv.getContext('2d');
const mk = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; return c; };
const layerA = mk(), ca = layerA.getContext('2d');
const layerB = mk(), cb = layerB.getContext('2d');

// ---------- math ----------
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, t) => a + (b - a) * t;
const ease = t => { t = clamp(t); return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
const ramp = (t0, t1, t) => ease((t - t0) / (t1 - t0));
const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const mul = (a, s) => [a[0] * s, a[1] * s, a[2] * s];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norm = a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const DEG = Math.PI / 180;

// ---------- camera ----------
let CAM;
function setCam(c) {
  const D = 14;
  CAM = { ...c, D, cY: Math.cos(-c.yaw * DEG), sY: Math.sin(-c.yaw * DEG),
          cP: Math.cos(c.pitch * DEG), sP: Math.sin(c.pitch * DEG), f: c.zoom * D, cx: c.cx ?? 540 };
}
function rotVec(v) {
  const x1 = CAM.cY * v[0] + CAM.sY * v[2], z1 = -CAM.sY * v[0] + CAM.cY * v[2];
  return [x1, v[1] * CAM.cP - z1 * CAM.sP, v[1] * CAM.sP + z1 * CAM.cP];
}
const toCam = p => rotVec([p[0] - CAM.tx, p[1] - CAM.ty, p[2] - CAM.tz]);
function proj(c) { const zc = CAM.D - c[2]; return [CAM.cx + CAM.f * c[0] / zc, CAM.cy - CAM.f * c[1] / zc, zc]; }
const P = p => proj(toCam(p));

// ---------- primitives ----------
let prims = [];
function face(comp, pts, color, o = {}) { prims.push({ type: 'face', comp, pts, color, ...o }); }
function line(comp, pts, color, width, o = {}) { prims.push({ type: 'line', comp, pts, color, width, ...o }); }
function box(comp, x0, y0, z0, x1, y1, z1, color, o = {}) {
  const F = [
    ['-y', [[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]], [0, -1, 0]],
    ['+y', [[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]], [0, 1, 0]],
    ['-x', [[x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]], [-1, 0, 0]],
    ['+x', [[x1, y0, z0], [x1, y0, z1], [x1, y1, z1], [x1, y1, z0]], [1, 0, 0]],
    ['-z', [[x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0]], [0, 0, -1]],
    ['+z', [[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], [0, 0, 1]],
  ];
  for (const [k, pts, n] of F) if (!(o.skip && o.skip.includes(k))) face(comp, pts, color, { n, ...o });
}
const AXES = { y: [[0, 1, 0], [1, 0, 0], [0, 0, 1]], z: [[0, 0, 1], [1, 0, 0], [0, 1, 0]], x: [[1, 0, 0], [0, 1, 0], [0, 0, 1]] };
// surface of revolution; profile = [[r, h], ...] along the axis
function revolve(comp, c, profile, seg, color, o = {}) {
  const [a, u, v] = AXES[o.axis || 'y'], ang0 = o.arc ? o.arc[0] : (o.angle || 0), span = o.arc ? o.arc[1] - o.arc[0] : 2 * Math.PI;
  const pt = (r, h, j) => { const t = ang0 + j / seg * span; return add(c, add(add(mul(u, r * Math.cos(t)), mul(v, r * Math.sin(t))), mul(a, h))); };
  for (let i = 0; i < profile.length - 1; i++) {
    const [r0, h0] = profile[i], [r1, h1] = profile[i + 1];
    for (let j = 0; j < seg; j++) {
      const tm = ang0 + (j + .5) / seg * span, dh = h1 - h0, dr = r1 - r0;
      const n = norm(add(add(mul(u, Math.cos(tm) * dh), mul(v, Math.sin(tm) * dh)), mul(a, -dr)));
      face(comp, [pt(r0, h0, j), pt(r0, h0, j + 1), pt(r1, h1, j + 1), pt(r1, h1, j)], color,
        { n: o.twoSided ? undefined : n, ...o, ...(o.dotsOn === i ? { dots: o.dots } : { dots: 0 }) });
    }
  }
  const [rb, hb] = profile[0], [rt, ht] = profile[profile.length - 1];
  const cap = (r, h) => Array.from({ length: seg }, (_, j) => pt(r, h, j));
  if (o.arc) return;
  if (rb > 0 && o.capStart !== false) face(comp, cap(rb, hb), o.capColor || color, { n: mul(a, -1), ...o, dots: 0 });
  if (rt > 0 && o.capEnd !== false) face(comp, cap(rt, ht), o.capColor || color, { n: a, ...o, dots: 0 });
}
function tube(comp, p0, p1, r, color, o = {}, seg = 14) {
  const a = norm(sub(p1, p0));
  const u = norm(cross(a, Math.abs(a[1]) < .9 ? [0, 1, 0] : [1, 0, 0])), v = cross(a, u);
  const pt = (p, j) => { const t = j / seg * 2 * Math.PI; return add(p, add(mul(u, r * Math.cos(t)), mul(v, r * Math.sin(t)))); };
  for (let j = 0; j < seg; j++) {
    const tm = (j + .5) / seg * 2 * Math.PI;
    face(comp, [pt(p0, j), pt(p0, j + 1), pt(p1, j + 1), pt(p1, j)], color, { n: add(mul(u, Math.cos(tm)), mul(v, Math.sin(tm))), ...o });
  }
  face(comp, Array.from({ length: seg }, (_, j) => pt(p0, j)), color, { n: mul(a, -1), ...o });
  face(comp, Array.from({ length: seg }, (_, j) => pt(p1, j)), color, { n: a, ...o });
}
function pipe(comp, pts, r, color, o = {}, seg = 12) {
  for (let i = 0; i < pts.length - 1; i++) {
    const d = norm(sub(pts[i + 1], pts[i])), e = i < pts.length - 2 ? r * 0.9 : 0;
    tube(comp, pts[i], add(pts[i + 1], mul(d, e)), r, color, o, seg);
  }
}
// ring of points in a plane: axis 'y' (horizontal circle), 'z' (facing front) or 'x'
function circle(c, r, axis = 'y', n = 56) {
  const [, u, v] = AXES[axis];
  return Array.from({ length: n + 1 }, (_, j) => { const t = j / n * 2 * Math.PI; return add(c, add(mul(u, r * Math.cos(t)), mul(v, r * Math.sin(t)))); });
}
function helix(a, b, r, turns, n = 120) {
  const d = norm(sub(b, a)), u = norm(cross(d, Math.abs(d[1]) < .9 ? [0, 1, 0] : [1, 0, 0])), v = cross(d, u);
  return Array.from({ length: n + 1 }, (_, k) => { const s = k / n, t = s * turns * 2 * Math.PI;
    return add(add(a, mul(sub(b, a), s)), add(mul(u, r * Math.cos(t)), mul(v, r * Math.sin(t)))); });
}

// ---------- rasterize ----------
const LW = norm([-0.45, 0.85, 0.6]);
function prepare() {
  const Lc = rotVec(LW), out = [];
  for (const p of prims) {
    const cs = p.pts.map(toCam), sp = cs.map(proj);
    let depth = 0; for (const s of sp) depth += s[2]; depth = depth / sp.length + (p.bias || 0);
    if (p.type === 'line') { out.push({ ...p, sp, depth }); continue; }
    let cen = [0, 0, 0]; for (const c of cs) cen = add(cen, c); cen = mul(cen, 1 / cs.length);
    const V = norm([-cen[0], -cen[1], CAM.D - cen[2]]);
    let n;
    if (p.n) { n = rotVec(p.n); if (dot(n, V) < -0.02) continue; }
    else { n = norm(cross(sub(cs[1], cs[0]), sub(cs[2], cs[0]))); if (dot(n, V) < 0) n = mul(n, -1); }
    const diff = Math.max(0, dot(n, Lc));
    const h = norm(add(Lc, V)), spec = Math.pow(Math.max(0, dot(n, h)), p.shine || 22) * (p.gloss || 0.1);
    const k = (p.emissive ? 0.9 : 0.40) + (p.emissive ? 0.1 : 0.70) * diff;
    const col = p.color.map(v => Math.round(clamp(v * k + 255 * spec, 0, 255)));
    out.push({ ...p, sp, depth, col });
  }
  out.sort((a, b) => b.depth - a.depth);
  return out;
}
function drawPrim(g, p) {
  g.globalAlpha = p.alpha ?? 1;
  if (p.type === 'line') {
    g.strokeStyle = `rgb(${p.color})`; g.lineWidth = Math.max(1, p.width * CAM.zoom); g.lineCap = 'round'; g.lineJoin = 'round';
    g.beginPath(); p.sp.forEach((s, i) => i ? g.lineTo(s[0], s[1]) : g.moveTo(s[0], s[1])); g.stroke();
    g.globalAlpha = 1; return;
  }
  const s = p.sp, fill = `rgb(${p.col})`;
  g.beginPath(); s.forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); g.closePath();
  g.fillStyle = fill; g.fill(); if ((p.alpha ?? 1) > 0.9) { g.strokeStyle = fill; g.lineWidth = 1; g.stroke(); }
  const L = (u, v, t) => [lerp(u[0], v[0], t), lerp(u[1], v[1], t)];
  if (p.fins) {
    const [a, b, c, d] = s;
    g.strokeStyle = `rgba(${p.col.map(v => v * .62 | 0)},0.9)`; g.lineWidth = Math.max(1, CAM.zoom * 0.006);
    g.beginPath();
    for (let i = 1; i < p.fins; i++) { const t = i / p.fins, A = L(a, b, t), B = L(d, c, t); g.moveTo(A[0], A[1]); g.lineTo(B[0], B[1]); }
    g.stroke();
    if (p.tubes) {
      g.strokeStyle = 'rgba(196,118,62,0.75)'; g.lineWidth = Math.max(1.2, CAM.zoom * 0.011);
      g.beginPath();
      for (let i = 1; i < p.tubes; i++) { const t = i / p.tubes, A = L(a, d, t), B = L(b, c, t); g.moveTo(A[0], A[1]); g.lineTo(B[0], B[1]); }
      g.stroke();
    }
  }
  if (p.dots && s.length === 4) {
    const [a, b, c, d] = s, [nu, nv] = p.dots, r = Math.max(1, CAM.zoom * 0.011);
    g.fillStyle = `rgba(${p.col.map(v => v * .35 | 0)},0.9)`;
    for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) {
      const u = (i + .5) / nu, v = (j + .5) / nv, A = L(a, b, u), B = L(d, c, u), q = L(A, B, v);
      g.beginPath(); g.arc(q[0], q[1], r, 0, 7); g.fill();
    }
  }
  g.globalAlpha = 1;
}

// ---------- 2D helpers ----------
const FONT = 'Inter, "DejaVu Sans", sans-serif';
const ACCENT = '#56c8ff';
function rrect(g, x, y, w, h, r) { g.beginPath(); g.roundRect(x, y, w, h, r); }
function layoutRich(g, text, maxW, size) {
  const toks = []; text.split('**').forEach((seg, i) => seg.split(/(\s+)/).forEach(w => w && toks.push({ w, b: i % 2 === 1 })));
  const lines = []; let cur = [], cw = 0;
  for (const tk of toks) {
    g.font = `${tk.b ? 700 : 400} ${size}px ${FONT}`; const w = g.measureText(tk.w).width, sp = /^\s+$/.test(tk.w);
    if (sp && !cur.length) continue;
    if (!sp && cw + w > maxW && cur.length) { while (cur.length && /^\s+$/.test(cur[cur.length - 1].w)) cw -= cur.pop().ww; lines.push({ t: cur, w: cw }); cur = []; cw = 0; }
    cur.push({ ...tk, ww: w }); cw += w;
  }
  if (cur.length) lines.push({ t: cur, w: cw });
  return lines;
}
function drawRich(g, lines, x, y, size, lh, col, bcol, align = 'left') {
  g.textBaseline = 'alphabetic';
  lines.forEach((ln, i) => {
    let cx = align === 'center' ? x - ln.w / 2 : x;
    for (const tk of ln.t) { g.font = `${tk.b ? 700 : 400} ${size}px ${FONT}`; g.fillStyle = tk.b ? bcol : col; g.fillText(tk.w, cx, y + i * lh); cx += tk.ww; }
  });
}
function caption(g, text, a, accent = ACCENT, badge = null, kicker = null) {
  if (a <= 0) return;
  const size = 44, lh = 58, x = 64, w = W - 128, pad = 40, top = 1265 + (1 - a) * 30, kh = kicker ? 52 : 0;
  const lines = layoutRich(g, text, w - pad * 2 - (badge ? 78 : 0), size);
  const h = pad * 2 + lines.length * lh - (lh - size) + 6 + kh;
  g.save(); g.globalAlpha = a;
  rrect(g, x, top, w, h, 30); g.fillStyle = 'rgba(10,16,30,0.88)'; g.fill();
  g.lineWidth = 3; g.strokeStyle = accent; g.stroke();
  if (kicker) { g.font = `700 30px ${FONT}`; g.letterSpacing = '5px'; g.fillStyle = accent; g.fillText(kicker, x + pad, top + pad + 22); g.letterSpacing = '0px'; }
  let tx = x + pad;
  if (badge) { g.beginPath(); g.arc(x + pad + 28, top + pad + 22 + kh, 30, 0, 7); g.fillStyle = accent; g.fill();
    g.fillStyle = '#0a1020'; g.font = `700 34px ${FONT}`; g.textAlign = 'center'; g.fillText(badge, x + pad + 28, top + pad + 34 + kh); g.textAlign = 'left'; tx += 78; }
  drawRich(g, lines, tx, top + pad + size - 4 + kh, size, lh, '#e8eef7', accent);
  g.restore();
}
function header(g, tag, title, sub, a) {
  if (a <= 0) return;
  g.save(); g.globalAlpha = a; g.textAlign = 'left';
  g.font = `700 32px ${FONT}`; g.letterSpacing = '6px'; g.fillStyle = ACCENT; g.fillText(tag, 64, 170);
  g.letterSpacing = '0px'; g.font = `700 58px ${FONT}`; g.fillStyle = '#ffffff'; g.fillText(title, 64, 238);
  if (sub) { g.font = `400 34px ${FONT}`; g.fillStyle = '#9fb0c8'; g.fillText(sub, 64, 290); }
  g.restore();
}
function arrowHead(g, x0, y0, x1, y1, s) {
  const a = Math.atan2(y1 - y0, x1 - x0);
  g.beginPath(); g.moveTo(x1, y1); g.lineTo(x1 - s * Math.cos(a - .5), y1 - s * Math.sin(a - .5));
  g.lineTo(x1 - s * Math.cos(a + .5), y1 - s * Math.sin(a + .5)); g.closePath(); g.fill();
}
function anchorDot(g, x, y, t, col = ACCENT) {
  const p = (t * 1.4) % 1;
  g.save(); g.globalAlpha *= (1 - p); g.beginPath(); g.arc(x, y, 12 + p * 26, 0, 7); g.strokeStyle = col; g.lineWidth = 3; g.stroke(); g.restore();
  g.beginPath(); g.arc(x, y, 11, 0, 7); g.fillStyle = col; g.fill();
  g.beginPath(); g.arc(x, y, 5, 0, 7); g.fillStyle = '#ffffff'; g.fill();
}
// animated particle flow along a polyline of WORLD points
function flow(g, t, pts, colFn, a, hi = true, o = {}) {
  if (a <= 0 || pts.length < 2) return;
  const sp = pts.map(P), segL = []; let L = 0;
  for (let i = 1; i < sp.length; i++) { const l = Math.hypot(sp[i][0] - sp[i - 1][0], sp[i][1] - sp[i - 1][1]) || 0.01; segL.push(l); L += l; }
  const at = d => { let i = 0; while (i < segL.length - 1 && d > segL[i]) { d -= segL[i]; i++; } const u = clamp(d / segL[i]);
    return [lerp(sp[i][0], sp[i + 1][0], u), lerp(sp[i][1], sp[i + 1][1], u)]; };
  g.save(); g.globalAlpha = a;
  const c0 = colFn(0.5).map(v => v | 0);
  g.strokeStyle = `rgba(${c0},${hi ? 0.45 : 0.25})`; g.lineWidth = o.width || (hi ? 14 : 9); g.lineCap = 'round'; g.lineJoin = 'round';
  g.beginPath(); sp.forEach((s, i) => i ? g.lineTo(s[0], s[1]) : g.moveTo(s[0], s[1])); g.stroke();
  const gap = o.gap || 34, offs = (t * (o.speed || (hi ? 150 : 90))) % gap;
  g.shadowBlur = hi ? 18 : 8;
  for (let d = offs; d < L; d += gap) {
    const [x, y] = at(d), c = colFn(d / L).map(v => v | 0);
    g.shadowColor = `rgb(${c})`; g.fillStyle = `rgb(${c})`;
    g.beginPath(); g.arc(x, y, o.r || (hi ? 9 : 6), 0, 7); g.fill();
  }
  g.restore();
}
const hex = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
function tag(g, text, x, y, col, align = 'left', size = 30) {
  g.save(); g.font = `700 ${size}px ${FONT}`; g.textAlign = align; g.lineWidth = 8; g.strokeStyle = 'rgba(6,10,20,0.85)';
  g.strokeText(text, x, y); g.fillStyle = col; g.fillText(text, x, y); g.restore();
}

// ---------- engine ----------
function run(ep) {
  const N = ep.parts.length, SEG = 5, STEP = 5, NS = ep.steps.items.length;
  const T = { EXPLODE: 5, PARTS: 10, SEG, STEP };
  T.STEPS = T.PARTS + N * SEG; T.SUMMARY = T.STEPS + NS * STEP; T.ASSEMBLE = T.SUMMARY + 5; T.END = T.ASSEMBLE + 10;
  const DURATION = T.END;
  const comp = id => ep.comps[id] || {};
  const explode = (id, t) => { const c = comp(id);
    return ease((t - T.EXPLODE - (c.dOut || 0)) / 3) * (1 - ease((t - T.ASSEMBLE - (c.dIn || 0)) / 2.6)); };
  const off = (id, t) => mul(comp(id).off || [0, 0, 0], explode(id, t));
  const at = (id, t, p) => add(p, off(id, t));
  const fade = (id, t) => 1 - clamp(explode(id, t) * 1.6);

  // camera path
  const A = ep.cams.assem, O = ep.cams.over, OUT = ep.cams.outro || { ...A, zoom: A.zoom * 0.78, cy: 960 };
  const KEYS = [{ t: 0, ...A, yaw: A.yaw - 17 }, { t: T.EXPLODE, ...A, yaw: A.yaw + 7 }, { t: 9.6, ...O }];
  let prev = O;
  ep.parts.forEach((p, i) => { const s = T.PARTS + i * SEG, c = { cy: 880, ...p.cam };
    KEYS.push({ t: s, ...prev }, { t: s + 1.1, ...c }); prev = c; });
  KEYS.push({ t: T.STEPS, ...prev }, { t: T.STEPS + 1.4, ...O }, { t: T.ASSEMBLE, ...O, yaw: O.yaw + 4 },
    { t: T.ASSEMBLE + 3.6, ...OUT }, { t: T.END, ...OUT, yaw: OUT.yaw + 18 });
  const camAt = t => {
    let i = 0; while (i < KEYS.length - 2 && t >= KEYS[i + 1].t) i++;
    const a = KEYS[i], b = KEYS[i + 1], u = ease((t - a.t) / (b.t - a.t || 1)), o = {};
    for (const k of ['tx', 'ty', 'tz', 'yaw', 'pitch', 'zoom', 'cy']) o[k] = lerp(a[k] ?? 0, b[k] ?? 0, u);
    return o;
  };

  const E = { T, explode, off, at, fade, P, ramp, ease, lerp, clamp, add, mul, sub, norm, face, line, box, revolve, tube, pipe, circle, helix,
              flow, arrowHead, tag, hex, FONT, ACCENT, get CAM() { return CAM; } };
  const SERIES = `KNOW YOUR HOME · EP. ${ep.number}`;

  function background(g, t) {
    const grd = g.createLinearGradient(0, 0, 0, H); grd.addColorStop(0, '#0b1324'); grd.addColorStop(1, '#060a14'); g.fillStyle = grd; g.fillRect(0, 0, W, H);
    g.save(); g.strokeStyle = 'rgba(86,200,255,0.05)'; g.lineWidth = 2;
    const o = (t * 6) % 60;
    for (let x = -60 + o; x < W; x += 60) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); }
    for (let y = -60 + o; y < H; y += 60) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
    const rg = g.createRadialGradient(540, 900, 50, 540, 900, 900); rg.addColorStop(0, 'rgba(40,90,160,0.25)'); rg.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = rg; g.fillRect(0, 0, W, H); g.restore();
  }

  function renderFrame(t) {
    setCam(camAt(t));
    background(ctx, t);
    if (ep.shadow) { const s = ep.shadow, c = P(s.c), rx = s.r * CAM.f / c[2], ry = rx * Math.max(0.12, Math.sin(CAM.pitch * DEG)) * 0.9;
      ctx.save(); ctx.translate(c[0], c[1] + 6); ctx.scale(1, ry / rx);
      const rg = ctx.createRadialGradient(0, 0, rx * 0.3, 0, 0, rx); rg.addColorStop(0, 'rgba(0,0,0,0.55)'); rg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(0, 0, rx, 0, 7); ctx.fill(); ctx.restore(); }

    // focus state
    const S = { t, partIdx: -1, stepIdx: -1, focus: [], fa: 0, dim: 0.28, T };
    if (t >= T.PARTS && t < T.STEPS) {
      S.partIdx = Math.min(N - 1, Math.floor((t - T.PARTS) / SEG)); const s = T.PARTS + S.partIdx * SEG;
      S.focus = ep.parts[S.partIdx].comps; S.fa = ramp(s + 0.35, s + 1.1, t) * (1 - ramp(s + SEG - 0.35, s + SEG, t));
      S.local = t - s;
    } else if (t >= T.STEPS && t < T.SUMMARY) {
      S.stepIdx = Math.min(NS - 1, Math.floor((t - T.STEPS) / STEP)); const s = T.STEPS + S.stepIdx * STEP;
      S.focus = ep.steps.items[S.stepIdx].focus || []; S.dim = 0.5;
      S.fa = ramp(s + 0.2, s + 0.8, t) * (1 - ramp(s + STEP - 0.3, s + STEP, t));
      S.local = t - s;
    }

    prims = [];
    ep.build(t, E, S);
    const list = prepare();
    ca.clearRect(0, 0, W, H); cb.clearRect(0, 0, W, H);
    for (const p of list) drawPrim(S.fa > 0 && S.focus.includes(p.comp) ? cb : ca, p);
    ctx.save();
    if (S.fa > 0) { ctx.globalAlpha = lerp(1, S.dim, S.fa); ctx.filter = `saturate(${1 - 0.7 * S.fa}) brightness(${1 - 0.3 * S.fa})`; }
    ctx.drawImage(layerA, 0, 0); ctx.restore();
    if (S.fa > 0) {
      ctx.save(); ctx.shadowColor = `rgba(86,200,255,${0.95 * S.fa})`; ctx.shadowBlur = 45; ctx.drawImage(layerB, 0, 0);
      ctx.shadowBlur = 0; ctx.filter = `brightness(${1 + 0.15 * S.fa})`; ctx.drawImage(layerB, 0, 0); ctx.restore();
    }

    if (ep.overlay) ep.overlay(ctx, t, E, S);

    // ---- intro ----
    { const a = ramp(0.2, 1.0, t) * (1 - ramp(4.3, 5.0, t));
      if (a > 0) { ctx.save(); ctx.globalAlpha = a; ctx.textAlign = 'center';
        ctx.font = `700 34px ${FONT}`; ctx.letterSpacing = '8px'; ctx.fillStyle = ACCENT; ctx.fillText(SERIES, 540, 240);
        ctx.letterSpacing = '0px'; ctx.font = `700 ${ep.hookSize || 92}px ${FONT}`; ctx.fillStyle = '#fff';
        ep.hook.forEach((l, i) => ctx.fillText(l, 540, 365 + i * 105));
        ctx.globalAlpha = a * ramp(1.2, 2.0, t);
        ctx.font = `400 42px ${FONT}`; ctx.fillStyle = '#b8c6da';
        ctx.fillText('Every part, what it does,', 540, 365 + ep.hook.length * 105 - 20);
        ctx.fillText('and how they all work together.', 540, 365 + ep.hook.length * 105 + 36);
        ctx.restore(); } }
    caption(ctx, ep.explodeLine || "Let's break it down, **part by part.**", ramp(5.2, 5.8, t) * (1 - ramp(9.3, 9.9, t)));
    header(ctx, 'KNOW YOUR HOME', ep.title, ep.subtitle, ramp(5.2, 5.9, t) * (1 - ramp(T.STEPS - .4, T.STEPS, t)));

    // ---- part callouts ----
    if (S.partIdx >= 0) {
      const p = ep.parts[S.partIdx], s = T.PARTS + S.partIdx * SEG;
      const a = ramp(s + 0.5, s + 1.1, t) * (1 - ramp(s + SEG - 0.35, s + SEG, t));
      if (a > 0) {
        const an = P(at(p.anchor[0], t, p.anchor[1]));
        ctx.save(); ctx.globalAlpha = a;
        const fs = p.name.length > 22 ? 46 : 54;
        ctx.font = `700 ${fs}px ${FONT}`; const tw = ctx.measureText(p.name).width;
        const bw = Math.min(W - 128, tw + 150), bx = p.side === 'R' ? W - 64 - bw : 64, by = 345, bh = 118;
        const lx = clamp(an[0], bx + 60, bx + bw - 60), ly = by + bh, prog = ramp(s + 0.6, s + 1.3, t);
        ctx.strokeStyle = ACCENT; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.moveTo(lx, ly); ctx.lineTo(lerp(lx, an[0], prog), lerp(ly, an[1], prog)); ctx.stroke();
        if (prog > 0.95) anchorDot(ctx, an[0], an[1], t);
        rrect(ctx, bx, by, bw, bh, 26); ctx.fillStyle = 'rgba(10,16,30,0.9)'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = ACCENT; ctx.stroke();
        ctx.beginPath(); ctx.arc(bx + 62, by + bh / 2, 36, 0, 7); ctx.fillStyle = ACCENT; ctx.fill();
        ctx.fillStyle = '#0a1020'; ctx.font = `700 40px ${FONT}`; ctx.textAlign = 'center'; ctx.fillText(String(S.partIdx + 1), bx + 62, by + bh / 2 + 14);
        ctx.textAlign = 'left'; ctx.fillStyle = '#fff'; ctx.font = `700 ${fs}px ${FONT}`; ctx.fillText(p.name, bx + 120, by + bh / 2 + fs * 0.35);
        ctx.restore();
        caption(ctx, p.desc, a);
      }
      ctx.save(); ctx.globalAlpha = ramp(T.PARTS, T.PARTS + .5, t) * (1 - ramp(T.STEPS - .4, T.STEPS, t));
      ep.parts.forEach((_, i) => { ctx.beginPath(); ctx.arc(W - 64 - (N - 1 - i) * 30, 225, i === S.partIdx ? 10 : 7, 0, 7);
        ctx.fillStyle = i === S.partIdx ? ACCENT : i < S.partIdx ? 'rgba(86,200,255,0.55)' : 'rgba(255,255,255,0.22)'; ctx.fill(); });
      ctx.restore();
    }

    // ---- how the parts work together ----
    if (t >= T.STEPS - 0.5 && t < T.SUMMARY + 0.5) {
      const ha = ramp(T.STEPS, T.STEPS + .6, t) * (1 - ramp(T.SUMMARY - .4, T.SUMMARY, t));
      header(ctx, 'HOW THE PARTS WORK TOGETHER', ep.steps.title, null, ha);
      if (ep.steps.legend) { ctx.save(); ctx.globalAlpha = ha; ctx.font = `700 30px ${FONT}`;
        let lx = 64; for (const [lbl, col] of ep.steps.legend) {
          ctx.beginPath(); ctx.arc(lx + 12, 290, 12, 0, 7); ctx.fillStyle = col; ctx.fill();
          ctx.fillStyle = '#dfe7f2'; ctx.fillText(lbl, lx + 34, 301); lx += ctx.measureText(lbl).width + 80; }
        ctx.restore(); }
      if (S.stepIdx >= 0) { const s = T.STEPS + S.stepIdx * STEP, st = ep.steps.items[S.stepIdx];
        caption(ctx, st.text, ramp(s + .15, s + .7, t) * (1 - ramp(s + STEP - .3, s + STEP, t)), st.color, String(S.stepIdx + 1)); }
    }

    // ---- summary ----
    { const a = ramp(T.SUMMARY, T.SUMMARY + .7, t) * (1 - ramp(T.ASSEMBLE - .4, T.ASSEMBLE, t));
      if (a > 0) {
        header(ctx, 'KNOW YOUR HOME', 'All the parts', null, a);
        const items = ep.parts.map((p, i) => ({ i, p, an: P(at(p.anchor[0], t, p.anchor[1])) }));
        ctx.save(); ctx.globalAlpha = a;
        for (const side of ['L', 'R']) {
          const its = ep.summary[side].map(i => items[i]).sort((u, v) => u.an[1] - v.an[1]);
          let lastY = 300;
          its.forEach((it, k) => {
            ctx.font = `700 34px ${FONT}`;
            const y = Math.min(Math.max(lastY + 76, it.an[1] - 30), 1500); lastY = y;
            const tw = ctx.measureText(it.p.short).width, bw = tw + 90, bh = 60;
            const bx = side === 'L' ? 40 : W - 40 - bw, appear = ramp(T.SUMMARY + .2 + k * .15, T.SUMMARY + .7 + k * .15, t);
            ctx.globalAlpha = a * appear;
            const ex = side === 'L' ? bx + bw : bx;
            ctx.strokeStyle = 'rgba(86,200,255,0.9)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(ex, y + bh / 2); ctx.lineTo(it.an[0], it.an[1]); ctx.stroke();
            ctx.beginPath(); ctx.arc(it.an[0], it.an[1], 8, 0, 7); ctx.fillStyle = ACCENT; ctx.fill();
            rrect(ctx, bx, y, bw, bh, 30); ctx.fillStyle = 'rgba(10,16,30,0.92)'; ctx.fill(); ctx.strokeStyle = ACCENT; ctx.stroke();
            ctx.beginPath(); ctx.arc(bx + 32, y + bh / 2, 20, 0, 7); ctx.fillStyle = ACCENT; ctx.fill();
            ctx.fillStyle = '#0a1020'; ctx.font = `700 26px ${FONT}`; ctx.textAlign = 'center'; ctx.fillText(String(it.i + 1), bx + 32, y + bh / 2 + 9);
            ctx.textAlign = 'left'; ctx.fillStyle = '#fff'; ctx.font = `700 34px ${FONT}`; ctx.fillText(it.p.short, bx + 64, y + bh / 2 + 12);
          });
        }
        ctx.restore();
      } }

    // ---- outro: big idea + homeowner tip + follow ----
    { const t0 = T.ASSEMBLE, a = ramp(t0 + 0.6, t0 + 1.4, t);
      if (a > 0) { ctx.save(); ctx.globalAlpha = a; ctx.textAlign = 'center';
        ctx.font = `700 34px ${FONT}`; ctx.letterSpacing = '8px'; ctx.fillStyle = ACCENT; ctx.fillText('THE BIG IDEA', 540, 250);
        ctx.letterSpacing = '0px'; ctx.font = `700 ${ep.bigIdeaSize || 76}px ${FONT}`; ctx.fillStyle = '#fff';
        ep.bigIdea.lines.forEach((l, i) => ctx.fillText(l, 540, 350 + i * 88));
        ctx.globalAlpha = a * ramp(t0 + 2.0, t0 + 2.8, t); ctx.fillStyle = ep.bigIdea.color || '#ff8a3d';
        ctx.fillText(ep.bigIdea.accent, 540, 350 + ep.bigIdea.lines.length * 88);
        ctx.restore();
        const tipA = ramp(t0 + 3.6, t0 + 4.3, t) * (1 - ramp(t0 + 7.6, t0 + 8.0, t));
        caption(ctx, ep.tip, tipA, '#5fe08a', null, 'HOMEOWNER TIP');
        caption(ctx, `Follow **Know Your Home** to understand the next system in your house: ${ep.next ? `**${ep.next}**` : 'coming soon'}.`,
          ramp(t0 + 8.0, t0 + 8.5, t), ACCENT);
      } }
  }

  window.renderFrame = renderFrame;
  window.DURATION = DURATION;
  window.TIMELINE = T;
  window.ready = document.fonts.load(`700 40px Inter`).then(() => document.fonts.load(`400 40px Inter`)).then(() => true);
  if (!navigator.webdriver) {
    window.ready.then(() => { const t0 = performance.now();
      const loop = () => { renderFrame(((performance.now() - t0) / 1000) % DURATION); requestAnimationFrame(loop); }; loop(); });
  }
}

window.KYH = { run };
})();
