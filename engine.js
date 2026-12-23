// The game engine: the same drawing code as the original game files, shared by every game.
// makeEngine(canvas, chart) returns functions that draw the game, or only its characters, at time t.
window.NLS = { charts: {}, audio: {} };
function makeEngine(canvas, C, opt = {}) {
const g = canvas.getContext('2d', { alpha: !!opt.alpha });
let TEXT = [
  { title: 'Can your eyes play this song?', sub: 'No drums. Just your body.', bg: '#FFC83D' },
  { title: 'Just blink', sub: 'Eyes only. Nothing else moves.', next: 'Next: one finger', bg: '#58B7FF' },
  { title: 'Add one finger', sub: 'Blink. Blink, tap tap.', next: 'Next: your toes', bg: '#3DDC97' },
  { title: 'Now your toes', sub: 'Blink, toe toe. Blink, tap tap.', next: 'Next: the wink', bg: '#B78BFF' },
  { title: 'Wink instead', sub: 'Left eye first, then right eye.', next: 'Last one: all together', bg: '#FF6B52' },
  { title: 'Which level broke you?', sub: 'Tell me in the comments.', bg: '#FFC83D' },
];
let COL = { eyes: '#FFD84D', finger: '#4CC9F0', toes: '#FF6FAE' };
const INK = '#1B1424', PANEL = '#251C33', SKIN = '#FF8F5E', SKIN_D = '#D9653A', WHITE = '#FFF9EF';
let NAMES = { toes: 'TOES', finger: 'FINGER' };
const HERO = {                                             // Part 2: left lane = fist, right lane = tongue
  TEXT: [
    { title: 'Can your tongue play this song?', sub: 'Part 2. Harder than it looks.', bg: '#FF6B52' },
    { title: 'Just blink', sub: 'Easy. For now.', next: 'Next: your tongue', bg: '#FFC83D' },
    { title: 'Add your tongue', sub: 'Blink. Blink, bleh bleh.', next: 'Next: your fist', bg: '#58B7FF' },
    { title: 'Now punch', sub: 'Blink, punch punch. Blink, bleh bleh.', next: 'Next: swap them', bg: '#3DDC97' },
    { title: 'Swap them!', sub: 'Blink, bleh bleh. Blink, punch punch.', next: 'Last one: all together', bg: '#B78BFF' },
    { title: 'Which level broke you?', sub: 'Tell me in the comments.', bg: '#FF6B52' },
  ],
  COL: { eyes: '#FFD84D', finger: '#FF6FAE', toes: '#4CC9F0' }, NAMES: { toes: 'PUNCH', finger: 'TONGUE' } };
const SPEED = {                                            // Part 3: score from 0, faster every level
  TEXT: [
    { title: 'Can you beat the speed?', sub: 'You start at 0. Every level is faster.', bg: '#3DDC97' },
    { title: 'Just blink', sub: 'Slow and easy.', next: 'Next: one finger, faster', bg: '#58B7FF' },
    { title: 'Add one finger', sub: 'Blink, tap tap. Blink.', next: 'Next: your tongue, faster', bg: '#FFC83D' },
    { title: 'Add your tongue', sub: 'Blink, tap tap. Blink, bleh.', next: 'Same moves, faster', bg: '#B78BFF' },
    { title: 'Faster!', sub: 'Blink, tap tap. Blink, bleh.', next: 'Last level: max speed', bg: '#FF9F43' },
    { title: 'MAX SPEED', sub: 'Blink, tap tap. Blink, bleh.', next: 'Last one: all together', bg: '#FF6152' },
    { title: 'What was your score?', sub: 'Comment it: 0 to 5.', bg: '#3DDC97' },
  ],
  COL: { eyes: '#FFD84D', finger: '#4CC9F0', toes: '#FF6FAE' }, NAMES: { toes: 'TONGUE', finger: 'FINGER' } };
const SUIT = '#3557E0', CAPE = '#E8313F';
const FONT = '"Segoe UI Black","Arial Black",sans-serif';
// ----------------------------------------------------
const X = { toes: 205, eyes: 540, finger: 875 }, HIT = 1120, TOP = 490, BOT = 1500;
const PARTS = ['toes', 'eyes', 'finger'], UNLOCK = { eyes: 1, finger: 2, toes: 3 };
let HEROIC = false, FAST = false, FIN = 5;          // FIN = index of the ending
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const mix = (a, b, k) => a + (b - a) * k;
const ease = k => 1 - Math.pow(1 - clamp(k), 3);
const back = k => { k = clamp(k) - 1; return 1 + 2.7 * k * k * k + 1.7 * k * k; };

function rr(x, y, w, h, r) { g.beginPath(); g.roundRect(x, y, w, h, r); }
function el(x, y, a, b, rot = 0) { g.beginPath(); g.ellipse(x, y, a, b, rot, 0, 7); }
function paint(fill, w = 7) { g.fillStyle = fill; g.fill(); if (w) { g.lineWidth = w; g.strokeStyle = INK; g.stroke(); } }
function text(s, x, y, size, col, maxW = 940) {
  g.font = `900 ${size}px ${FONT}`;
  const w = g.measureText(s).width; if (w > maxW) g.font = `900 ${size * maxW / w}px ${FONT}`;
  g.fillStyle = col; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, x, y);
}
// 0..1 contact curve: quick approach, full contact exactly on the hit, softer release
function press(t, kinds, pre = .07, hold = .05, post = .16) {
  let m = 0;
  for (const h of C.hits) {
    const d = t - h.t; if (d < -pre || d > hold + post || !kinds.includes(h.kind)) continue;
    m = Math.max(m, d < 0 ? 1 + d / pre : d < hold ? 1 : 1 - (d - hold) / post);
  }
  return m;
}
// position in bars; every bar can have its own length, so the song may speed up
const segAt = t => { let s = C.segs[0]; for (const q of C.segs) if (q.t <= t + 1e-6) s = q; else break; return s; };
const pos = t => { const s = segAt(t); return s.bar + (t - s.t) / s.len; };
const timeOf = b => { const s = C.segs[Math.min(C.segs.length - 1, Math.max(0, Math.floor(b + 1e-6)))]; return s.t + (b - s.bar) * s.len; };
const levelAt = t => { const b = pos(t) + 1e-6; let l = 0; C.starts.forEach((s, i) => { if (b >= s) l = i + 1; }); return l; };
const levelStart = l => l === 0 ? -9 : timeOf(C.starts[l - 1]);
function setup() {
  if (!C.segs) { C.segs = []; for (let b = 0; b * C.bar < C.duration + C.bar; b++) C.segs.push({ t: C.lead + b * C.bar, bar: b, len: C.bar, rate: 1 });
    C.starts = [0, 1, 2, 3, 4].map(i => C.introBars + i * C.levelBars); }
  FIN = C.starts.length;
  if (C.theme === 'hero') { HEROIC = true; ({ TEXT, COL, NAMES } = HERO); }
  if (C.theme === 'speed') { FAST = true; ({ TEXT, COL, NAMES } = SPEED); }
}

