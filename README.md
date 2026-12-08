# StudyKite: an educational clone of StudyType

> **Educational clone.** This project is a learning exercise inspired by [StudyType](https://www.studytype.org/), which I found on [TrustMRR](https://trustmrr.com/startup/studytype). It is not affiliated with or endorsed by StudyType. All code, copy, practice questions and visuals here are my own; no logos, images, trademarks or text were copied. "SAT" is a trademark of its owner and is used only to describe the kind of test being practised.

## What the original does
StudyType is an SAT prep web app: adaptive practice that updates your projected score after every answer and prioritises study tasks by the points they could gain you.

## What this clone does
**StudyKite** rebuilds that core loop end to end:

- **Adaptive practice.** Each of 11 SAT skills (6 Math, 5 Reading & Writing) has an Elo/Rasch-style ability estimate. The next question is chosen so you have about a 70% chance of getting it right, and questions you just saw are skipped.
- **Live projected score.** After every answer the server re-projects Math and Reading & Writing (200–800 each, 400–1600 total), weighted by how often each skill appears, and shows the exact point change and mastery change.
- **Study plan ranked by point gain.** Each skill gets an estimated "points from one focused set", a time estimate and a reason. The plan re-ranks itself as you practise, and you can start any task directly.
- **Progress history.** Every answer stores a snapshot, drawn as a projected-score chart.
- **Seeded demo, no sign-up.** A demo student with uneven skills, a 1400 target, a test date and two weeks of history is created on first visit (one per browser), with a "Reset demo progress" button.
- **33 original practice questions** with plain-language explanations; keyboard shortcuts (A–D, Enter, N).

### Design
Friendly-startup + everything-rounded + mobile-app-landing styles on a candy palette: an interactive kite hero (steer it with the cursor, grab and fling it, scroll to make it climb; its altitude is read out as a score on a monospace HUD), a "Scroll to continue" cue, fade/rise/blur and clip-path wipe reveals, Lenis smooth scrolling, View Transitions between pages and questions, a marquee strip, a frosted nav that shrinks on scroll, sliding pill toggles, magnetic buttons, a rounded score gauge and pill bar charts. Supports `prefers-reduced-motion` and is responsive down to 360px.

## Tech stack
- **Client:** React 19 + TypeScript + Vite, Lenis, hand-written CSS, canvas and SVG
- **Server:** Node 24 + Express 4 + TypeScript, SQLite through the built-in `node:sqlite` (no native modules)
- **Tests:** Vitest + Supertest (scoring engine, adaptivity and API)
- **Deploy:** Vercel (static client + one serverless function for `/api`)

## Run locally
```bash
npm install
npm run dev        # API on :4871, web app on Vite's port (proxying /api)
npm test           # server unit and API tests
npm run build      # builds the client into client/dist
```
Optional env vars: `PORT` (API port, default 4871), `API_PORT` (where Vite proxies, default 4871), `DB_PATH` (SQLite file; defaults to `server/data/studykite.db` locally and `/tmp/studykite.db` on Vercel). Nothing is required.

## API
| Method | Path | What it does |
|---|---|---|
| GET | `/api/health` | Health check |
| GET | `/api/skills` | The 11 skills and their weights |
| GET | `/api/students/:id/summary` | Projected score, skills, ranked plan, history (seeds the student if new) |
| GET | `/api/students/:id/next?section=math\|rw&skill=…` | Next adaptive question (answer hidden) and your chance of success |
| POST | `/api/students/:id/answers` | `{ questionId, choice, seconds }` → correct?, explanation, score before/after, new summary |
| POST | `/api/students/:id/reset` | Reset the demo student |

## Project layout
```
client/          Vite + React app (landing, /practice, /plan)
server/src/      app.ts (Express app, no listen), index.ts (local server), engine.ts (scoring + adaptivity), db.ts, questions.ts
api/index.ts     Vercel function that re-exports the Express app
vercel.json      static output = client/dist, /api/* rewritten to the function, SPA fallback
```

## Live demo
https://studytype-clone.vercel.app (to be imported on Vercel: Framework Preset "Other", Root Directory `./`, no overrides, no env vars).

Note: on Vercel the SQLite file lives in `/tmp`, so demo progress is per serverless instance and can reset at any time. That is fine for a demo.

## Screenshots
| Landing | Practice |
|---|---|
| ![Landing page with the kite hero](docs/screenshots/landing-desktop.png) | ![Adaptive practice with the projected score gauge](docs/screenshots/practice-desktop.png) |

| Study plan | Mobile |
|---|---|
| ![Study plan ranked by point gain](docs/screenshots/plan-desktop.png) | ![Mobile landing](docs/screenshots/landing-mobile.png) |

## Credits
- Original product: [StudyType](https://www.studytype.org/), listed on [TrustMRR](https://trustmrr.com/startup/studytype).
- Built by Payaswini N as an educational clone. MIT licensed (code only).
