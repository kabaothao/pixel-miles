# Pixel Miles

A running journal for how it felt, not just how fast.

Pixel Miles is a pink-and-green pixel/Y2K running journal built for fun: a customizable pixel runner, XP/levels/streaks/badges for journaling, a Quest Log, Minnesota trails, winter what-to-wear, Race-Day Calm affirmations, Dear Future Me letters, auto-starting lo-fi R&B beats (toggle in the HUD, double-tap for next track), and Nova, a small companion who checks in and believes in you.

Built by Kay, a Minnesota marathoner training for Boston, Grandma's, and Chicago 2027, with AI assistance. Idea, taste, direction and testing are Kay's; code was built with AI help.

## What is in this repo

- `index.html` — the page
- `styles.css` — pink/green pixel styling
- `app.js` — trails, winter guide, CALM affirmations, journal, letters, Nova
- `manifest.webmanifest` + `icon.svg` — installable PWA basics
- `sw.js` — offline cache for the app shell

No build step. No database. No accounts.

## Privacy

Journal entries and Dear Future Me letters are saved only in the visitor's browser with LocalStorage. Nothing is sent to a server. Clearing browser data can delete entries, so export anything precious from the Quest Log.

Letters seal/unlock inside the app on the chosen date. They are not emailed.

## Honesty notes

- Trail bathroom, water, parking, plowing and lighting change by season. This starter version marks unverified details "check before you go" and tells runners to assume dark unless lighting is verified. Midtown Greenway is the only trail here marked lit from earlier research; Lake Phalen lighting varies.
- Winter guidance is general layering help, not live weather and not medical advice.
- CALM affirmations are reflective support, not therapy.

## Run it locally

Open `index.html` in a browser, or serve the folder:

```bash
python3 -m http.server 8000
```

Then visit `http://localhost:8000`.

## Put it on GitHub (Kay: kabaothao / pixel-miles)

Preparation only — nothing has been pushed yet.

1. On GitHub, create a new repository named `pixel-miles` under username `kabaothao` (skip README/.gitignore/license so upload stays clean), or use the existing repo if it already exists.
2. Upload every file in this folder to the repo root: `index.html`, `styles.css`, `app.js`, `manifest.webmanifest`, `icon.svg`, `sw.js`, `README.md`.
   - Easiest: GitHub repo page → Add file → Upload files → drag the files in → Commit.
   - Or with git:
     ```bash
     git init
     git add .
     git commit -m "Pixel Miles public PWA"
     git branch -M main
     git remote add origin https://github.com/kabaothao/pixel-miles.git
     git push -u origin main
     ```
3. Never put a password or token in chat or in the repo. GitHub will ask you to sign in through its own flow.

## Deploy on Netlify (free)

1. Go to Netlify and sign in (GitHub sign-in is easiest).
2. Add new site → Import an existing project → GitHub → choose `kabaothao/pixel-miles`.
3. Build command: leave blank. Publish directory: `.` (root).
4. Deploy. Netlify gives you a free `*.netlify.app` link.
5. Optional: Site settings → Change site name, e.g. `pixel-miles` if available.
6. Test the link on your phone: trail search, winter layers, CALM, journal save, letter seal, Add to Home Screen.
7. Only after the link works: add it to the Instagram bio link and update the bio.

Every future push to `main` auto-deploys on Netlify.

## Next improvements (later, only if Kay wants)

- Add Kay's Bestie Tips and checked source links for top trails; expand toward the full Minnesota trail list.
- Reliable iPhone voice journaling (record → transcription API) — browser voice is spotty on Safari; keyboard dictation works meanwhile.
- Accounts/sync/email letters via a backend such as Supabase, only if people actually want them.
- Swift/SwiftUI learning version, one screen at a time.

Keep showing up. I believe in you 🫶🏼
