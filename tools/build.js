// Makes index.html, one page for every game and the sitemap. Run from the site folder: node tools/build.js
const fs = require('fs'), vm = require('vm'), crypto = require('crypto');
const SITE_URL = 'https://www.nlswoom.site';
vm.runInThisContext(fs.readFileSync('games-list.js', 'utf8') + ';globalThis.L = { BODY, SONGS, SECRET, FREE, TREND, byId, card, secret, long, PLAY };');
const { BODY, SONGS, SECRET, FREE, TREND, byId, card, secret, long, PLAY } = L, tpl = fs.readFileSync('tools/page.html', 'utf8');
const V = crypto.createHash('md5').update(['site.css', 'app.js', 'config.js', 'games-list.js', 'engine.js'].map(f => fs.readFileSync(f)).join('')).digest('hex').slice(0, 8);
const attr = s => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const logo = fs.readFileSync('tools/h1.html', 'utf8');
const parts = { TREND: TREND.map(id => card(byId(id)).replace(' loading="lazy"', '')).join('\n'), CASE: secret('home', 'big'),
  BODY: BODY.map((v, i) => card(v, i + 1)).join('\n') + '\n' + secret('list', 'small'), SONGS: SONGS.map((v, i) => card(v, i + 1)).join('\n'), V };
const lie = byId('who_is_lying');
const home = `<div class="poster"><div class="say">${logo}<p>Games you play with your face. Tap play. Look silly. Win stars.</p>
<div class="go"><button class="btn hot now" data-play="${lie.id}" data-from="hero">${PLAY}PLAY NOW</button><small>${lie.title} ${long(lie)}. No app needed.</small></div><span class="chip" data-streak></span></div>
<canvas id="stage" width="1200" height="1100" role="img" aria-label="The game character blinking, tapping a finger and wiggling toes as beat tiles fall"></canvas></div>`;
const hero = v => `<div class="poster"><div class="say"><span id="beat" hidden></span><h1>${v.title}</h1><p>${v.long || v.about}</p>
<div class="go">${v.secret ? `<button class="btn hot now" data-case="page">Open the secret case</button><small>Bonus game. All other games are free.</small>` : `<button class="btn hot now" data-play="${v.id}" data-from="page">${PLAY}PLAY NOW</button><small>${long(v)}. Free. No app needed.</small>`}</div></div>
<div class="shot"><img src="/games/thumb/${v.id}.webp" alt="" width="600" height="375"></div></div>`;
const page = (dir, d) => { let s = tpl; for (const [k, x] of Object.entries({ ...parts, ...d })) s = s.replaceAll(`{{${k}}}`, () => x); if (dir) fs.mkdirSync(dir, { recursive: true }); fs.writeFileSync((dir ? dir + '/' : '') + 'index.html', s); };
page('', { ID: '', TITLE: 'Nlswoom: free games you play with your face', OGTITLE: 'Free games you play with your face', DESC: 'Blink, chew, stomp and pinch your nose to the beat. Free funny face and body games. One tap and you play, no app needed.', URL: SITE_URL + '/', IMAGE: SITE_URL + '/games/share/home.jpg', HERO: home });
for (const v of [...FREE, SECRET]) page(v.slug, { ID: v.id, TITLE: attr(v.title) + ' Play free on Nlswoom', OGTITLE: attr(v.title), DESC: attr(`${v.long || v.about} A ${v.secret ? 'bonus' : 'free'} game you play with your ${/12|grape|tongue/.test(v.slug) ? 'mouth' : 'face and body'}. ${long(v)}, no app needed.`), URL: `${SITE_URL}/${v.slug}/`, IMAGE: `${SITE_URL}/games/share/${v.slug}.jpg`, HERO: hero(v) });
const today = new Date().toISOString().slice(0, 10);
fs.writeFileSync('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${['', ...[...FREE, SECRET].map(v => v.slug + '/'), 'privacy.html'].map(p => `<url><loc>${SITE_URL}/${p}</loc><lastmod>${today}</lastmod></url>`).join('\n')}\n</urlset>\n`);
fs.writeFileSync('robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${SITE_URL}/sitemap.xml\n`);
console.log('pages:', FREE.length + 2, 'version', V);
