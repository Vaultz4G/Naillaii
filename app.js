{
const $ = i => document.getElementById(i), all = q => document.querySelectorAll(q), still = matchMedia('(prefers-reduced-motion:reduce)').matches;
const get = k => { try { return localStorage.getItem('nls-' + k); } catch { return null; } }, set = (k, v) => { try { localStorage.setItem('nls-' + k, v); } catch {} };
const query = new URLSearchParams(location.search), root = f => /^https?:/.test(f) ? f : '/' + f.replace(/^\//, '');
if (/\.mp4$/.test(SITE.bonusGame)) SECRET.video = root(SITE.bonusGame); else SECRET.web = root(SITE.bonusGame);

// ---------- cookies: one choice for ads and statistics. Europe is asked first, elsewhere they are on until switched off ----------
const zone = Intl.DateTimeFormat().resolvedOptions().timeZone || '', askFirst = !zone || /^(Europe|Arctic)\/|^Atlantic\/(Canary|Madeira|Azores|Reykjavik|Faroe)|^Asia\/(Nicosia|Famagusta)/.test(zone);
let choice = get('ads'), adsOn = false, gaOn = false, popAsked = false;
if (SITE.gaId) $('why').textContent = 'Our partners use cookies to show ads and to count visits.';
window.dataLayer = window.dataLayer || [];
function gtag() { dataLayer.push(arguments); }
const track = (name, data = {}) => { if (gaOn) gtag('event', name, data); };
function startStats() {                                    // Google Analytics 4. It reads utm_source from the address by itself
  if (gaOn || !SITE.gaId || SITE.test) return; gaOn = true;
  gtag('js', new Date()); gtag('config', SITE.gaId);
  const s = document.createElement('script'); s.async = true; s.src = 'https://www.googletagmanager.com/gtag/js?id=' + SITE.gaId; document.head.append(s);
}
// the Social Bar waits until the page has settled and no game is open
const showPop = () => { if (!adsOn || popAsked || !SITE.popUrl || dlg.open || state === 'on' || state === 'loading') return; popAsked = true; const s = document.createElement('script'); s.dataset.cfasync = 'false'; s.src = SITE.popUrl; document.body.append(s); };
// Europe: no message when the site opens. The question sits in the empty ad space (home page and end screen) until it is answered
const mustAsk = () => !SITE.test && askFirst && (!choice || (SITE.gaId && choice === 'yes' && !get('stats')));
const ASK = () => `<section class="okads"><strong>Keep these games free?</strong><p>${SITE.gaId ? 'Our partners use cookies to show ads and to count visits.' : 'Our ad partners use cookies to show and measure ads.'} <a href="/privacy.html">Privacy</a></p><span><button class="btn" data-ads="no">No ads</button><button class="btn" data-ads="yes">Yes, show ads</button></span></section>`;
const fillAd = (a, on, ask) => { a.classList.toggle('asks', !!ask); if (ask) { a.hidden = false; a.lastElementChild.innerHTML = ASK(); return; } a.hidden = !on; a.lastElementChild.innerHTML = on ? '<iframe src="/ad.html" title="Ad" width="300" height="250" scrolling="no" loading="lazy"></iframe>' : ''; };
function apply() {
  const yes = choice ? choice === 'yes' : !askFirst; adsOn = yes && SITE.adsReady && !SITE.test;
  if (yes && (!askFirst || get('stats') === 'yes')) startStats();
  fillAd($('homead'), adsOn, mustAsk()); $('choices').textContent = 'Ad choices (' + (yes ? 'on' : 'off') + ')'; setTimeout(showPop, 4000);
}
function choose(c) {
  const before = popAsked || gaOn; choice = c; set('ads', c); set('stats', c); $('ask').hidden = true;
  if (c === 'no') document.cookie.split(';').forEach(x => { const n = x.split('=')[0].trim(); if (/^_ga/.test(n)) for (const d of ['', ';domain=' + location.hostname, ';domain=.' + location.hostname.replace(/^www\./, '')]) document.cookie = n + '=;path=/;max-age=0' + d; });
  if (c === 'no' && before) return location.reload(); apply(); if (!end.hidden) fillAd($('endad'), adsOn && !here);
}
$('yes').onclick = () => choose('yes'); $('no').onclick = () => choose('no'); $('choices').onclick = () => { $('ask').hidden = false; };
// an empty ad closes its space only when that moves nothing the visitor is looking at
addEventListener('message', e => { if (e.origin !== location.origin || !e.data?.nlsAd) return; for (const a of all('.ad')) { const f = a.querySelector('iframe'); if (f && f.contentWindow === e.source) { if (e.data.h) a.hidden = false; else if (a.getBoundingClientRect().top > innerHeight || a.id === 'endad') a.hidden = true; } } });

// ---------- days: streak, stamps, game of the day ----------
const today = () => { const d = new Date(); return Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5); };      // number of the local day
const daily = () => FREE[today() * 7 % FREE.length];
const streak = () => { const [n, d] = (get('streak') || '0,0').split(',').map(Number); return d >= today() - 1 && d <= today() ? n : 0; };
const stamps = () => (get('stamps') || '').split(',').filter(Boolean).map(Number);
const isOpen = () => !!(get('secret') || get('game4'));    // game4: visitors who finished the offer before the new bonus game
function dayPlayed() {                                     // called when a game is finished
  const t = today(), [n, d] = (get('streak') || '0,0').split(',').map(Number), s = stamps();
  if (d !== t) set('streak', (d === t - 1 ? n + 1 : 1) + ',' + t);
  if (!isOpen() && !s.includes(t) && s.length < 3) { s.push(t); set('stamps', s.join(',')); if (s.length === 3) { set('secret', 'stamps'); track('bonus_unlocked', { method: 'three_days' }); } }
}
const FLAME = '<svg viewBox="0 0 22 24" aria-hidden="true"><path d="M12 1c1 5 8 8 8 14a9 8.500 0 0 1-18 0c0-4 2-6 3-8 1 2 2 3 3 3 0-4 1-7 4-9z" fill="#FF6B52"/><path d="M11 12c1 3 4 4 4 7a4 4 0 0 1-8 0c0-3 3-4 4-7z" fill="#FFD84D"/></svg>';
const TICK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 13l5 5 9-12"/></svg>', dots = () => [0, 1, 2].map(i => `<i class="${i < stamps().length ? 'on' : ''}">${i < stamps().length ? TICK : ''}</i>`).join('');
const stars = (n, off) => [1, 2, 3].map(i => `<svg viewBox="0 0 24 24" fill="${i <= n ? '#FFC83D' : off}"><path d="M12 2l3 6.600 7 .800-5.200 4.800 1.400 7L12 17.700 5.800 21.200l1.400-7L2 9.400l7-.800z"/></svg>`).join('');
const isDone = id => !!get('done-' + id) || +get('best-' + id) > 0;
function draw() {                                          // everything on the page that depends on what is saved
  all('[data-best]').forEach(b => { const d = isDone(b.dataset.best); b.innerHTML = (d ? 'Excellent' : '') + `<span role="img" aria-label="${d ? 3 : 0} of 3 stars">${stars(d ? 3 : 0, '#4A3D5E')}</span>`; });
  const n = streak(); all('[data-streak]').forEach(c => { c.innerHTML = FLAME + (n ? `Day streak: ${n}` : 'Play today to start a streak'); });
  all('[data-dots]').forEach(d => { d.innerHTML = dots(); });
  const on = isOpen(), s = stamps(); all('.case').forEach(c => { c.querySelector('.who img').hidden = !on; c.querySelector('.lock').style.display = on ? 'none' : ''; c.querySelector('.who>svg').style.display = on ? 'none' : ''; c.querySelector('.stamp').textContent = on ? 'CASE OPEN' : 'TOP SECRET';
    const b = c.querySelector('[data-case]'); b.innerHTML = on ? PLAY + 'Play the secret liar' : 'Open the secret case'; c.querySelector('.marks').innerHTML = on ? 'Can you find the liar?' : s.length ? `<span class="dots">${dots()}</span>${3 - s.length} more ${s.length === 2 ? 'day' : 'days'} to unlock it free` : ''; });
  $('stampmsg').textContent = s.includes(today()) ? "Today's stamp is done. Come back tomorrow." : 'Finish any game today to get a stamp.';
  all('.say [data-case]').forEach(b => { b.innerHTML = on ? PLAY + 'PLAY NOW' : 'Open the secret case'; });
}
{ const v = daily(); $('day-img').src = `/games/thumb/${v.id}.webp`; $('day-title').textContent = v.title; $('day-about').textContent = v.about + ' New game tomorrow.'; $('day-shot').dataset.play = $('day-play').dataset.play = v.id; $('day-shot').dataset.from = $('day-play').dataset.from = 'game_of_the_day'; }

// ---------- this page's game, and a friend's score to beat: /who-is-lying/?beat=4 or /?game=who-is-lying&beat=4 ----------
const wanted = [...FREE, SECRET].find(v => v.slug === query.get('game')), here1 = wanted || byId(document.body.dataset.game);
if (wanted && document.body.dataset.game !== wanted.id) {
  document.title = wanted.title + ' Play free on Nlswoom'; document.querySelector('link[rel=canonical]').href = `https://www.nlswoom.site/${wanted.slug}/`; document.querySelector('meta[name=description]').content = wanted.long || wanted.about;
  const p = document.querySelector('.poster'), h = document.createElement('h1'); h.textContent = wanted.title;
  p.querySelector('h1').replaceWith(h); p.querySelector('p').textContent = wanted.long || wanted.about; p.querySelector('.go small').textContent = wanted.secret ? 'Bonus game. All other games are free.' : long(wanted) + '. Free. No app needed.';
  const b = p.querySelector('.now'); delete b.dataset.play; if (wanted.secret) b.dataset.case = 'page'; else { b.dataset.play = wanted.id; b.dataset.from = 'page'; }
  p.lastElementChild.remove(); const shot = document.createElement('div'); shot.className = 'shot'; shot.innerHTML = `<img src="/games/thumb/${wanted.id}.webp" alt="" width="600" height="375">`; p.append(shot);
  if (!$('beat')) { const s = document.createElement('span'); s.id = 'beat'; s.hidden = true; p.querySelector('.say').prepend(s); }
}
const beat = here1 && /^\d{1,5}$/.test(query.get('beat') || '') && +query.get('beat') > 0 && +query.get('beat') <= here1.max ? +query.get('beat') : 0;
if (beat && $('beat')) { $('beat').textContent = 'Beat ' + points(here1, beat); $('beat').hidden = false; }

// ---------- the secret case: offer (18+) or a stamp on 3 days ----------
const gate = $('gate');
function openCase(place) {
  track('secret_click', { place }); if (isOpen()) return open(SECRET.id, 'secret');
  $('locked').hidden = false; $('opened').hidden = true; $('adult').checked = false; $('go').disabled = true; draw(); gate.showModal(); gate.scrollTop = 0;
}
$('adult').onchange = e => { $('go').disabled = !e.target.checked; };
const caseOpened = () => { draw(); $('locked').hidden = true; $('opened').hidden = false; if (!gate.open) gate.showModal(); };
$('go').onclick = () => { track('offer_click'); if (SITE.test) { set('secret', 'test'); caseOpened(); } else setTimeout(() => { location.href = root(SITE.offerUrl); }, gaOn ? 250 : 0); };
$('free').onclick = () => { gate.close(); open((dlg.open ? nextGame() : daily()).id, 'secret_free'); };
$('playsecret').onclick = () => { gate.close(); open(SECRET.id, 'secret'); };
$('shut').onclick = () => gate.close();
const caseSeen = new IntersectionObserver(es => es.forEach(x => { if (x.isIntersecting) { caseSeen.unobserve(x.target); track('secret_view', { place: x.target.dataset.secret }); } }), { threshold: .5 });
all('.case').forEach(c => caseSeen.observe(c));

// ---------- characters, drawn live by the game engine. box = the part of the 1080x1920 game screen to show ----------
function scene(cv, id, box) {
  const C = NLS.charts[id], e = makeEngine(cv, C, { alpha: true }), g = e.g, k = cv.width / box[2], from = e.levelStart(3), span = e.levelStart(4) - from;
  return now => {
    const t = from + now % span, beat = (e.pos(t) * 4 % 1 + 1) % 1, bob = Math.pow(1 - beat, 3);
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height); g.setTransform(k, 0, 0, k, -box[0] * k, -box[1] * k);
    e.left(t, bob); e.right(t, bob); e.face(t, 1, bob);
    for (const h of C.hits) { const d = h.t - t; if (d < -.12 || d > C.bar) continue;
      const y = e.HIT - Math.max(d, 0) * (e.HIT - 490) / C.bar; e.tile(h, y, d < 0 ? 1 + d / .12 : Math.max(0, Math.min(1, (y - box[1] - 40) / 90)), 1, 1); }
  };
}
const live = $('stage') ? [[$('stage'), scene($('stage'), 'zora', [60, 620, 960, 880])]] : [];
const seen = new Set(), io = new IntersectionObserver(es => es.forEach(x => x.isIntersecting ? seen.add(x.target) : seen.delete(x.target)));
live.forEach(([cv, f]) => { f(.62); io.observe(cv); });
const MOVES = [['Blink', 'Games 1, 2 and 3', 'zora', 'eyes', '#FFD84D'], ['Wink', 'Game 1, level 4', 'zora', 'winkL', '#FFD84D'], ['Finger', 'Games 1 and 3', 'zora', 'finger', '#4CC9F0'], ['Toes', 'Game 1', 'zora', 'toes', '#FF6FAE'], ['Punch', 'Game 2', 'hero', 'toes', '#4CC9F0'], ['Tongue', 'Games 2 and 3', 'hero', 'finger', '#FF6FAE']];
$('mv').innerHTML = MOVES.map((m, i) => `<div><canvas id="mv-${i}" width="300" height="300" aria-hidden="true"></canvas>${m[0]}<small>${m[1]}</small></div>`).join('');
new IntersectionObserver((es, o) => { if (!es.some(x => x.isIntersecting)) return; o.disconnect(); MOVES.forEach((m, i) => { const e = makeEngine($('mv-' + i), NLS.charts[m[2]], { alpha: true }), eye = m[3] === 'eyes' || m[3] === 'winkL'; e.rr(8, 22, 284, 270, 66); e.paint(e.INK, 0); e.rr(12, 12, 276, 256, 60); e.paint(m[4], 12); e.icon(m[3], 150, eye ? 146 : 140, m[3] === 'eyes' ? 1.25 : 1.7); }); }, { rootMargin: '400px' }).observe($('mv'));

