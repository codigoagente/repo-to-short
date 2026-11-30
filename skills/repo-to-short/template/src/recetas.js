// RECETAS v2 (estilo oscuro + Tilde). Cada escena: fondo, entrada, contenido, Tilde, etiqueta y subtítulos.
const R = {};
const at = (sc, w, d = 0) => (w ? VW(sc.linea, w) + d : E0 + 0.15 + d);
const IDX = (sc) => SPEC.indexOf(sc);
function base(sc) { fondo(); ctx.save(); entrada(IDX(sc) % 2 ? -1 : 1); }
function fin(sc, def) {
  ctx.restore();
  const T = Object.assign({}, def, sc.tilde || {});
  if (T.s) tilde(T.x, T.y, T.s, { mood: T.mood, arms: T.arms, aim: T.aim, look: T.look, t0: E0 + (T.d ?? 0.1), key: sc.linea });
  tagTop(sc.tag); subtitulos();
}
const LADO = (sc) => (IDX(sc) % 2 ? { x: 820, aimX: 420 } : { x: 230, aimX: 640 });
// titulo grande: lineas (hiLinea en verde), Tilde grande debajo
R.titulo = (sc) => {
  base(sc);
  const n = sc.lineas.length, size = sc.size || (n > 2 ? 104 : 124), y0 = sc.y0 || 520;
  sc.lineas.forEach((s, i) => {
    const t = E0 + 0.1 + i * 0.22, k = EZ.back(ev(t, 0.3)), hi = i === sc.hiLinea;
    if (k <= 0) return;
    if (hi) { const w = Math.min(tw(s, size, 900), 900) + 50, kk = EZ.o3(ev(at(sc, sc.en), 0.25)); ctx.save(); ctx.fillStyle = PAL.g; ctx.globalAlpha = 0.95; rr(CX - w / 2, y0 + i * size * 1.12 - size * 0.86, w * kk, size * 1.12, 18); ctx.fill(); ctx.restore(); }
    text(s, CX, y0 + i * size * 1.12, size, { w: 900, col: hi && ev(at(sc, sc.en), 0.25) > 0.5 ? PAL.bg : PAL.fg, sc: k, maxw: 900 });
  });
  if (sc.signo) text(sc.signo, 840, 1080, 170, { w: 900, col: PAL.g, sc: EZ.back(ev(at(sc, sc.en), 0.3)) });
  sparks(CX, 1250, 300, ev(at(sc, sc.en), 0.5));
  fin(sc, { x: CX, y: 1340, s: 300, mood: sc.mood || 'wow', arms: sc.arms || 'up' });
};
// número que sube, etiqueta y extra
R.numero = (sc) => {
  base(sc);
  const t = at(sc, sc.en), k = EZ.back(ev(t - 0.1, 0.3));
  const str = (sc.pre || '') + countUp(sc.n, t - 0.1, sc.dur || 0.8) + (sc.suf || '');
  if (k > 0) text(str, CX, 760, sc.size || 280, { w: 900, col: PAL.g, sc: k, maxw: 920 });
  sparks(CX, 660, 420, ev(t + 0.2, 0.6));
  if (sc.etiqueta) text(sc.etiqueta, CX, 880, 60, { w: 700, a: EZ.o3(ev(t + 0.1, 0.3)), maxw: 900 });
  if (sc.extra) chip(sc.extra, CX, 1000, 44, { a: EZ.o3(ev(at(sc, sc.extraEn), 0.3)) });
  const L = LADO(sc); fin(sc, { x: L.x, y: 1330, s: 230, mood: sc.mood || 'wow', arms: 'up' });
};
// lista con checks que entran deslizando
R.lista = (sc) => {
  base(sc);
  let y = 470; if (sc.titulo) { text(sc.titulo, CX, 470, 84, { w: 900, sc: EZ.back(ev(E0 + 0.05, 0.3)), maxw: 900 }); y = 640; }
  const n = sc.items.length, gap = sc.gap || (n > 3 ? 130 : 160), size = sc.isize || 66;
  sc.items.forEach((it, i) => {
    const t = at(sc, it.en, -0.1), k = EZ.o3(ev(t, 0.3)), yy = y + i * gap;
    if (k <= 0) return;
    ctx.save(); ctx.globalAlpha = k; ctx.translate((1 - k) * 220, 0);
    card(90, yy - size * 1.05, 860, size * 1.6, { r: 24, fill: it.hi ? 'rgba(94,227,155,0.16)' : PAL.card, stroke: it.hi ? PAL.g : undefined });
    check(170, yy - size * 0.28, size * 0.6, ev(t + 0.12, 0.3));
    text(it.s, 240, yy, size, { w: 700, align: 'left', col: it.hi ? PAL.g : PAL.fg, maxw: 680 });
    ctx.restore();
  });
  const L = LADO(sc); fin(sc, { x: L.x, y: 1340, s: 200, mood: sc.mood || 'happy', arms: 'point', aim: [L.aimX, y] });
};
// terminal que se escribe sola, Tilde tecleando
R.terminal = (sc) => {
  base(sc);
  const x = 80, y = 430, w = 880, h = sc.h || 560, fs = sc.size || 34;
  card(x, y, w, h, { fill: TERM.bg, stroke: 'rgba(94,227,155,0.45)', r: 26 });
  ctx.save(); rr(x, y, w, 64, 26); ctx.clip(); ctx.fillStyle = PAL.card2; ctx.fillRect(x, y, w, 64); ctx.restore();
  [PAL.red, PAL.yel, PAL.g].forEach((c, i) => { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x + 40 + i * 32, y + 32, 10, 0, TAU); ctx.fill(); });
  text('~/proyecto', x + w / 2, y + 42, 26, { w: 500, f: MONOF, col: PAL.mut });
  let ly = y + 120, last = null;
  sc.lineas.forEach((l) => {
    const t = at(sc, l.en, l.d ?? -0.2); if (TT < t) return;
    const s = l.prompt ? typed(l.s, t, 30) : (TT >= t ? l.s : ''), pre = l.prompt ? '$ ' : '';
    ctx.save(); ctx.font = font(fs, 600, MONOF); ctx.textAlign = 'left'; ctx.fillStyle = l.prompt ? PAL.g : (TERM[l.col] || TERM.fg);
    const full = pre + s; let fsz = fs; while (fsz > 18 && ctx.measureText(pre + l.s).width > w - 70) { fsz -= 1; ctx.font = font(fsz, 600, MONOF); }
    ctx.globalAlpha = l.prompt ? 1 : EZ.o3(ev(t, 0.2)); ctx.fillText(full, x + 34, ly); last = [x + 34 + ctx.measureText(full).width, ly, fsz]; ctx.restore();
    ly += fs * 1.6;
  });
  if (last && (TT * 2.2) % 1 < 0.6) { ctx.fillStyle = PAL.g; ctx.fillRect(last[0] + 6, last[1] - last[2] * 0.85, last[2] * 0.55, last[2]); }
  const L = LADO(sc); fin(sc, { x: L.x, y: 1350, s: 210, mood: 'calm', arms: 'type', look: L.x > 500 ? -1 : 1 });
};
// captura en tarjeta con borde verde y acercamiento
R.captura = (sc) => {
  base(sc);
  const img = asset(sc.img), iw = img ? img.naturalWidth : 1600, ih = img ? img.naturalHeight : 900;
  let y = 430; if (sc.titulo) { text(sc.titulo, CX, 470, sc.tsize || 76, { w: 900, sc: EZ.back(ev(E0 + 0.05, 0.3)), maxw: 900 }); y = 540; }
  const w0 = 900, h = Math.min(sc.maxh || 560, w0 * ih / iw), w = h * iw / ih, x = CX - w / 2;
  const k = EZ.back(ev(E0 + 0.1, 0.4)), z = 1 + 0.06 * clamp((TT - E0) / 4);
  ctx.save(); ctx.translate(CX, y + h / 2); ctx.scale(k * z, k * z); ctx.rotate((1 - k) * -0.08); ctx.translate(-CX, -(y + h / 2));
  card(x - 10, y - 10, w + 20, h + 20, { fill: PAL.card, stroke: PAL.g, lw: 4, r: 22 });
  ctx.save(); rr(x, y, w, h, 14); ctx.clip(); if (img) ctx.drawImage(img, x, y, w, h); ctx.restore(); ctx.restore();
  if (sc.bajo) chip(sc.bajo, CX, Math.min(y + h + 90, 1170), 50, { a: EZ.o3(ev(at(sc, sc.bajoEn), 0.3)) });
  const L = LADO(sc); fin(sc, { x: L.x, y: 1400, s: 170, mood: 'wow', arms: 'point', aim: [CX, y + h / 2] });
};
// dos columnas: izquierda tachada en rojo, derecha en verde
R.compara = (sc) => {
  base(sc);
  const col = (o, x, good, t) => {
    const k = EZ.back(ev(t, 0.35)); if (k <= 0) return;
    ctx.save(); ctx.translate(x, 700); ctx.scale(k, k); ctx.translate(-x, -700);
    card(x - 205, 440, 410, 560, { fill: good ? 'rgba(94,227,155,0.12)' : 'rgba(255,107,107,0.08)', stroke: good ? PAL.g : 'rgba(255,107,107,0.6)', lw: 4 });
    text(o.titulo, x, 560, 64, { w: 900, col: good ? PAL.g : PAL.red, maxw: 370 });
    (o.items || []).forEach((s, i) => text(s, x, 690 + i * 90, o.size || 54, { w: 700, maxw: 370, col: good ? PAL.fg : PAL.mut }));
    if (good) check(x, 900, 80, ev(t + 0.25, 0.3)); else cross(x, 900, 70, ev(t + 0.25, 0.3));
    ctx.restore();
  };
  col(sc.izq, 250, false, at(sc, sc.izq.en, -0.15)); col(sc.der, 690, true, at(sc, sc.der.en, -0.15));
  text('vs', 470, 720, 60, { w: 900, f: MONOF, col: PAL.mut, a: EZ.o3(ev(E0 + 0.3, 0.3)) });
  fin(sc, { x: 470, y: 1350, s: 200, mood: 'think', arms: 'rest' });
};
// tarjetas numeradas (1 a 4)
R.tarjetas = (sc) => {
  base(sc);
  text(sc.titulo, CX, 480, 88, { w: 900, sc: EZ.back(ev(E0 + 0.05, 0.3)), maxw: 900 });
  if (sc.sub) text(sc.sub, CX, 550, 40, { w: 500, f: MONOF, col: PAL.mut, a: EZ.o3(ev(at(sc, sc.subEn), 0.3)) });
  const n = sc.items.length, cols = n <= 3 ? 1 : 2, w = cols === 1 ? 820 : 405, h = cols === 1 ? 150 : 190, y0 = 620;
  sc.items.forEach((s, i) => {
    const x = cols === 1 ? 120 : 110 + (i % 2) * 435, y = y0 + Math.floor(i / cols) * (h + 30), t = at(sc, sc.en, 0) + i * 0.3, k = EZ.back(ev(t, 0.3));
    if (k <= 0) return;
    ctx.save(); ctx.translate(x + w / 2, y + h / 2); ctx.scale(k, k); ctx.translate(-(x + w / 2), -(y + h / 2));
    card(x, y, w, h, { r: 24 }); text(String(i + 1), x + 60, y + h / 2 + 30, 84, { w: 900, col: PAL.g, f: MONOF });
    text(s, x + 115, y + h / 2 + 20, sc.isize || (cols === 1 ? 58 : 46), { w: 700, align: 'left', maxw: w - 140 }); ctx.restore();
  });
  const L = LADO(sc); fin(sc, { x: L.x, y: 1370, s: 190, mood: 'happy', arms: 'wave' });
};
// CTA YouTube: ~/<MARCA.url> tecleado; busca: X
R.cta_yt = (sc) => {
  base(sc);
  text(MARCA.titulo, CX, 520, 64, { w: 700, a: EZ.o3(ev(E0 + 0.05, 0.3)) });
  const t = VW(sc.linea, MARCA.url), str = '~/' + MARCA.url, s = typed(str, t - 0.2, 40);
  ctx.save(); ctx.font = font(76, 800, MONOF); ctx.textAlign = 'left'; const wTot = ctx.measureText(str).width, x0 = CX - wTot / 2;
  ctx.fillStyle = PAL.g; ctx.fillText(s.slice(0, 2), x0, 680); ctx.fillStyle = PAL.fg; ctx.fillText(s.slice(2), x0 + ctx.measureText('~/').width, 680);
  if ((TT * 2) % 1 < 0.6) { ctx.fillStyle = PAL.g; ctx.fillRect(x0 + ctx.measureText(s).width + 8, 616, 40, 72); } ctx.restore();
  if (sc.busca) chip('busca: ' + sc.busca, CX, 830, 46, { a: EZ.o3(ev(t + 0.4, 0.3)) });
  sparks(CX, 650, 500, ev(t + 0.3, 0.6));
  fin(sc, { x: CX, y: 1340, s: 280, mood: 'happy', arms: 'wave' });
};
R.cta_fb = (sc) => {
  base(sc);
  text(MARCA.tituloFb, CX, 520, 70, { w: 800, a: EZ.o3(ev(E0 + 0.05, 0.3)) });
  ctx.save(); ctx.font = font(70, 800, MONOF); ctx.textAlign = 'center'; ctx.fillStyle = PAL.g; ctx.fillText('~/' + MARCA.url, CX, 660); ctx.restore();
  const t = VW(sc.linea, MARCA.palabraFb), k = EZ.back(ev(t - 0.1, 0.3));
  if (k > 0) { ctx.save(); ctx.translate(CX, 820); ctx.scale(k, k); chip(MARCA.chipFb, 0, 0, 46); ctx.restore(); }
  const by = 940 + Math.abs(Math.sin(TT * 6)) * 30; if (k > 0) { ctx.save(); ctx.strokeStyle = PAL.g; ctx.lineWidth = 10; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(CX, by); ctx.lineTo(CX, by + 90); ctx.moveTo(CX - 40, by + 50); ctx.lineTo(CX, by + 90); ctx.lineTo(CX + 40, by + 50); ctx.stroke(); ctx.restore(); }
  fin(sc, { x: 780, y: 1340, s: 250, mood: 'happy', arms: 'point', aim: [CX, 1000] });
};
