# Nlswoom

Static website for www.nlswoom.site.

- `config.js`: Google Analytics ID, bonus game file, OGAds page, ads on or off
- `games-list.js`: names, texts and files of the games
- `app.js`, `site.css`: how the site works and looks
- `tools/build.js`: makes `index.html`, a page for every game and `sitemap.xml`. Run `node tools/build.js` after a change in any of the files above or in `tools/page.html`
- `unlock.html`: OGAds content locker. `game4-k7r2m9.html`: the Redirect URL set in OGAds
- `ad.html`: Adsterra 300x250 banner code
- `games/`: songs, charts, pictures and videos