// ---------- player ----------
const cv = $('play'), vid = $('vid'), veil = $('veil'), dlg = $('dlg'), bufs = {}, TOP = 10000, end = $('end');
const wrap = $('wrap'), spot = $('spot'), label = s => { $('pause').textContent = G.web && s !== 'Play' ? 'Pause / play' : s; $('live-pause').textContent = here ? s : 'Play'; };
let here = true, web = null, drawn = '';                    // here = the player sits on the page, not in the window
let ctx, G, C, E, src = null, startAt = 0, pos = 0, state = 'idle', run = 0, result = 0, told = false;
const now = () => src ? Math.max(0, Math.min(C.duration - .02, ctx.currentTime - startAt - (ctx.outputLatency || ctx.baseLatency || 0))) : pos;
const fresh = () => { pos = 0; told = false; if (G.video) vid.currentTime = 0; end.hidden = true; fillAd($('endad'), false); $('turn').hidden = !G.wide; };
function stop() { vid.pause(); if (web) { web.remove(); web = null; } if (src) { src.onended = null; src.stop(); src = null; } }
function loadSong(id) {
  return bufs[id] ||= new Promise((ok, no) => { const s = document.createElement('script'); s.src = `/games/${id}-song.js`; s.onload = ok; s.onerror = no; document.head.append(s); })
    .then(() => ctx.decodeAudioData(Uint8Array.from(atob(NLS.audio[id]), c => c.charCodeAt(0)).buffer))
    .then(b => { delete NLS.audio[id]; return b; }).catch(e => { delete bufs[id]; throw e; });
}
async function start(from) {                               // always called from a tap, so the sound is allowed
  const me = ++run; state = 'loading';
  if (!told) { told = true; track('game_start', { game: G.slug, place: from || (here ? 'on_page' : 'replay') }); }
  if (G.web) {                                             // a complete game file: loaded only now, removed when the player closes
    web = document.createElement('iframe'); web.allow = 'autoplay'; web.title = G.title; web.src = G.web + '#play';
    web.onload = () => { if (me === run) { state = 'on'; label('Pause'); web.focus(); } }; wrap.prepend(web); return;
  }
  if (G.video) { try { await vid.play(); if (me === run) state = 'on'; } catch { if (me === run) state = vid.error ? 'error' : 'paused'; } label(state === 'on' ? 'Pause' : 'Play'); return; }
  try {
    ctx ||= new AudioContext(); const wake = ctx.resume(), buf = await loadSong(G.id); await wake;
    if (me !== run) return;
    src = ctx.createBufferSource(); src.buffer = buf; src.connect(ctx.destination);
    startAt = ctx.currentTime + .05 - pos; src.start(ctx.currentTime + .05, pos); src.onended = () => finish(); state = 'on';
  } catch { if (me === run) state = 'error'; }
  label(state === 'on' ? 'Pause' : 'Play');
}
function pause() { if (state !== 'on' || G.web) return; if (!G.video) pos = now(); stop(); state = 'paused'; label('Play'); }
function setup(id, onPage) {
  run++; stop(); G = byId(id); here = onPage; drawn = ''; (here ? spot : $('scr')).append(wrap); (here ? spot : dlg).append(end);
  const file = G.video || G.web; wrap.classList.toggle('web', !!G.web); cv.hidden = !!file; vid.hidden = !G.video; veil.hidden = true; veil.dataset.s = '';
  if (G.video && vid.getAttribute('src') !== G.video) vid.src = G.video;
  if (!file) { C = NLS.charts[id]; E = makeEngine(cv, C); }
  fresh();
}
function open(id, from) {
  if (id === SECRET.id && !isOpen()) return openCase(from);
  setup(id, false); if (!dlg.open) { dlg.showModal(); history.pushState({ nls: 1 }, ''); } $('pause').focus(); start(from);
}
function park() { setup('zora', true); state = 'paused'; label('Play'); frame(); }      // one game waits in its place on the page
function shutPlayer() { if (gate.open) gate.close(); if (dlg.open) dlg.close(); park(); draw(); setTimeout(showPop, 1500); }
const close = () => { if (history.state?.nls) history.back(); else shutPlayer(); };       // so the phone's back button closes a game too
addEventListener('popstate', () => { if (dlg.open) shutPlayer(); });
const nextGame = () => { const i = QUEUE.indexOf(G), q = [...QUEUE.slice(i + 1), ...QUEUE.slice(0, Math.max(i, 0))]; return q.find(v => !isDone(v.id)) || q[0]; };      // first one not finished yet
function finish(score = G.max) {
  src = null; if (!G.video && !G.web) pos = C.duration - .02; state = 'end'; label('Play'); result = score;
  const full = score >= G.max, first = !isOpen(); set('done-' + G.id, 1); dayPlayed(); track('game_finish', { game: G.slug, score });
  $('en').textContent = G.title; $('es').textContent = points(G, score); $('es').className = G.max > 100 ? 'long' : ''; $('stars').innerHTML = stars(full ? 3 : 2, '#4A3D5E');
  $('et').textContent = full ? G.ranks[today() % 2] : 'Fooled by a professional liar';
  $('eb').textContent = beat && G === here1 ? (score > beat ? `You beat your friend's ${points(G, beat)}!` : score === beat ? `Same as your friend: ${points(G, beat)}` : `Your friend got ${points(G, beat)}`) : full ? 'You finished every level.' : 'The liar got away. Try again!';
  $('nn').textContent = nextGame().title; $('dare').textContent = 'Challenge a friend';
  if (!here && !G.secret) { $('endcase').innerHTML = secret('end', 'strip', first && isOpen() ? '3 stamps! The case is open.' : G.id === 'who_is_lying' ? 'You found 4 liars. There is a 5th one.' : undefined); caseSeen.observe($('endcase').firstElementChild); } else $('endcase').innerHTML = '';
  $('turn').hidden = true; draw(); fillAd($('endad'), adsOn && !here, !here && mustAsk()); end.hidden = false; end.scrollTop = 0; $('next').focus({ preventScroll: true });
}
async function dare() {
  const text = G.secret ? (result >= G.max ? 'I found the secret liar. Can you?' : 'The secret liar fooled me. Can you find them?') : `I got ${points(G, result)}. Can you beat me?`;
  const url = `${location.origin}/${G.slug}/?beat=${result}&utm_source=challenge&utm_medium=share`; track('share_click', { game: G.slug, score: result });
  try { if (navigator.share) return await navigator.share({ title: G.title, text, url }); } catch (e) { if (e.name === 'AbortError') return; }
  try { await navigator.clipboard.writeText(text + ' ' + url); $('dare').textContent = 'Link copied. Send it!'; } catch { $('dare').textContent = 'nlswoom.site/' + G.slug; }
}
// games without their own score board: stays at 0 in the intro, then climbs with every move from level 1
function scoreBar(t) {
  const { text, rr, paint, INK, WHITE } = E, hs = C.hits.filter(h => h.lv >= 1), past = hs.filter(h => h.t <= t), d = past.length ? t - past.at(-1).t : 9;
  const n = Math.round(TOP * (past.length - (d < .2 ? 1 - d / .2 : 0)) / hs.length), pop = d < .25 ? 1 - d / .25 : 0;
  rr(230, 74, 620, 116, 58); paint(INK, 0); text('SCORE', 372, 134, 50, WHITE); text(n.toLocaleString('en-US'), 660, 134, 82 * (1 + pop * .12), '#FFD84D', 330);
}
function frame() {
  if (state === 'end') return;
  const key = G.id + state + pos; if (here && state !== 'on' && state !== 'loading' && key === drawn) return; drawn = key;      // nothing moves: do not draw again
  if (G.video || G.web) { const s = state === 'on' ? '' : state; if (veil.dataset.s !== s) { veil.dataset.s = s; veil.hidden = !s; veil.innerHTML = s === 'paused' ? PLAY : s === 'error' ? 'The video did not load' : 'Loading the game'; } return; }
  const t = now(), g = E.g, { text, paint, INK } = E;
  E.draw(t); if (!E.FAST) scoreBar(t);
  if (state !== 'on') { g.fillStyle = 'rgba(27,20,36,.55)'; g.fillRect(0, 0, 1080, 1920);
    if (state === 'paused') { E.el(540, 960, 130, 130); paint('#FFD84D', 10); g.beginPath(); g.moveTo(500, 890); g.lineTo(610, 960); g.lineTo(500, 1030); g.closePath(); g.fillStyle = INK; g.fill(); }
    else text(state === 'error' ? 'The song did not load. Tap to retry.' : 'Loading the song', 540, 960, 64, '#FFF9EF', 900); }
}
document.addEventListener('click', e => {
  const k = e.target.closest('[data-ads]'); if (k) return choose(k.dataset.ads);
  const c = e.target.closest('[data-case]'), b = e.target.closest('[data-play]');
  if (c) openCase(c.dataset.case); else if (b && !e.ctrlKey && !e.metaKey) { e.preventDefault(); open(b.dataset.play, b.dataset.from || (b.closest('#trendnow') ? 'trending_now' : 'all_games')); }
  if (!e.target.closest('#lines') && !e.target.closest('#menu strong')) menu(false);
});
cv.addEventListener('click', () => toggle()); vid.addEventListener('click', () => toggle()); vid.addEventListener('ended', () => dlg.open && G.video && finish());
addEventListener('message', e => { if (!web || e.source !== web.contentWindow || e.origin !== location.origin || e.data?.nlsGame !== 'ended') return;
  const { score, max } = e.data, own = Number.isInteger(score) && Number.isInteger(max) && score >= 0 && score <= max; if (own) G.max = max; finish(own ? score : G.max); });