function icon(kind, x, y, k = 1) {
  g.save(); g.translate(x, y); g.scale(k, k); g.strokeStyle = INK; g.fillStyle = INK; g.lineWidth = 9; g.lineCap = 'round';
  const lid = cx => { g.beginPath(); g.arc(cx, -13, 25, .35, Math.PI - .35); g.stroke();
    for (const a of [.8, Math.PI / 2, Math.PI - .8]) { g.beginPath(); g.moveTo(cx + Math.cos(a) * 25, -13 + Math.sin(a) * 25); g.lineTo(cx + Math.cos(a) * 38, -13 + Math.sin(a) * 38); g.stroke(); } };
  if (kind === 'eyes') { lid(-52); lid(52); }
  if (kind === 'winkL' || kind === 'winkR') lid(0);
  if ((HEROIC && kind === 'finger') || (FAST && kind === 'toes')) { g.beginPath(); g.moveTo(-46, -20); g.quadraticCurveTo(0, 6, 46, -20); g.stroke();
    g.beginPath(); g.moveTo(-19, -8); g.lineTo(-19, 14); g.arc(0, 14, 19, Math.PI, 0, true); g.lineTo(19, -8); g.closePath(); g.fill(); g.restore(); return; }
  if (HEROIC && kind === 'toes') { for (let i = 0; i < 4; i++) { rr(-38 + i * 19, -30, 16, 32, 8); g.fill(); } rr(-38, 6, 73, 24, 11); g.fill(); rr(24, -8, 22, 30, 10); g.fill(); g.restore(); return; }
  if (kind === 'finger') { rr(-10, -29, 20, 40, 10); g.fill(); rr(-10, -4, 52, 32, 13); g.fill(); rr(-30, 2, 30, 18, 9); g.fill(); }
  if (kind === 'toes') { el(-34, -5, 14, 19); g.fill(); [[-6, -13, 10], [16, -10, 9], [35, -3, 8], [51, 7, 7]].forEach(([a, b, r]) => { el(a, b, r, r * 1.25); g.fill(); });
    g.beginPath(); g.moveTo(-46, 27); g.quadraticCurveTo(5, -4, 54, 29); g.closePath(); g.fill(); }
  g.restore();
}
function tile(h, y, a = 1, sx = 1, sy = 1) {
  const wink = h.kind.startsWith('wink'), w = wink ? 124 : 236, H = 58;
  const x = X[h.part] + (h.kind === 'winkL' ? -66 : h.kind === 'winkR' ? 66 : 0);
  g.save(); g.globalAlpha *= a; g.translate(x, y); g.scale(sx, sy);
  rr(-w / 2, -H / 2 + 6, w, H, 20); paint(INK, 7);
  rr(-w / 2, -H / 2, w, H, 20); paint(COL[h.part], 7);
  icon(h.kind, 0, 0, .74);
  g.restore();
}

