# Two Hulls

A training app that takes a complete beginner to skippering a cruising catamaran, sailing or power, in Dalmatia, Croatia, island hopping for two months, and crossing the Adriatic to Italy.

**Open it:** https://wh1tkr.github.io/two-hulls/

## What's in it

- **Plan:** six waypoints from ground school (winter 2026) to owning the boat (2029), with checklists and logbook targets for each. Steps marked Power make up the power-catamaran track.
- **Home:** opens on every visit, with your next lesson, where you are on the six-waypoint voyage, and a door to each section. Add it to your phone's home screen and it opens full-screen like an app.
- **Plan:** a schematic chart of the voyage from Split to Vieste, and a checklist for each waypoint.
- **Learn:** 51 short lessons in 10 modules (module 10 covers power catamarans), written for complete beginners, with tap-to-explain words, a Words A–Z page, a realistic photo opening every lesson, 119 diagrams (at least two per lesson), a 3-question check after every lesson, and a longer check after every module.
- **Practice:** twin-engine berthing simulator, points of sail, who gives way, lights at night, six knots, a fuel planner, and a Mayday script builder.
- **Logbook:** sea miles, days, skipper days, night hours and passages, split into sail (measured against RYA Yachtmaster Offshore) and power (measured against RYA Coastal Skipper Motor entry requirements).
- **Coach:** a Claude tutor that knows your progress. It works only in the Claude copy: https://claude.ai/artifact/8zSeJrRqtMFdF4WdGQrubH

Progress saves in the browser you use. To move it between devices, use **Logbook → Move your progress**; loading a code combines it with what is already there, so nothing is lost. In the Claude copy, progress also syncs to your Claude account and is combined the same way across devices.

## Files

| File | What it holds |
|---|---|
| `index.html` | Page layout and styles |
| `content.js` | Every lesson, quiz question, drill, phase and source. Edit course content here. |
| `graphics.js` | Lesson diagrams as inline SVG |
| `photos.js` | The lead photo for each lesson (files in `photos/`), with captions |
| `quizzes.js` | Three questions per lesson |
| `glossary.js` | Every sailing term in plain English; underlined words in the app open these |
| `app.js` | App logic: views, simulator, drills, logbook, saving |
| `codex/GRAPHICS_TASKS.md` | Ready-to-paste Codex prompts for extra diagrams |
| `codex/PHOTO_PROMPTS.md` | The Codex prompts behind every lesson photo, and how to regenerate them |

No build step and no dependencies. Open `index.html` in a browser to run it locally.

## Accuracy

Licence rules, radio channels and border rules were checked in November 2026 against the sources listed in the app. Croatia announced a licence reform in June 2026, so confirm with the harbourmaster's office before relying on any rule. This app teaches; it does not replace instruction on the water.