new IntersectionObserver(([x]) => { if (x.isIntersecting) seen.add(spot); else { seen.delete(spot); if (here) pause(); } }).observe(spot);      // out of sight: pause
const redo = () => { stop(); fresh(); start(); }, toggle = () => state === 'on' ? (G.web ? web.contentDocument.getElementById('c')?.click() : pause()) : state === 'end' ? redo() : state !== 'loading' && start();
$('pause').onclick = toggle; $('redo').onclick = $('again').onclick = redo; $('quit').onclick = $('leave').onclick = close; $('dare').onclick = dare;
$('live-pause').onclick = toggle; $('live-redo').onclick = redo;
$('next').onclick = () => { const v = nextGame(); track('next_game', { from: G.slug, to: v.slug }); open(v.id, 'next_game'); };
dlg.addEventListener('cancel', e => { e.preventDefault(); close(); });
document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); else draw(); });
addEventListener('keydown', e => { if (!dlg.open || gate.open || e.repeat) return; if (e.code === 'Space' && state !== 'end') { e.preventDefault(); toggle(); } });
addEventListener('keyup', e => { if (dlg.open && !gate.open && e.code === 'Space' && state !== 'end') e.preventDefault(); });
// the menu in the corner
const menu = on => { $('menu').hidden = !on; $('lines').setAttribute('aria-expanded', on); };
$('lines').onclick = () => menu($('menu').hidden);
addEventListener('keydown', e => { if (e.key === 'Escape' && !$('menu').hidden) { menu(false); $('lines').focus(); } });

// ---------- start ----------
if (history.state?.nls) history.replaceState(null, '');
park(); draw(); apply();
if (location.hash === '#other' || location.hash === '#games') $(location.hash === '#other' ? 'body' : 'all').scrollIntoView({ behavior: 'instant' });      // old links
if (query.get('unlocked') && isOpen()) {                    // back from the offer
  query.delete('unlocked'); history.replaceState(null, '', location.pathname + (query.size ? '?' + query : ''));
  if (!get('told')) { set('told', 1); track('bonus_unlocked', { method: 'offer' }); } caseOpened();
}
(function loop(ms) { if (dlg.open || seen.has(spot)) frame(); if (!dlg.open && !still) for (const [c, f] of live) if (seen.has(c)) f(ms / 1000); requestAnimationFrame(loop); })(0);
}
