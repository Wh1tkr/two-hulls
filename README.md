# Two Hulls

A training app for a beginner preparing to skipper a sailing or power catamaran in Dalmatia, Croatia, cruise between islands for two months, and cross the Adriatic to Italy.

**Open it:** https://wh1tkr.github.io/two-hulls/

## What's in it

- **Plan:** a schematic chart of the voyage from Split to Vieste, and six waypoints from ground school (winter 2026) to owning the boat (2029), with checklists and logbook targets for each. Choose Sail, Power, or Both. Track-specific checklists and the next recommended lesson follow that choice.
- **Home:** one next-lesson action, a visible Sail/Power track selector, and separate progress cards for lessons reviewed, lesson checks passed and practice tasks completed. Tap a progress card to find the work that remains. Sea time stays in the voyage summary and logbook. Valid section links open directly. The Adriatic cover is an AI-generated illustration, not a navigation reference.
- **Learn:** 51 short lessons in 10 modules (module 10 covers power catamarans), written for complete beginners, with tap-to-explain words, a Words A–Z page, a realistic photo opening every lesson, 119 diagrams (at least two per lesson), a 3-question check after every lesson, and a longer check after every module. Reviewing a lesson, passing its knowledge check, and completing the practical task are recorded separately.
- **Practice:** twin-engine berthing simulator, points of sail, who gives way, lights at night, six illustrated knots, a fuel planner using the usable fuel aboard, and a Mayday script builder.
- **Logbook:** general sea time, real stern-to berths, and documented qualifying experience for sail and power. The sail tracker checks boat and passage details. The motor tracker shows experience toward the Coastal Skipper Motor course.
- **Coach:** a Claude tutor that knows your progress. It works only in the Claude copy: https://claude.ai/artifact/8zSeJrRqtMFdF4WdGQrubH

**Lesson library:** search by topic or lesson number and filter to your track, all tracks, lessons to review, checks to pass or tasks to do. Each lesson shows its reading, check and practical status independently. Harbour demonstrations and study tools expand above the modules.

**Study tools:** search across lessons, loaded diagram captions, drills and glossary definitions. Enlarge a figure or explore the first lesson's interactive boat. Five-question reviews and 15-question practice exams prioritize weak topics and unpassed checks without changing formal scores. Missed-question review reports first-attempt results; retries still support learning and spaced review. Narration depends on the device's speech support.

**Simulator:** choose a scenario, use the buttons or throttle sliders, and replay the most recent two minutes of a session. Replay never increments the berth counter. This is a schematic practice model, not a validated simulation of a specific hull.

**This device only:** notes, bookmarks, confidence, reading position, review preferences, vessel presets, new-trip drafts and theme use separate browser storage. These are not included in progress transfer or cloud sync. The trip JSON export is a separate report, not a progress transfer code.

**Offline:** on the GitHub copy, tap **Save for offline** on Home once (on iPhone, inside the copy opened from your home screen). After that the lessons, photos and drills open without signal. Videos stream online; their transcripts and quick checks work offline. A downloaded update waits until the existing Two Hulls tabs and home-screen app close before taking over, so an active lesson keeps a matching set of app files. Reopen the app to use the update.

Progress saves in the browser you use. To move it between devices, use **Logbook → Move your progress**; loading a valid code combines its entries, scores, and timestamped changes with this device. Supported Claude environments also sync progress in the viewer’s private database. The sync indicator reports local storage or cloud failures.

Finish an unsaved trip before importing progress. Invalid dates, malformed trip fields and inconsistent imported records are rejected without changing the current progress. Readable data from a damaged local save is recovered, and the original copy is preserved when the next save runs.

## Files

| File | What it holds |
|---|---|
| `index.html` | Page layout and styles |
| `content.js` | Every lesson, quiz question, drill, phase and source. Edit course content here. |
| `graphics.js` | Lesson diagrams as inline SVG |
| `knots/` | Offline illustrations from the US Coast Guard Boat Crew Handbook. Each practice figure links to the source. |
| `photos.js` | The lead photo for each lesson (files in `photos/`), with captions |
| `quizzes.js` | Three questions per lesson |
| `glossary.js` | Every sailing term in plain English; underlined words in the app open these |
| `app.js` | App logic: views, simulator, drills, logbook, saving |
| `sw.js` | Offline support for the GitHub copy. Bump `CORE_VERSION` when app files change. |
| `manifest.webmanifest` | Home-screen app name, colours and icons |
| `codex/GRAPHICS_TASKS.md` | Ready-to-paste Codex prompts for extra diagrams |
| `codex/PHOTO_PROMPTS.md` | The Codex prompts behind every lesson photo, and how to regenerate them |

No build step and no dependencies. Open `index.html` in a browser to run it locally.

## Accuracy

The Plan lists the authorities used for Croatian operating areas, certificates, Italian arrival formalities and RYA experience criteria. Check the current rules for the actual vessel, flag, crew and voyage. Practise emergency and boat-handling procedures with a qualified instructor on the intended boat.