function eye(cx, cy, open, look, r = 64) {
  el(cx, cy, r, r * 1.08); paint(WHITE, 8);
  g.save(); el(cx, cy, r - 3, r * 1.08 - 3); g.clip();
  el(cx + look.x * 20, cy + look.y * 22, 30, 32); g.fillStyle = INK; g.fill();
  el(cx + look.x * 20 + 11, cy + look.y * 22 - 12, 10, 10); g.fillStyle = WHITE; g.fill();
  if (open < .98) { const b = cy - r * 1.15 + (1 - open) * r * 2.4;
    g.beginPath(); g.moveTo(cx - 90, cy - 100); g.lineTo(cx + 90, cy - 100); g.lineTo(cx + 90, b - 14); g.quadraticCurveTo(cx, b + 14, cx - 90, b - 14); g.closePath(); paint(SKIN_D, 7); }
  g.restore();
  el(cx, cy, r, r * 1.08); g.lineWidth = 8; g.strokeStyle = INK; g.stroke();
  if (open < .15) { g.lineCap = 'round'; g.lineWidth = 9; g.beginPath(); g.arc(cx, cy - 12, 46, .3, Math.PI - .3); g.stroke();
    for (const a of [.75, Math.PI / 2, Math.PI - .75]) { g.beginPath(); g.moveTo(cx + Math.cos(a) * 46, cy - 12 + Math.sin(a) * 46); g.lineTo(cx + Math.cos(a) * 64, cy - 12 + Math.sin(a) * 64); g.stroke(); } }
}
function face(t, lv, bob) {
  const L = press(t, ['eyes', 'winkL'], .05, .09, .1), R = press(t, ['eyes', 'winkR'], .05, .09, .1), any = Math.max(L, R);
  // pupils follow the next thing to do
  const nx = C.hits.find(h => h.t > t + .03 && h.t < t + 1.3), aim = nx ? { x: (X[nx.part] - 540) / 335 * .9, y: nx.part === 'eyes' ? -.8 : -.35 } : { x: 0, y: 0 };
  const prev = [...C.hits].reverse().find(h => h.t <= t + .03), k = prev ? ease((t - .0 - prev.t) / .16) : 1;
  const from = prev ? { x: (X[prev.part] - 540) / 335 * .9, y: prev.part === 'eyes' ? -.8 : -.35 } : aim;
  const look = { x: mix(from.x, aim.x, k), y: mix(from.y, aim.y, k) };
  g.save(); g.translate(540, 1500); g.scale(1 + bob * .014, 1 - bob * .018); g.translate(-540, -1500);
  if (HEROIC) { const w = Math.sin(pos(t) * Math.PI * 2) * 8;               // cape, suit, badge
    g.beginPath(); g.moveTo(440, 1380); g.quadraticCurveTo(372 + w, 1430, 352 + w, 1560); g.lineTo(728 + w, 1560); g.quadraticCurveTo(708 + w, 1430, 640, 1380); g.closePath(); paint(CAPE, 8); }
  rr(410, 1405, 260, 170, 80); paint(HEROIC ? SUIT : '#7A5CFF', 8);       // shirt
  g.beginPath(); g.moveTo(540, 1050); g.quadraticCurveTo(505, 985, 470, 1000); g.quadraticCurveTo(512, 1015, 520, 1056); g.moveTo(540, 1050); g.quadraticCurveTo(570, 965, 622, 985); g.quadraticCurveTo(572, 1005, 560, 1056); g.closePath(); paint(SKIN_D, 7);
  el(345, 1262, 30, 42); paint(SKIN_D, 8); el(735, 1262, 30, 42); paint(SKIN_D, 8);  // ears
  el(540, 1240, 198, 208); paint(SKIN, 9);
  g.save(); el(540, 1240, 194, 204); g.clip();                             // headband = the eye target
  g.beginPath(); g.moveTo(330, 1088); g.quadraticCurveTo(540, 1066, 750, 1088); g.lineTo(750, 1158); g.quadraticCurveTo(540, 1140, 330, 1158); g.closePath(); paint(WHITE, 7);
  if (any > 0) { g.globalAlpha = any; g.fillStyle = COL.eyes; g.fill(); g.globalAlpha = 1; }
  g.restore();
  if (HEROIC) { g.beginPath(); g.moveTo(352, 1190); g.quadraticCurveTo(450, 1140, 540, 1184); g.quadraticCurveTo(630, 1140, 728, 1190);
    g.quadraticCurveTo(738, 1300, 640, 1326); g.quadraticCurveTo(570, 1322, 540, 1272); g.quadraticCurveTo(510, 1322, 440, 1326); g.quadraticCurveTo(342, 1300, 352, 1190); g.closePath(); paint(SUIT, 8); }
  eye(456, 1238, 1 - L, look); eye(624, 1238, 1 - R, look);
  g.lineCap = 'round'; g.strokeStyle = INK;
  if (!HEROIC) { el(400, 1330, 24, 14); g.fillStyle = '#FF6B4A'; g.fill(); el(680, 1330, 24, 14); g.fill(); }
  // mouth: calm, focused, then struggling; pulls to the winking side
  const lick = HEROIC || FAST ? press(t, [FAST ? 'toes' : 'finger']) : 0;                          // the hero sticks the tongue out too
  const pull = (R - L) * 26, y = 1362; g.lineWidth = 10; g.beginPath();
  if (lick > 0) {} else if (lv === FIN) { g.moveTo(480, y - 10); g.quadraticCurveTo(540, y + 62, 600, y - 10); g.closePath(); paint('#8E2340', 9); }
  else if (lv >= 4) { g.moveTo(488 + pull, y); for (let i = 0; i < 4; i++) g.quadraticCurveTo(501 + i * 26 + pull, y + (i % 2 ? 18 : -18), 514 + i * 26 + pull, y); g.stroke(); }
  else if (lv >= 2) { el(540 + pull, y, 20, 15 + any * 6); paint('#8E2340', 8); }
  else { g.moveTo(498, y - 6); g.quadraticCurveTo(540, y + 28, 582, y - 6); g.stroke(); }
  if (lick > 0) { el(540, y, 40, 22); paint('#8E2340', 8); const l = 46 * lick; g.beginPath(); g.moveTo(516, y); g.lineTo(516, y + l - 10); g.arc(540, y + l - 10, 24, Math.PI, 0, true); g.lineTo(564, y); g.closePath(); paint(FAST ? COL.toes : COL.finger, 7); }
  if (lv >= 4 && lv < FIN) for (const [sx, o] of [[742, 0], [336, .5]]) { const p = (pos(t) * (FAST ? 1.5 : 1) + o) % 1; g.globalAlpha = 1 - p; el(sx, 1150 + p * 110, 13, 19); paint('#8FE3FF', 6); g.globalAlpha = 1; }
  g.restore();
}
function foot(t, bob) {
  const p = press(t, ['toes']);
  g.save(); g.translate(14, 200 - bob * 5 - p * 26); g.scale(.88, .88);
  const toes = [[143, 1206, 36, 47], [203, 1186, 25, 35], [247, 1194, 23, 31], [284, 1209, 20, 27], [314, 1229, 17, 23]];
  g.beginPath(); g.moveTo(104, 1262); g.bezierCurveTo(90, 1350, 150, 1390, 140, 1540); g.lineTo(272, 1540); g.bezierCurveTo(268, 1420, 338, 1370, 334, 1268); g.bezierCurveTo(300, 1210, 140, 1190, 104, 1262); g.closePath(); paint(SKIN, 9);
  toes.forEach(([x, y, a, b], i) => { const u = p * (18 - i * 3); el(x, y - u, a * (1 + p * .08), b * (1 + p * .1)); paint(SKIN, 8);
    el(x, y - u - b * .42, a * .52, b * .3); g.fillStyle = COL.toes; g.fill(); });
  // cover the joint between toes and foot
  g.save(); g.beginPath(); g.moveTo(112, 1264); g.bezierCurveTo(145, 1206, 296, 1222, 326, 1272); g.lineTo(300, 1330); g.lineTo(130, 1330); g.closePath(); g.fillStyle = SKIN; g.fill(); g.restore();
  g.restore();
}
function hand(t, bob) {
  const p = press(t, ['finger']), u = p * 44;
  g.save(); g.translate(0, 16 - bob * 5);
  rr(842, 1400, 120, 150, 30); paint(SKIN, 9);
  rr(834, 1158 - u, 60, 240 + u, 30); paint(SKIN, 9);
  rr(846, 1168 - u, 36, 34, 15); g.fillStyle = COL.finger; g.fill();
  rr(818, 1296, 168, 150, 52); paint(SKIN, 9);
  rr(838, 1284, 52, 56, 0); g.fillStyle = SKIN; g.fill();
  [[893, 40], [930, 38], [964, 32]].forEach(([x, w]) => { rr(x - w / 2, 1278, w, 84, 18); paint(SKIN, 8); });
  g.save(); g.translate(842, 1392); g.rotate(.5); rr(-26, -56, 52, 104, 26); paint(SKIN, 8); g.restore();
  g.restore();
}

