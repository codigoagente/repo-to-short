  // MÚSICA v2 — pulso suave con bajo, whoosh en cada corte, pop en cada golpe, teclas al escribir, campanita en la web
  const T = TIMELINE, cu = T.cues, D = T.duration;
  to = 'm';
  const prog = [['A2', 'E3', 'C4'], ['F2', 'C3', 'A3'], ['C3', 'G3', 'E4'], ['G2', 'D3', 'B3']];
  const roots = ['A1', 'F1', 'C2', 'G1'];
  for (let t = 0, i = 0; t < D; t += 4 * BEAT, i++) { pad(t, Math.min(D, t + 4 * BEAT + 0.1), prog[i % 4], 0.022, { type: 'triangle', cut: 1100, att: 0.15, rel: 0.25, send: 0.3 }); for (let b = 0; b < 4 && t + b * BEAT < D; b++) bass(t + b * BEAT, nz(roots[i % 4]), 0.09); }
  for (let t = 0; t < D; t += E8) noiseHit(t, 0.03, 'highpass', 7000, 1, 0.012, 0.2);
  to = 's';
  T.cuts.forEach((t) => { sweep(Math.max(0, t - 0.28), t + 0.02, 0.07, 500, 5200, 0); sub(t, 0.08); });
  const notes = ['E5', 'A5', 'C6', 'E6', 'G5', 'B5', 'D6', 'E6', 'A5', 'C6'];
  T.hits.forEach((t, i) => { blip(t, nz(notes[i % notes.length]), nz(notes[i % notes.length]) * 1.5, 0.09, 0.07, 0); });
  (T.keys || []).forEach(([t0, t1]) => { for (let t = t0; t < t1; t += E16 / 2) noiseHit(t, 0.02, 'bandpass', 4200, 3, 0.03, 0.15); });
  if (cu.url) chime(cu.url, [nz('E5'), nz('A5'), nz('E6')], 0.08, 0);
