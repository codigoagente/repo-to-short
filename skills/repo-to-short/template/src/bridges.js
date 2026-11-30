// Cortes secos (sin morph) y cámara con zooms por escena: TIMELINE.zooms[era] = [[t, z, x, y, dur?], ...]
const ERA_BG = new Array(40).fill('#f2ead8');
function pieceCam(era, t) { return camKeys(t, TIMELINE.zooms[era] || []); }
const BRIDGES = [];