function fist(t, bob) {
  const p = press(t, ['toes']);
  g.save(); g.translate(0, 34 - bob * 5 - p * 62);
  rr(152, 1370, 106, 300, 30); paint(SKIN, 9);
  g.beginPath(); g.moveTo(132, 1376); g.lineTo(278, 1376); g.lineTo(264, 1440); g.lineTo(146, 1440); g.closePath(); paint(CAPE, 9);   // cuff
  rr(116, 1196, 178, 184, 50); paint(SUIT, 9);
  for (let i = 0; i < 4; i++) { rr(114 + i * 45, 1176, 46, 96, 21); paint(SUIT, 8); }
  g.save(); g.translate(212, 1306); g.rotate(-.16); rr(-78, -27, 150, 54, 27); paint(SUIT, 8); g.restore();
  g.restore();
}
function mouth(t, bob) {
  const kind = FAST ? 'toes' : 'finger', p = press(t, [kind], .08, .06, .17), y = 1296 - bob * 5 - p * 58, h = mix(16, 46, p);   // jumps to the target and goes "bleh"
  g.save(); if (FAST) g.translate(X.toes - X.finger, 0);
  el(875, y, 112, h + 28); paint(CAPE, 9);                                  // lips
  el(875, y, 84, h); paint('#5A1230', 7);
  if (p > .3) { g.save(); el(875, y, 80, h - 3); g.clip(); rr(805, y - h - 14, 140, 34, 10); paint(WHITE, 6); g.restore(); }
  if (p > 0) { const l = 150 * p, w = 48;                                   // tongue hangs out, wide and floppy
    g.beginPath(); g.moveTo(875 - w, y + 4); g.lineTo(875 - w - 4, y + l - 30); g.quadraticCurveTo(875 - w, y + l + 14, 875, y + l + 14); g.quadraticCurveTo(875 + w, y + l + 14, 875 + w + 4, y + l - 30); g.lineTo(875 + w, y + 4); g.closePath(); paint(COL[kind], 8);
    g.lineCap = 'round'; g.lineWidth = 7; g.strokeStyle = 'rgba(27,20,36,.4)'; g.beginPath(); g.moveTo(875, y + 16); g.lineTo(875, y + l * .62); g.stroke(); }
  g.restore();
}

