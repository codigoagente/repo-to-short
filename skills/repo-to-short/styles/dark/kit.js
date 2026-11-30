// =====================================================================
//  OSCURO — estilo dark de repo-to-short (nacido en codigoagente.blog): fondo de terminal (#0d1014), verde ~/ (#5ee39b), Geist,
//  mascota Tilde (una ventana de terminal con vida), subtítulos grandes palabra a palabra,
//  entradas con barrido y empuje de cámara. Movimiento en 1s.
// =====================================================================
const PAL = { bg: '#0d1014', card: '#141920', card2: '#1c2430', line: 'rgba(255,255,255,0.06)', fg: '#eef1f4', mut: '#8b95a3',
  g: '#5ee39b', g2: '#7ff0b4', red: '#ff6b6b', yel: '#f1bf2c', blue: '#7cc4ff' };
const SANS = '"Geist", "Segoe UI", Arial, sans-serif', MONOF = '"Geist Mono", "Cascadia Mono", Consolas, monospace';
const TERM = { bg: '#0a0d10', fg: '#eef1f4', dim: '#8b95a3', ok: '#5ee39b', warn: '#f1bf2c', err: '#ff6b6b', key: '#7cc4ff' };
const CA_MONO = MONOF;
const font = (size, w = 800, f = SANS) => `${w} ${size}px ${f}`;
function tw(str, size, w = 800, f = SANS) { ctx.save(); ctx.font = font(size, w, f); const m = ctx.measureText(str).width; ctx.restore(); return m; }
// text(str, x, y, size, o): o = { w, f, col, align, a, maxw, sc }
function text(str, x, y, size, o = {}) {
  let s = size; if (o.maxw) while (s > 20 && tw(str, s, o.w ?? 800, o.f ?? SANS) > o.maxw) s -= 2;
  ctx.save(); ctx.globalAlpha *= o.a ?? 1; ctx.font = font(s, o.w ?? 800, o.f ?? SANS); ctx.fillStyle = o.col || PAL.fg;
  ctx.textAlign = o.align || 'center'; ctx.textBaseline = 'alphabetic';
  if (o.sc && o.sc !== 1) { ctx.translate(x, y); ctx.scale(o.sc, o.sc); ctx.fillText(str, 0, 0); } else ctx.fillText(str, x, y);
  ctx.restore(); return s;
}
function rr(x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }
function card(x, y, w, h, o = {}) {
  ctx.save(); ctx.globalAlpha *= o.a ?? 1;
  ctx.shadowColor = 'rgba(0,0,0,0.55)'; ctx.shadowBlur = 40; ctx.shadowOffsetY = 18;
  rr(x, y, w, h, o.r ?? 28); ctx.fillStyle = o.fill || PAL.card; ctx.fill(); ctx.shadowColor = 'transparent';
  ctx.lineWidth = o.lw ?? 3; ctx.strokeStyle = o.stroke || 'rgba(255,255,255,0.09)'; ctx.stroke(); ctx.restore();
}
function chip(str, x, y, size, o = {}) {   // pastilla con texto, centrada en x
  const w = tw(str, size, 700, o.f ?? SANS) + size * 1.1, h = size * 1.6;
  ctx.save(); ctx.globalAlpha *= o.a ?? 1; rr(x - w / 2, y - h * 0.72, w, h, h / 2); ctx.fillStyle = o.fill || 'rgba(94,227,155,0.14)'; ctx.fill();
  ctx.lineWidth = 2.5; ctx.strokeStyle = o.stroke || 'rgba(94,227,155,0.55)'; ctx.stroke(); ctx.restore();
  text(str, x, y, size, { w: 700, f: o.f ?? SANS, col: o.col || PAL.g, a: o.a ?? 1 });
}
const countUp = (n, t, d = 1) => Math.round(n * EZ.o3(ev(t, d))).toLocaleString('es-ES').replace(/ /g, '.');
function typed(str, t0, cps = 26) { return TT < t0 ? '' : str.slice(0, Math.floor((TT - t0) * cps)); }
function camKeys(t, K) {
  if (!K.length || t < K[0][0]) return null;
  const cam = (k) => (k[1] === 1 ? CAM0 : camOf({ z: k[1], p: [k[2], k[3]], to: [(k[2] + CX) / 2, (k[3] + 860) / 2] }));
  for (let i = K.length - 1; i >= 0; i--) if (t >= K[i][0]) { const prev = i ? cam(K[i - 1]) : CAM0; return camMix(prev, cam(K[i]), EZ.io(seg(t, K[i][0], K[i][0] + (K[i][4] ?? 0.6)))); }
  return null;
}
// ---------------------------------------------------------------- fondo
function fondo() {
  ctx.save(); screen(); ctx.fillStyle = PAL.bg; ctx.fillRect(0, 0, W, H);
  const gx = (TT * 14) % 60; ctx.strokeStyle = PAL.line; ctx.lineWidth = 1.5; ctx.beginPath();
  for (let x = -60 + gx; x < W + 60; x += 60) { ctx.moveTo(x, 0); ctx.lineTo(x, H); }
  for (let y = -60 + gx; y < H + 60; y += 60) { ctx.moveTo(0, y); ctx.lineTo(W, y); }
  ctx.stroke();
  const cx = 540 + Math.sin(TT * 0.6) * 160, cy = 820 + Math.cos(TT * 0.45) * 220;
  const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, 700); g.addColorStop(0, 'rgba(94,227,155,0.13)'); g.addColorStop(1, 'rgba(94,227,155,0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.restore();
}
// ---------------------------------------------------------------- Tilde
const hablando = () => { for (const l of VOICE.lines) if (TT >= l.t0 && TT <= l.t1) for (const w of l.words) if (TT >= w.t0 && TT < w.t1 - 0.03) return true; return false; };
// tilde(x, y, s, o): x,y = centro de los pies; s = ancho del cuerpo. o = { mood: happy|wow|think|calm, arms: rest|wave|up|point|type, aim: [x,y], look: -1..1, t0 (entrada), key }
function tilde(x, y, s, o = {}) {
  const t0 = o.t0 ?? E0, k = clamp((TT - t0) / 0.35), inY = (1 - EZ.back(k)) * 380;
  if (k <= 0) return;
  const bob = Math.sin((TT - t0) * 6.3) * s * 0.02, sq = 1 + Math.sin((TT - t0) * 12.6) * 0.015;
  const bw = s, bh = s * 0.92 * sq, by = y - s * 0.32 - bh + bob + inY, bx = x - bw / 2, lw = Math.max(5, s * 0.032);
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.globalAlpha *= 0.4; ctx.fillStyle = '#000'; ctx.beginPath(); ctx.ellipse(x, y + 6, s * 0.42, s * 0.05, 0, 0, TAU); ctx.fill(); ctx.globalAlpha /= 0.4;
  ctx.strokeStyle = PAL.g; ctx.lineWidth = lw * 1.25;
  // piernas (caminan si arms = walk)
  const step = o.arms === 'walk' ? Math.sin(TT * 12) * s * 0.06 : 0;
  ctx.beginPath(); ctx.moveTo(x - bw * 0.22, by + bh); ctx.lineTo(x - bw * 0.27 + step, y); ctx.moveTo(x + bw * 0.22, by + bh); ctx.lineTo(x + bw * 0.27 - step, y); ctx.stroke();
  // brazos
  const sh = [[bx, by + bh * 0.55], [bx + bw, by + bh * 0.55]], L = s * 0.36, ph = TT * 10;
  let ang = [Math.PI * 0.62, Math.PI * 0.38];   // reposo: hacia abajo-fuera
  const arms = o.arms || 'rest';
  if (arms === 'wave') ang = [Math.PI * 0.68, -Math.PI * 0.35 + Math.sin(ph) * 0.45];
  if (arms === 'up') ang = [-Math.PI * 0.72 + Math.sin(ph * 0.8) * 0.12, -Math.PI * 0.28 - Math.sin(ph * 0.8) * 0.12];
  if (arms === 'type') ang = [Math.PI * 0.3 + Math.sin(ph * 1.6) * 0.18, Math.PI * 0.7 - Math.cos(ph * 1.6) * 0.18];
  if (arms === 'point' && o.aim) { const side = o.aim[0] < x ? 0 : 1, a = Math.atan2(o.aim[1] - sh[side][1], o.aim[0] - sh[side][0]); ang = side ? [Math.PI * 0.62, a] : [a, Math.PI * 0.38]; }
  ctx.beginPath(); for (let i = 0; i < 2; i++) { ctx.moveTo(...sh[i]); ctx.lineTo(sh[i][0] + Math.cos(ang[i]) * L, sh[i][1] + Math.sin(ang[i]) * L); } ctx.stroke();
  // cuerpo
  ctx.shadowColor = 'rgba(94,227,155,0.35)'; ctx.shadowBlur = s * 0.12;
  rr(bx, by, bw, bh, s * 0.13); ctx.fillStyle = PAL.bg; ctx.fill(); ctx.shadowBlur = 0; ctx.lineWidth = lw; ctx.strokeStyle = PAL.g; ctx.stroke();
  ctx.save(); rr(bx, by, bw, bh, s * 0.13); ctx.clip(); ctx.fillStyle = PAL.card2; ctx.fillRect(bx, by, bw, bh * 0.18); ctx.restore();
  [PAL.red, PAL.yel, PAL.g].forEach((c, i) => { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(bx + bw * (0.13 + i * 0.1), by + bh * 0.09, s * 0.03, 0, TAU); ctx.fill(); });
  // ojos
  const mood = o.mood || 'calm', look = (o.look ?? 0) * s * 0.04, ey = by + bh * 0.42, ew = s * 0.13, eh = s * 0.19;
  const bl = ((TT + (o.key ? hash(o.key) % 3 : 0)) % 3.1) < 0.12 ? 0.12 : 1;
  ctx.fillStyle = PAL.g;
  for (const ex of [x - bw * 0.21, x + bw * 0.21]) {
    if (mood === 'happy') { ctx.lineWidth = lw * 1.2; ctx.beginPath(); ctx.arc(ex + look, ey + eh * 0.15, ew * 0.55, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke(); }
    else { const k2 = mood === 'wow' ? 1.25 : 1; const h2 = eh * k2 * bl; rr(ex - ew * k2 / 2 + look, ey - h2 / 2 + (mood === 'think' ? -eh * 0.15 : 0), ew * k2, h2, ew * 0.35); ctx.fill(); }
  }
  // boca: "~/" + cursor que parpadea o habla
  const my = by + bh * 0.8, ms = s * 0.2;
  ctx.font = font(ms, 800, MONOF); ctx.textAlign = 'right'; ctx.fillStyle = PAL.g; ctx.fillText('~/', x + ms * 0.15, my);
  const talk = hablando() && o.talk !== false, ch = talk ? ms * (0.18 + 0.5 * Math.abs(Math.sin(TT * 22))) : ms * 0.12;
  if (talk || (TT * 2) % 1 < 0.6) ctx.fillRect(x + ms * 0.25, my - ch, ms * 0.5, ch);
  ctx.restore();
}
// ---------------------------------------------------------------- etiqueta, subtítulos, entrada
function tagTop(str) { const f = () => { if (!str) return; const k = EZ.o3(ev(E0, 0.3)); ctx.save(); ctx.globalAlpha = k; chip('~/ ' + str, CX, 318, 34, { f: MONOF }); ctx.restore(); }; if (DEFER) DEFER.push(f); else f(); }
let CAP_GROUPS = null;
function capGroups() {
  if (CAP_GROUPS) return CAP_GROUPS; CAP_GROUPS = [];
  for (const l of VOICE.lines) { let g = []; l.words.forEach((w, i) => { g.push(w); const end = /[.,:;?!]$/.test(w.w) || g.length >= 3 || i === l.words.length - 1; if (end) { CAP_GROUPS.push(g); g = []; } }); }
  return CAP_GROUPS;
}
function subtitulos() {
  const f = () => {
    const G = capGroups().find((g, i, A) => TT >= g[0].t0 - 0.05 && TT < (A[i + 1] ? Math.min(A[i + 1][0].t0 - 0.05, g.at(-1).t1 + 0.6) : g.at(-1).t1 + 0.4));
    if (!G) return;
    const size = 74, words = G.map((w) => w.w.replace(/[¿?¡!]/g, (m) => m)), sp = size * 0.45;
    const ws = words.map((w) => tw(w, size, 900)), tot = ws.reduce((a, b) => a + b, 0) + sp * (words.length - 1);
    let s = 1; if (tot > 880) s = 880 / tot;
    let x = CX - (tot * s) / 2; const y = 1480, k = EZ.back(clamp((TT - G[0].t0 + 0.05) / 0.18));
    ctx.save(); ctx.translate(CX, y); ctx.scale(lerp(0.85, 1, k), lerp(0.85, 1, k)); ctx.translate(-CX, -y);
    G.forEach((w, i) => {
      const on = TT >= w.t0 - 0.02, cur = on && TT < w.t1 + 0.02, cx2 = x + (ws[i] * s) / 2;
      ctx.save(); ctx.font = font(size * s, 900); ctx.textAlign = 'center'; ctx.lineJoin = 'round';
      ctx.lineWidth = 14 * s; ctx.strokeStyle = 'rgba(5,8,10,0.9)'; ctx.globalAlpha = on ? 1 : 0.55;
      const sc = cur ? 1.1 : 1; ctx.translate(cx2, y); ctx.scale(sc, sc);
      ctx.strokeText(words[i], 0, 0); ctx.fillStyle = cur ? PAL.g : PAL.fg; ctx.fillText(words[i], 0, 0); ctx.restore();
      x += ws[i] * s + sp * s;
    });
    ctx.restore();
  };
  if (DEFER) DEFER.push(f); else f();
}
// entrada(): llamar al principio de cada escena. Barrido verde + desliza el contenido + empuje lento de cámara.
function entrada(dir = 1) {
  const k = EZ.o3(ev(E0, 0.32)), z = 1 + 0.035 * clamp((TT - E0) / 4);
  ctx.translate(CX, 900); ctx.scale(z, z); ctx.translate(-CX, -900); ctx.translate((1 - k) * 160 * dir, 0);
  const f = () => { const u = (TT - E0) / 0.28; if (u < 0 || u > 1) return; ctx.save(); screen(); const x = lerp(-W, W, EZ.io(u)) * dir; ctx.fillStyle = PAL.g; ctx.globalAlpha = 0.9; ctx.fillRect(x - 60, 0, 120, H); ctx.globalAlpha = 0.25; ctx.fillRect(x - 260, 0, 200, H); ctx.restore(); };
  if (DEFER) DEFER.push(f); else f();
}
function check(x, y, s, k) { if (k <= 0) return; ctx.save(); ctx.strokeStyle = PAL.g; ctx.lineWidth = s * 0.22; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath(); const P = [[x - s * 0.5, y], [x - s * 0.12, y + s * 0.38], [x + s * 0.55, y - s * 0.45]]; const L1 = clamp(k * 2), L2 = clamp(k * 2 - 1); ctx.moveTo(...P[0]); ctx.lineTo(lerp(P[0][0], P[1][0], L1), lerp(P[0][1], P[1][1], L1)); if (L2 > 0) ctx.lineTo(lerp(P[1][0], P[2][0], L2), lerp(P[1][1], P[2][1], L2)); ctx.stroke(); ctx.restore(); }
function cross(x, y, s, k) { if (k <= 0) return; ctx.save(); ctx.strokeStyle = PAL.red; ctx.lineWidth = s * 0.2; ctx.lineCap = 'round'; ctx.beginPath(); const a = clamp(k * 2), b = clamp(k * 2 - 1); ctx.moveTo(x - s / 2, y - s / 2); ctx.lineTo(x - s / 2 + s * a, y - s / 2 + s * a); if (b > 0) { ctx.moveTo(x + s / 2, y - s / 2); ctx.lineTo(x + s / 2 - s * b, y - s / 2 + s * b); } ctx.stroke(); ctx.restore(); }
function sparks(x, y, r, k) { if (k <= 0 || k >= 1) return; ctx.save(); ctx.strokeStyle = PAL.g; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.globalAlpha = 1 - k; for (let i = 0; i < 8; i++) { const a = i * TAU / 8; ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * r * (0.6 + k * 0.6), y + Math.sin(a) * r * (0.6 + k * 0.6)); ctx.lineTo(x + Math.cos(a) * r * (0.8 + k * 0.9), y + Math.sin(a) * r * (0.8 + k * 0.9)); ctx.stroke(); } ctx.restore(); }

const STYLE = {
  name: 'dark', paper: PAL.bg, ones: true,
  backdrop(c) { fillAll(c); },
  window(P, key, src) { ctx.save(); trace(P, true); ctx.clip(); ctx.drawImage(src, 0, 0); ctx.restore(); },
  blob(P, c) { ctx.save(); trace(P, true); ctx.fillStyle = c; ctx.fill(); ctx.restore(); },
  hero(x, y, r) { tilde(x, y + r, r * 1.6, {}); }, heroColor: PAL.g,
  post() {},
};
