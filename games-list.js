// The list of games. After a change here, run: node tools/build.js (it makes the page of every game and the sitemap)
// web = complete game file, video = video file, neither = drawn by engine.js with its song. max = highest score
const BODY = [
  { id: '12_grapes', slug: '12-grapes', title: '12 grapes till midnight', about: 'Open, chew, puff your cheeks.', web: '/games/12_grapes.html', max: 4, seconds: 40, ranks: ['Grape vacuum', 'Certified chipmunk'] },
  { id: 'feet_in_public', slug: 'feet-in-public', title: 'Feet in public', about: 'Stomp left, right, wiggle your toes.', web: '/games/feet_in_public.html', max: 4, seconds: 45, ranks: ['Professional stomper', 'Toe celebrity'] },
  { id: 'wake_up', slug: 'wake-up', title: 'Wake up your whole body', about: '7 body parts before the bus comes.', web: '/games/wake_up.html', max: 7, time: '8 min 18', wide: true, ranks: ['Human alarm clock', 'Officially awake'] },
  { id: 'teacher_is_looking', slug: 'teacher-is-looking', title: 'The teacher is looking', about: "Cheat with your eyes, don't get caught.", web: '/games/teacher_is_looking.html', max: 4, seconds: 38, ranks: ['Eyeball ninja', 'Straight A cheater'] },
  { id: 'who_is_lying', slug: 'who-is-lying', title: 'Who is lying?', about: 'Left, right, chin up.', long: 'Hook up your head to the lie detector. Left, right, chin up!', web: '/games/who_is_lying.html', max: 4, seconds: 34, ranks: ['Human lie detector', 'Professional liar'] },
  { id: 'who_farted', slug: 'who-farted', title: 'Who farted?', about: 'Pinch your nose, point, hands up.', web: '/games/who_farted.html', max: 4, seconds: 34, ranks: ['Fart detective', 'Probably you'] },
  { id: 'burger', slug: 'burger-hand', title: 'His hand is out of control', about: 'Blink, tap a finger, open wide.', video: '/games/burger.mp4', max: 4, seconds: 24, ranks: ['Burger tamer', 'Still hungry'] },
  { id: 'red', slug: 'dont-move-on-red', title: "Don't move on red", about: 'Clap, thumb, pinky. Freeze on red.', video: '/games/red.mp4', max: 4, seconds: 29, ranks: ['Human statue', 'Certified freezer'] },
  { id: 'cake', slug: 'who-ate-the-cake', title: 'Who ate the cake?', about: 'Shrug left, right, then both.', video: '/games/cake.mp4', max: 4, seconds: 33, ranks: ['Innocent shrugger', 'Crumbs on your face'] },
];
const SONGS = [
  { id: 'zora', slug: 'eyes-song', title: 'Can your eyes play this song?', about: 'Blink, one finger, toes, then the wink.', song: 'Montagem Zora', max: 10000, seconds: 45, levels: 4, ranks: ['Blink machine', 'Eyelid athlete'] },
  { id: 'hero', slug: 'tongue-song', title: 'Can your tongue play this song?', about: 'Blink, tongue, fist, then swap them.', song: 'Hero Funk', max: 10000, seconds: 41, levels: 4, ranks: ['Tongue superhero', 'Part-time lizard'] },
  { id: 'mandala', slug: 'beat-the-speed', title: 'Can you beat the speed?', about: 'Blink, finger, tongue, faster every level.', song: 'Funk Mandala', max: 5, seconds: 48, levels: 5, ranks: ['Too fast for this phone', 'Speed goblin'] },
  { id: 'hands', slug: 'your-hands-wont-listen', title: "Your hands won't listen", about: 'Clap, thumb, pinky. Then they swap.', video: '/games/hands.mp4', max: 5, seconds: 41, ranks: ['Hand boss', 'Finger wizard'] },
];
const SECRET = { id: 'secret_liar', slug: 'secret-liar', title: 'The secret liar', about: "Somebody ate Mom's secret chocolate. 4 suspects, 4 clues, 1 liar.", max: 5, seconds: 57, secret: true, ranks: ['Human lie detector', 'Chocolate detective'] };
const FREE = [...BODY, ...SONGS], TREND = ['who_is_lying', 'who_farted', '12_grapes', 'feet_in_public'];
const byId = id => id === SECRET.id ? SECRET : FREE.find(v => v.id === id);
// the order of the "Next game" button
const QUEUE = [...TREND, 'teacher_is_looking', 'burger', 'red', 'cake', 'hands', 'zora', 'hero', 'mandala', 'wake_up'].map(byId);