function mandala(t, lv) {                                                    // turns with the music, so it speeds up too
  g.save(); g.translate(540, 1240); g.rotate(pos(t) * Math.PI / 4);
  const cols = ['#7A5CFF', '#FF6FAE', '#4CC9F0'];
  for (let r = 0; r < 3; r++) { g.save(); const n = 14, d = 272 - r * 20; g.rotate(r % 2 ? Math.PI / n : 0);
    for (let i = 0; i < n; i++) { g.rotate(Math.PI * 2 / n); g.globalAlpha = .5; g.beginPath(); g.moveTo(0, -d + 70); g.quadraticCurveTo(-42 + r * 6, -d + 20, 0, -d - 22); g.quadraticCurveTo(42 - r * 6, -d + 20, 0, -d + 70); g.closePath(); g.fillStyle = cols[r]; g.fill(); g.globalAlpha = .8; g.lineWidth = 4; g.strokeStyle = INK; g.stroke(); }
    g.restore(); }
  g.restore();
}
function scoreBoard(t) {
  const n = C.passes.filter(p => p <= t).length, last = C.passes[n - 1] ?? -9, d = t - last, pop = d < .45 ? Math.pow(1 - d / .45, 2) : 0;
  rr(150, 184, 780, 88, 44); paint(INK, 0);
  text('SCORE', 292, 230, 44, WHITE); text('SPEED x' + segAt(t).rate.toFixed(1), 766, 230, 40, WHITE, 250);
  if (d < .6) for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6, r = 80 + ease(d / .6) * 70; g.globalAlpha = 1 - d / .6; el(540 + Math.cos(a) * r, 228 + Math.sin(a) * r * .8, 10, 10); g.fillStyle = i % 2 ? COL.toes : WHITE; g.fill(); } g.globalAlpha = 1;
  g.save(); g.translate(540, 228); g.scale(1 + pop * .28, 1 + pop * .28); el(0, 0, 68, 68); paint(COL.eyes, 9); text(String(n), 0, 3, 92, INK); g.restore();
}
function plusOne(t) {                                                         // flies from the face into the score
  const p = C.passes.find(p => t < p && t > p - .4); if (!p) return;
  const k = 1 - (p - t) / .4, e = k * k, y = mix(1000, 240, e), s = mix(1.15, .6, e);
  g.save(); g.translate(540, y); g.scale(s, s); g.font = `900 190px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = 30; g.strokeStyle = INK; g.strokeText('+1', 0, 0); g.fillStyle = COL.eyes; g.fillText('+1', 0, 0); g.restore();
}

function draw(t) {
  const lv = levelAt(t), since = t - levelStart(lv), T = TEXT[lv];
  const now = pos(t), bp = ((now * 4) % 1 + 1) % 1, bob = Math.pow(1 - bp, 3);
  g.globalAlpha = 1;
  g.fillStyle = lv ? TEXT[lv - 1].bg : T.bg; g.fillRect(0, 0, 1080, 1920);
  g.fillStyle = T.bg; el(540, 1000, ease(since / .45) * 1250, ease(since / .45) * 1250); g.fill();

  // level bar, or the score
  if (FAST) scoreBoard(t);
  else for (let i = 1; i <= 4; i++) {
    const x = 270 + (i - 1) * 138, done = lv === FIN ? 1 : clamp((now - C.starts[i - 1]) / (C.starts[i] - C.starts[i - 1]));
    rr(x, 228, 126, 24, 12); g.fillStyle = 'rgba(27,20,36,.22)'; g.fill();
    if (done > 0) { g.save(); rr(x, 228, 126, 24, 12); g.clip(); g.fillStyle = INK; g.fillRect(x, 228, 126 * done, 24); g.restore(); }
  }
  const left = lv < FIN ? C.starts[lv] - now : 9, nextUp = lv >= 1 && lv < FIN && left <= (FAST ? .34 : .5);
  const count = lv === 0 ? Math.ceil((C.starts[0] - now) * 4 - 1e-6) : 99;
  let k = lv ? back(since / .3) : 1, title = T.title, sub = T.sub;
  if (count <= 3) { title = String(count); sub = 'Eyes ready'; k = 1 + .25 * bob; }
  if (nextUp) { title = TEXT[lv].next; sub = 'Get ready'; k = back((t - timeOf(C.starts[lv] - (FAST ? .34 : .5))) / .3); }
  const jit = FAST && lv === FIN - 1 && !nextUp ? 5 : 0, dy = FAST ? 20 : 0;
  g.save(); g.translate(540 + Math.sin(t * 71) * jit, 335 + dy + Math.cos(t * 83) * jit); g.scale(mix(.7, 1, k), mix(.7, 1, k)); text(title, 0, 0, 100, INK); g.restore();
  text(sub, 540, 425 + dy * .6, 46, INK, 900);

  // play field
  rr(60, TOP + 14, 960, BOT - TOP, 56); g.fillStyle = INK; g.fill();
  rr(60, TOP, 960, BOT - TOP, 56); g.fillStyle = PANEL; g.fill();
  g.save(); rr(60, TOP, 960, BOT - TOP, 56); g.clip();
  const lane = HIT - TOP;                                    // one bar of preview
  const active = p => lv === 0 || lv === FIN || lv >= UNLOCK[p];
  for (const p of PARTS) if (active(p)) { const f = press(t, p === 'eyes' ? ['eyes', 'winkL', 'winkR'] : [p]);
    g.globalAlpha = .07 + .1 * f; g.fillStyle = COL[p]; g.fillRect(X[p] - 145, TOP, 290, BOT - TOP); g.globalAlpha = 1; }
  for (let i = Math.ceil(now * 4); i < now * 4 + 4.2; i++) {
    const y = HIT - (i / 4 - now) * lane; g.fillStyle = i % 4 ? 'rgba(255,249,239,.10)' : 'rgba(255,249,239,.3)'; g.fillRect(60, y - 2, 960, i % 4 ? 3 : 5); }
  g.fillStyle = 'rgba(255,249,239,.55)'; g.fillRect(60, HIT - 3, 960, 6);
  for (const p of ['toes', 'finger']) if (active(p)) { rr(X[p] - 124, HIT - 46, 248, 92, 28); g.fillStyle = PANEL; g.fill(); g.lineWidth = 7; g.strokeStyle = COL[p]; g.stroke(); }

  if (FAST) mandala(t, lv);
  for (const [p, f] of [['toes', FAST ? mouth : HEROIC ? fist : foot], ['finger', HEROIC ? mouth : hand], ['eyes', face]]) {
    const on = active(p), pop = lv === UNLOCK[p] && lv > 1 ? back(since / .35) : 1;
    g.save(); 
    if (on && pop !== 1) { g.translate(X[p], BOT); g.scale(mix(.8, 1, pop), mix(.8, 1, pop)); g.translate(-X[p], -BOT); }
    if (!on) { g.filter = 'grayscale(1) brightness(.42)'; }
    if (p === 'eyes') f(t, lv, bob); else f(t, on ? bob : 0); g.restore();
  }
  // notes, far ones first
  for (const h of [...C.hits].reverse()) {
    const d = h.t - t; if (d < -.3) continue; const ahead = pos(h.t) - now; if (ahead > 1.1) continue;
    if (d >= 0) tile(h, HIT - ahead * lane);
    else { const q = -d / .3, x = X[h.part] + (h.kind === 'winkL' ? -66 : h.kind === 'winkR' ? 66 : 0), w = h.kind.startsWith('wink') ? 124 : 236;
      if (q < .4) tile(h, HIT, 1 - q / .4, 1 + q * .35, 1 - q * 1.6);
      const e = ease(q) * 54; g.globalAlpha = 1 - q; g.lineWidth = 12 * (1 - q) + 1; g.strokeStyle = COL[h.part]; rr(x - w / 2 - e, HIT - 40 - e, w + 2 * e, 80 + 2 * e, 24 + e); g.stroke(); g.globalAlpha = 1; }
  }
  g.restore();
  // labels
  const names = { toes: NAMES.toes, eyes: lv === 4 && !nextUp && !HEROIC && !FAST ? 'WINK' : 'BLINK', finger: NAMES.finger };
  for (const p of PARTS) { const on = active(p), f = press(t, p === 'eyes' ? ['eyes', 'winkL', 'winkR'] : [p]);
    g.save(); g.translate(X[p], BOT + 6); g.scale(1 + f * .12, 1 + f * .12); rr(-112, -32, 224, 64, 32); paint(on ? COL[p] : '#5B5168', 7);
    text(on ? names[p] : 'LEVEL ' + UNLOCK[p], 0, 1, 34, on ? INK : WHITE); g.restore(); }
  if (FAST) plusOne(t);
}

setup();
return { g, draw, icon, tile, press, levelStart, el, rr, paint, text, X, HIT, INK, COL, TEXT, WHITE, FAST, pos, mandala,
  face, left: FAST ? mouth : HEROIC ? fist : foot, right: HEROIC ? mouth : hand };
}
