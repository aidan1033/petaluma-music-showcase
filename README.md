# Petaluma Music Showcase website

Static site. Edit pages in `src/` (the header and footer are in `src/_layout.html`), then run `python3 build.py`; the finished site is in `dist/`.

Pages: home, Schedule, About, Play at the Showcase, The Bands, Venues, Sponsors, Press, Stay updated, Get involved.

- `config.js`: form address, contact email, application dates, social links, hashtag, partner links.
  - `features.lineup`, `features.press`, `features.judges`: switch on The Bands page, the Press page and the judges list once there is something to show. Fill `bands`, `press` and `judges` in the same file.
- `apps-script/Code.gs`: the form handler. Paste it into Apps Script, run `setup` once to approve permissions, then deploy it as a web app (steps at the top of the file) and put the URL in `config.js` as `formEndpoint`.
  (Execute as: Me, Who has access: Anyone) and put its URL in `config.js` as `formEndpoint`.
  Forms: sponsors, bands, volunteers, fans (mailing list). Each adds a row to its tab and emails Aidan and Timo.
- Band applications show only between `applicationsOpen` and `applicationsClose`; add `?preview=1` to see the form early.
- Photos: stock photos from Unsplash; venue photos from the venues' own sites, except the Mystic
  (Wikimedia Commons, CC BY-SA 4.0, credited on the Venues page). Ask each venue before launch.
- Hosting: Cloudflare, serving `dist/`.
