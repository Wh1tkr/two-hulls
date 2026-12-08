# Instructions for coding agents (Codex, Claude Code)

Two Hulls is a static, single-page training app for a beginner learning to skipper a cruising catamaran in Croatia. It is served by GitHub Pages from the repository root. Keep it that way: plain HTML, CSS and JavaScript, no build step, no frameworks, no npm dependencies.

## Where things live

- Phase steps are `[id, text]` or `[id, text, "sail" | "power"]` for track-specific steps. Licence rows may end with `"power"`. Keep general sea time separate from qualification-specific credit and actual berth counts.
- `content.js` sets `window.COURSE`. All teaching content is data here: `phases`, `modules` (each with `lessons` and `quiz`), `knots`, `giveway`, `lights`, `licences`, `sources`.
- `app.js` renders everything from `window.COURSE`. Every visit opens on the home view (`renderHome`): the aerial hero photo, the next lesson, the six-waypoint voyage line and links to each section. The plan view (`#plan`) has the voyage chart (`chartSvg`), drawn from real latitude and longitude in `LAND`, `ISLES`, `WPT` and `LEGS`. Add content in `content.js`; change `app.js` only for new behaviour.
- `index.html` holds the layout and all CSS. Colours are CSS variables in `:root`, with a dark theme block. Use the variables, never raw colours.
- `graphics.js` sets `window.FIGS[lessonId]` = array of `{ svg, cap }`: hand-drawn inline SVG diagrams built with the helpers in `window.G` (boats, arrows, labels, chevrons, a real-coordinate Adriatic map). Theme classes for figures are in `index.html` under "lesson figures".
- `photos.js` sets `window.PHOTOS[lessonId]` = `{ src, w, h, cap, alt }`: one AI-generated lead photo per lesson, stored in `photos/` as 1080 x 720 WebP (quality about 74). `photos/hero.webp` is the 1200 x 800 home photo. Rules and prompts are in `codex/PHOTO_PROMPTS.md`. Never let a photo show something the lesson says is wrong; no text in photos.
- `quizzes.js` sets `window.LESSON_QUIZ[lessonId]` = exactly 3 questions per lesson. Two of three correct passes the knowledge check. Reading and practical completion are tracked independently.
- `glossary.js` sets `window.GLOSSARY`: every sailing term with a plain definition.
- `codex/GRAPHICS_TASKS.md` lists one ready prompt per lesson for adding an extra figure.

## Content shapes

- Lesson: `{ id, t, mins, body: [paragraph | [bullet, ...]], drill, verify? }`. Body strings may contain `<b>` and `<em>` only.
- Quiz item: `{ q, a: [4 options], c: index of the correct option, why }`.
- Ids must be unique and must never be renamed: saved progress is keyed by them. Add new ids instead.
- Lesson quiz item: same shape as a module quiz item. Options are shuffled on screen in every quiz and drill, so never write "all of the above".
- Wrong answers must be believable to a beginner and about the same length as the right one. No joke options, and the right answer must not be the obviously longest.

## Figures

- viewBox width 360, any height. Use theme classes (`fk` ink fill, `fm` magenta, `fsh` water, `fla` land, `tl` label text, `ts` small text, `cm`/`cp`/`cg` coloured text) so light and dark mode both work. Raw colours only for physical buoy and light colours.
- Check every figure at 390 px wide in both themes: no clipped text, no overlapping labels.
- Mark example numbers ILLUSTRATIVE and maps SCHEMATIC. Never draw a chart someone could navigate by.

## Accuracy rules

- Every licence rule, regulation, radio channel, phone number or border rule must be backed by an entry in `sources`. If you cannot cite it, do not add it.
- Anything that may change (licence limits, broadcast schedules, Schengen rules) gets a `verify` note on its lesson.
- Use nautical miles, knots and metres. Europe uses IALA buoyage Region A (red to port entering harbour).
- The learner is a complete beginner. Write short, plain, active sentences. Explain every sailing word in plain English the first time it appears in course order (bold it with `<b>` and define it in the same sentence), even if a later lesson covers it in depth.
- Every sailing word also needs an entry in `glossary.js` (`t` headword, `m` other forms, `d` one-sentence plain definition, `l` lesson number). The app underlines the first use of each glossary word on a screen; tapping it shows the definition. Avoid ambiguous everyday words as glossary forms (such as "run", "watch", "line"), because they would be underlined in the wrong places.
- Quiz wrong answers must also be plain words: never use an unexplained term as a distractor.

## Offline and loading

- `sw.js` is a service worker for the GitHub Pages copy. Each release of the app files is saved whole into its own cache (`CORE_VERSION`) on install and served from there, so an update can never leave a mix of versions. **Bump `CORE_VERSION` in `sw.js` on every commit that changes an app file**, and add any new top-level file to `CORE`; phones pick up the new release on their next launch. Photos and knot pictures live in a separate media cache filled by **Save for offline** on Home and are never re-downloaded: when you replace a picture, give it a new file name.
- The service worker is never registered inside Claude (`window.claude` present).
- `graphics.js` is not in `index.html`. `app.js` loads it after the home screen appears, or at once when a lesson or drill needs it. Code must cope with `window.FIGS` and `window.KNOT_FIGS` being missing for a moment.

## Saving

The v2 progress format retains the legacy `localStorage` key `twohulls.v1` for migration. Copies from different devices are combined with `merge()` in `app.js`, never overwritten: every tick or un-tick records its time in `state.t` (call `stamp(bag, id)`), deleted logbook ids go in `state.gone`, and scores keep the best. Any new progress field must be added to `blank()`, `normalize()` and `merge()`. Logbook edits record a per-field edit time in `entry.ft` (fields listed in `LOG_FIELDS`), and `mergeEntry()` keeps the later edit of each field. Simulator berths are counted by unique ids in `state.berthIds` on top of the legacy `drills.berths` baseline. Unreadable saved copies are set aside under `twohulls.bad.*`, never deleted. Tabs write local journals before compacting under a Web Lock. Keep concurrent writers separate and preserve deletion markers. Inside Claude the app also syncs through `window.claude.use("db")`, and the Coach uses `window.claude.use("sample")`. Both are optional: the code must keep working when `window.claude` is absent, as it is on GitHub Pages.

## Before you commit

1. `node --check content.js && node --check graphics.js && node --check photos.js && node --check quizzes.js && node --check glossary.js && node --check app.js && node --check sw.js`
2. Open `index.html` in a browser at phone width (390 px). Check there is no sideways scrolling and no console errors.
3. Run `node codex/check_quizzes.js` to validate the answer banks and check for answer-length shortcuts.