const points = (v, n) => v.max > 100 ? Number(n).toLocaleString('en-US') : n + '/' + v.max;
const long = v => v.time || v.seconds + ' seconds';
const PLAY = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 1l15 9-15 9z"/></svg>';
const card = (v, n) => `<article class="card"><button class="art" data-play="${v.id}" aria-label="Play ${v.title}"><img src="/games/thumb/${v.id}.webp" alt="" width="600" height="375" loading="lazy">${n ? `<b>Game ${n}</b>` : ''}<i class="${v.song ? '' : 'solo'}">${v.song ? `<img src="/games/${v.id}.jpg" alt="" loading="lazy">` : ''}<span>${PLAY}</span></i></button>
<div class="info"><div><h3><a href="/${v.slug}/" data-play="${v.id}">${v.title}</a></h3><p class="about">${v.about}</p><p>${v.song ? v.song + ', ' : ''}${long(v)}</p></div><div class="row"><button class="btn hot" data-play="${v.id}">${PLAY}Play</button><span class="best" data-best="${v.id}"></span></div></div></article>`;

// the case file. size: big (home page), small (in the list, on the end screen)
const LOCK = '<svg class="lock" viewBox="0 0 54 62" aria-hidden="true"><path d="M14 28V18a13 13 0 0 1 26 0v10" fill="none" stroke="#FFF9EF" stroke-width="7"/><rect x="4" y="26" width="46" height="34" rx="10" fill="#FFD84D"/><path d="M27 38v10" stroke="#1B1424" stroke-width="7" stroke-linecap="round"/></svg>';
const WAVE = 'M0 30h40l8-6 8 12 8-26 10 42 8-28 8 6h50l7-8 7 16 9-34 10 46 8-26 7 6h112';
const secret = (place, size, text = 'One liar is still hiding...') => `<article class="case ${size}" data-secret="${place}"><div class="who"><svg viewBox="0 0 200 190" aria-hidden="true"><g fill="none" stroke="#0B0711" stroke-width="9" stroke-linecap="round"><path d="M99 44C92 24 80 16 66 18M101 44c6-20 20-28 38-22"/></g><g fill="#0B0711"><path d="M22 190c0-42 34-58 78-58s78 16 78 58z"/><ellipse cx="42" cy="92" rx="11" ry="17"/><ellipse cx="158" cy="92" rx="11" ry="17"/><circle cx="100" cy="92" r="55"/></g><g fill="#FFF9EF"><ellipse cx="80" cy="88" rx="12" ry="7"/><ellipse cx="120" cy="88" rx="12" ry="7"/></g><g fill="#0B0711"><circle cx="85" cy="88" r="5"/><circle cx="125" cy="88" r="5"/></g></svg><img src="/games/thumb/secret_liar.webp" alt="" width="600" height="375" loading="lazy" hidden>${LOCK}</div>
<div class="say2"><span class="stamp">TOP SECRET</span><h2>${text}</h2><div class="line" aria-hidden="true"><svg viewBox="0 0 600 60" preserveAspectRatio="none"><path d="${WAVE}M300 30h40l8-6 8 12 8-26 10 42 8-28 8 6h50l7-8 7 16 9-34 10 46 8-26 7 6h112"/></svg></div><button class="btn hot" data-case="${place}">Open the secret case</button><p class="marks"></p></div></article>`;
