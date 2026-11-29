# Two Hulls

A training app that takes a complete beginner to skippering a cruising catamaran in Dalmatia, Croatia, island hopping for two months, and crossing the Adriatic to Italy.

**Open it:** https://wh1tkr.github.io/two-hulls/

## What's in it

- **Plan:** six waypoints from ground school (winter 2026) to owning the boat (2029), with checklists and logbook targets for each.
- **Learn:** 45 short lessons in 9 modules, each with a check. Four out of five correct is a pass.
- **Practice:** twin-engine berthing simulator, points of sail, who gives way, lights at night, six knots, and a Mayday script builder.
- **Logbook:** sea miles, days, skipper days, night hours and passages, measured against RYA Yachtmaster Offshore sea time.
- **Coach:** a Claude tutor that knows your progress. It works only in the Claude copy: https://claude.ai/artifact/8zSeJrRqtMFdF4WdGQrubH

Progress saves in the browser you use. To move it between devices, use **Logbook → Move your progress**.

## Files

| File | What it holds |
|---|---|
| `index.html` | Page layout and styles |
| `content.js` | Every lesson, quiz question, drill, phase and source. Edit course content here. |
| `app.js` | App logic: views, simulator, drills, logbook, saving |

No build step and no dependencies. Open `index.html` in a browser to run it locally.

## Accuracy

Licence rules, radio channels and border rules were checked in November 2026 against the sources listed in the app. Croatia announced a licence reform in June 2026, so confirm with the harbourmaster's office before relying on any rule. This app teaches; it does not replace instruction on the water.
