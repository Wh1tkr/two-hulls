# Codex tasks: more lesson graphics

Every lesson already has at least one diagram in `graphics.js`. These prompts ask Codex for an extra one per lesson.

**Status, November 2026:** all 51 have been run. Codex drew each one in its own copy of the repo (`codex/run_figs.ps1`, briefs in `codex/figure_tasks.json`), every result was checked against its lesson, and they are now at the end of `graphics.js`. Some briefs were narrowed to what the lesson text supports; the briefs file has the versions actually used. Use the prompts below for a third figure or to redo one.

## How to run one

```
git clone https://github.com/Wh1tkr/two-hulls.git
cd two-hulls
codex
```

Paste one prompt below into Codex. Do one lesson per pull request so each can be checked.

## Rules Codex must follow

These are also in AGENTS.md.

- Add figures to `window.FIGS[lessonId]` in `graphics.js` using the `G` helpers. Inline SVG only, no image files, no external libraries.
- Use the theme classes (`fk`, `fm`, `fsh`, `tl`, `ts` and so on), never raw colours, except physical buoy and light colours.
- viewBox width 360. Check at 390 px phone width in light and dark mode: no text cut off, no labels overlapping.
- Every fact in a figure must match the lesson text or a source in `content.js`. Mark example numbers ILLUSTRATIVE and maps SCHEMATIC.
- Write a one-sentence caption in plain English.

## Prompts

### Module 1: Know your catamaran

**m1l1 · Boat words you need first**
Already drawn: Port and starboard belong to the boat, not to you.

```
Read AGENTS.md and codex/GRAPHICS_TASKS.md. In graphics.js, add a second figure to window.FIGS.m1l1 for the lesson "Boat words you need first": A labelled photo-style illustration of a real cruising cat from above, with the helm station, cockpit and both bows marked. Follow the figure rules, keep it accurate to the lesson text in content.js, and show me a screenshot at 390 px in light and dark mode before committing.
```

**m1l2 · Mast, sails and ropes**
Already drawn: A cruising catamaran's rig from the side.

```
Read AGENTS.md and codex/GRAPHICS_TASKS.md. In graphics.js, add a second figure to window.FIGS.m1l2 for the lesson "Mast, sails and ropes": An exploded diagram of the mainsail: head, luff, leech, foot, battens, reef points and clew. Follow the figure rules, keep it accurate to the lesson text in content.js, and show me a screenshot at 390 px in light and dark mode before committing.
```

**m1l3 · Engines and systems**
Already drawn: A typical layout seen from above, bow to the right; WOBBLE: the check before every engine start.

```
Read AGENTS.md and codex/GRAPHICS_TASKS.md. In graphics.js, add a second figure to window.FIGS.m1l3 for the lesson "Engines and systems": A cutaway of one engine bay showing the raw-water seacock, strainer, impeller, fuel filter and dipstick in the order you check them. Follow the figure rules, keep it accurate to the lesson text in content.js, and show me a screenshot at 390 px in light and dark mode before committing.
```

**m1l4 · Why two hulls change everything**
Already drawn: Seen from behind in a gust; High topsides catch wind, and only about 1.

```
Read AGENTS.md and codex/GRAPHICS_TASKS.md. In graphics.js, add a second figure to window.FIGS.m1l4 for the lesson "Why two hulls change everything": An animation-ready sequence: a gust hits a monohull and a cat; the monohull heels, the cat's wind instrument climbs. Follow the figure rules, keep it accurate to the lesson text in content.js, and show me a screenshot at 390 px in light and dark mode before committing.
```

### Module 2: How sailing works

**m2l1 · Wind is everything**
Already drawn: Apparent wind is the true wind plus the wind your own movement makes; The Beaufort scale in knots, and what each force means for a learner on a cruising catamaran.

```
Read AGENTS.md and codex/GRAPHICS_TASKS.md. In graphics.js, add a second figure to window.FIGS.m2l1 for the lesson "Wind is everything": An interactive slider: boat speed and true wind in, apparent wind angle and speed out. Follow the figure rules, keep it accurate to the lesson text in content.js, and show me a screenshot at 390 px in light and dark mode before committing.
```

**m2l2 · Points of sail**
Already drawn: The wind blows down the page.

```
Read AGENTS.md and codex/GRAPHICS_TASKS.md. In graphics.js, add a second figure to window.FIGS.m2l2 for the lesson "Points of sail": A wind-rose poster of the six points of sail with sheet positions drawn on a cruising cat. Follow the figure rules, keep it accurate to the lesson text in content.js, and show me a screenshot at 390 px in light and dark mode before committing.
```

**m2l3 · Turning: tacking and gybing**
Already drawn: Tacking turns the bow through the wind to zigzag upwind.

```
Read AGENTS.md and codex/GRAPHICS_TASKS.md. In graphics.js, add a second figure to window.FIGS.m2l3 for the lesson "Turning: tacking and gybing": A step-by-step strip of a tack on a cat, showing when the jib is held back to push the bow round. Follow the figure rules, keep it accurate to the lesson text in content.js, and show me a screenshot at 390 px in light and dark mode before committing.
```

**m2l4 · Setting the sails (trim)**
Already drawn: Ribbons called telltales show the airflow on the front of the jib.

```
Read AGENTS.md and codex/GRAPHICS_TASKS.md. In graphics.js, add a second figure to window.FIGS.m2l4 for the lesson "Setting the sails (trim)": Side-by-side views of a jib that is over-trimmed, correct and under-trimmed, with telltales. Follow the figure rules, keep it accurate to the lesson text in content.js, and show me a screenshot at 390 px in light and dark mode before committing.
```

**m2l5 · Reefing: making the sails smaller**
Already drawn: Each reef lowers the mainsail to the next line of reef points.

```
Read AGENTS.md and codex/GRAPHICS_TASKS.md. In graphics.js, add a second figure to window.FIGS.m2l5 for the lesson "Reefing: making the sails smaller": Step-by-step reefing sequence for a slab-reefed catamaran mainsail at the mast and boom. Follow the figure rules, keep it accurate to the lesson text in content.js, and show me a screenshot at 390 px in light and dark mode before committing.
```

### Module 3: Handling under power

**m3l1 · Steering with two engines**
Already drawn: Steering with the throttles.

```
Read AGENTS.md and codex/GRAPHICS_TASKS.md. In graphics.js, add a second figure to window.FIGS.m3l1 for the lesson "Steering with two engines": An eight-panel grid of every throttle combination (ahead, neutral, astern on each side) and the result. Follow the figure rules, keep it accurate to the lesson text in content.js, and show me a screenshot at 390 px in light and dark mode before committing.
```

**m3l2 · Wind, slowing down and going slowly**
Already drawn: Stop in a crosswind and a cat slides sideways quickly, and its bows blow downwind first; A light catamaran stops quickly when you take the power off, so approach slowly.

```
Read AGENTS.md and codex/GRAPHICS_TASKS.md. In graphics.js, add a second figure to window.FIGS.m3l2 for the lesson "Wind, slowing down and going slowly": Stopping distance diagram: a cat coasting from 2, 3 and 4 knots to a stop, with and without astern. Follow the figure rules, keep it accurate to the lesson text in content.js, and show me a screenshot at 390 px in light and dark mode before committing.
```

**m3l3 · Parking stern-first (stern-to)**
Already drawn: Stern-to on a lazy line, the standard Croatian marina berth; The same berth from the side.

```
Read AGENTS.md and codex/GRAPHICS_TASKS.md. In graphics.js, add a second figure to window.FIGS.m3l3 for the lesson "Parking stern-first (stern-to)": A five-frame storyboard of a stern-to arrival in a crosswind, seen from above. Follow the figure rules, keep it accurate to the lesson text in content.js, and show me a screenshot at 390 px in light and dark mode before committing.
```

**m3l4 · Mooring buoys and anchoring**
Already drawn: On a buoy, a line from each bow through the buoy's ring makes a V-shaped bridle, so the load is shared and the cat lies straight; Let out at least five times the depth in chain, more if wind is forecast.

```
Read AGENTS.md and codex/GRAPHICS_TASKS.md. In graphics.js, add a second figure to window.FIGS.m3l4 for the lesson "Mooring buoys and anchoring": Two-line anchoring in a narrow Dalmatian cove with stern lines to rocks, wind from the north-east. Follow the figure rules, keep it accurate to the lesson text in content.js, and show me a screenshot at 390 px in light and dark mode before committing.
```

**m3l5 · Leaving and coming home**
Already drawn: The departure routine, in order; Coming back: call the marina on VHF, usually channel 17 in Croatia, and arrive with daylight to spare.

```
Read AGENTS.md and codex/GRAPHICS_TASKS.md. In graphics.js, add a second figure to window.FIGS.m3l5 for the lesson "Leaving and coming home": A printable departure checklist card in the app's chart style. Follow the figure rules, keep it accurate to the lesson text in content.js, and show me a screenshot at 390 px in light and dark mode before committing.
```

### Module 4: Rules of the road

**m4l1 · The three duties**
Already drawn: Line the other vessel up against part of your own boat, such as a shroud.

```
Read AGENTS.md and codex/GRAPHICS_TASKS.md. In graphics.js, add a second figure to window.FIGS.m4l1 for the lesson "The three duties": A radar/AIS screen illustration showing CPA (closest point of approach) for a crossing ship. Follow the figure rules, keep it accurate to the lesson text in content.js, and show me a screenshot at 390 px in light and dark mode before committing.
```

**m4l2 · Sailboat meets sailboat**
Already drawn: Left: on opposite tacks, the boat with the wind over her port side gives way.

```
Read AGENTS.md and codex/GRAPHICS_TASKS.md. In graphics.js, add a second figure to window.FIGS.m4l2 for the lesson "Sailboat meets sailboat": A four-panel set of sail-meets-sail situations including one where tack cannot be determined. Follow the figure rules, keep it accurate to the lesson text in content.js, and show me a screenshot at 390 px in light and dark mode before committing.
```

**m4l3 · Under engine**
Already drawn: Three meetings under engine.

```
Read AGENTS.md and codex/GRAPHICS_TASKS.md. In graphics.js, add a second figure to window.FIGS.m4l3 for the lesson "Under engine": Night versions of head-on, crossing and overtaking, showing only the lights each vessel sees. Follow the figure rules, keep it accurate to the lesson text in content.js, and show me a screenshot at 390 px in light and dark mode before committing.
```

**m4l4 · Who has priority**
Already drawn: Vessels that can manoeuvre less get priority.

```
Read AGENTS.md and codex/GRAPHICS_TASKS.md. In graphics.js, add a second figure to window.FIGS.m4l4 for the lesson "Who has priority": Night lights for each vessel on the priority ladder, beside the day shapes already drawn. Follow the figure rules, keep it accurate to the lesson text in content.js, and show me a screenshot at 390 px in light and dark mode before committing.
```

**m4l5 · Lights, shapes and sounds**
Already drawn: Where each light shines, seen from above; Sound signals.

```
Read AGENTS.md and codex/GRAPHICS_TASKS.md. In graphics.js, add a second figure to window.FIGS.m4l5 for the lesson "Lights, shapes and sounds": Lights for a sailing vessel under 20 m using a masthead tricolour, compared with deck-level lights. Follow the figure rules, keep it accurate to the lesson text in content.js, and show me a screenshot at 390 px in light and dark mode before committing.
```

### Module 5: Navigation

**m5l1 · Reading a chart**
Already drawn: Reading a chart: soundings in metres, a contour line, a rock symbol and a light.

```
Read AGENTS.md and codex/GRAPHICS_TASKS.md. In graphics.js, add a second figure to window.FIGS.m5l1 for the lesson "Reading a chart": A key to the 12 chart symbols a beginner meets first in Croatian charts. Follow the figure rules, keep it accurate to the lesson text in content.js, and show me a screenshot at 390 px in light and dark mode before committing.
```

**m5l2 · Compass and bearings**
Already drawn: Left: magnetic north sits about 5° east of true north in the Adriatic.

```
Read AGENTS.md and codex/GRAPHICS_TASKS.md. In graphics.js, add a second figure to window.FIGS.m5l2 for the lesson "Compass and bearings": A worked example converting a compass bearing to true with variation and deviation. Follow the figure rules, keep it accurate to the lesson text in content.js, and show me a screenshot at 390 px in light and dark mode before committing.
```

**m5l3 · Speed, time and distance**
Already drawn: Cover the one you want: distance equals speed times time.

```
Read AGENTS.md and codex/GRAPHICS_TASKS.md. In graphics.js, add a second figure to window.FIGS.m5l3 for the lesson "Speed, time and distance": A fuel-range diagram: tank size, burn per hour on two engines, range at 6 knots with a one-third reserve. Follow the figure rules, keep it accurate to the lesson text in content.js, and show me a screenshot at 390 px in light and dark mode before committing.
```

**m5l4 · Buoys: Europe is the other way round**
Already drawn: Entering a harbour in Croatia or Italy: red marks on your port side, green on your starboard side; Cardinal marks are yellow and black and name the side of safe water.

```
Read AGENTS.md and codex/GRAPHICS_TASKS.md. In graphics.js, add a second figure to window.FIGS.m5l4 for the lesson "Buoys: Europe is the other way round": Night appearance of IALA A lateral and cardinal marks with their light rhythms. Follow the figure rules, keep it accurate to the lesson text in content.js, and show me a screenshot at 390 px in light and dark mode before committing.
```

**m5l5 · Planning a trip**
Already drawn: APEM keeps going round until you arrive.

```
Read AGENTS.md and codex/GRAPHICS_TASKS.md. In graphics.js, add a second figure to window.FIGS.m5l5 for the lesson "Planning a trip": A filled-in passage plan sheet for Split to Vis. Follow the figure rules, keep it accurate to the lesson text in content.js, and show me a screenshot at 390 px in light and dark mode before committing.
```

**m5l6 · Tides and currents**
Already drawn: Dalmatia's tide rises and falls only a few tens of centimetres.

```
Read AGENTS.md and codex/GRAPHICS_TASKS.md. In graphics.js, add a second figure to window.FIGS.m5l6 for the lesson "Tides and currents": A tidal curve and rule-of-twelfths diagram for the tidal training week. Follow the figure rules, keep it accurate to the lesson text in content.js, and show me a screenshot at 390 px in light and dark mode before committing.
```

### Module 6: Adriatic weather

**m6l1 · Reading a forecast**
Already drawn: Read a forecast in this order, every morning and evening.

```
Read AGENTS.md and codex/GRAPHICS_TASKS.md. In graphics.js, add a second figure to window.FIGS.m6l1 for the lesson "Reading a forecast": A labelled screenshot-style mock of a DHMZ Adriatic marine forecast explaining each section. Follow the figure rules, keep it accurate to the lesson text in content.js, and show me a screenshot at 390 px in light and dark mode before committing.
```

**m6l2 · Maestral, the friendly wind**
Already drawn: The maestral's daily rhythm: calm mornings, building from late morning, strongest in the afternoon, gone by sunset.

```
Read AGENTS.md and codex/GRAPHICS_TASKS.md. In graphics.js, add a second figure to window.FIGS.m6l2 for the lesson "Maestral, the friendly wind": A map of where the maestral is strongest in the Dalmatian channels. Follow the figure rules, keep it accurate to the lesson text in content.js, and show me a screenshot at 390 px in light and dark mode before committing.
```

**m6l3 · Bura, the dangerous wind**
Already drawn: Bura pours off the coastal mountains as a cold north-easterly.

```
Read AGENTS.md and codex/GRAPHICS_TASKS.md. In graphics.js, add a second figure to window.FIGS.m6l3 for the lesson "Bura, the dangerous wind": A map of known bura hot spots on the Croatian coast, with sheltered harbours marked. Follow the figure rules, keep it accurate to the lesson text in content.js, and show me a screenshot at 390 px in light and dark mode before committing.
```

**m6l4 · Jugo, the slow wind**
Already drawn: Jugo blows from the south-east along the whole length of the Adriatic, so waves have a long run to build; After a jugo the front passes and the wind can swing to north-west or bura within minutes.

```
Read AGENTS.md and codex/GRAPHICS_TASKS.md. In graphics.js, add a second figure to window.FIGS.m6l4 for the lesson "Jugo, the slow wind": A synoptic chart sketch showing the low pressure system that brings jugo. Follow the figure rules, keep it accurate to the lesson text in content.js, and show me a screenshot at 390 px in light and dark mode before committing.
```

**m6l5 · Nevera, the summer storm**
Already drawn: A nevera is a summer squall, usually arriving from the west on a hot afternoon.

```
Read AGENTS.md and codex/GRAPHICS_TASKS.md. In graphics.js, add a second figure to window.FIGS.m6l5 for the lesson "Nevera, the summer storm": A cloud identification card: cumulus, towering cumulus and cumulonimbus with anvil. Follow the figure rules, keep it accurate to the lesson text in content.js, and show me a screenshot at 390 px in light and dark mode before committing.
```

**m6l6 · Weather by radio**
Already drawn: VHF channels you will use in Dalmatia.

```
Read AGENTS.md and codex/GRAPHICS_TASKS.md. In graphics.js, add a second figure to window.FIGS.m6l6 for the lesson "Weather by radio": A how-to diagram of a VHF set's controls: volume, squelch, dual watch, channel 16 button. Follow the figure rules, keep it accurate to the lesson text in content.js, and show me a screenshot at 390 px in light and dark mode before committing.
```

### Module 7: Safety and emergencies

**m7l1 · The safety brief**
Already drawn: Show every guest where the safety gear lives before you leave.

```
Read AGENTS.md and codex/GRAPHICS_TASKS.md. In graphics.js, add a second figure to window.FIGS.m7l1 for the lesson "The safety brief": A lifejacket fitting guide: crotch strap, tightening, light and whistle. Follow the figure rules, keep it accurate to the lesson text in content.js, and show me a screenshot at 390 px in light and dark mode before committing.
```

**m7l2 · Someone falls overboard**
Already drawn: The first five seconds decide a recovery; Engines on, sails under control, then come back and approach slowly from downwind so the boat stops beside the person.

```
Read AGENTS.md and codex/GRAPHICS_TASKS.md. In graphics.js, add a second figure to window.FIGS.m7l2 for the lesson "Someone falls overboard": Recovery methods compared: lifesling, halyard lift and stern steps, with when to use each. Follow the figure rules, keep it accurate to the lesson text in content.js, and show me a screenshot at 390 px in light and dark mode before committing.
```

**m7l3 · The radio and the Mayday call**
Already drawn: Lift the red cover and hold the distress button about five seconds: it sends your identity and position.

```
Read AGENTS.md and codex/GRAPHICS_TASKS.md. In graphics.js, add a second figure to window.FIGS.m7l3 for the lesson "The radio and the Mayday call": Pan-Pan and Sécurité scripts in the same card style as the Mayday. Follow the figure rules, keep it accurate to the lesson text in content.js, and show me a screenshot at 390 px in light and dark mode before committing.
```

**m7l4 · Fire, leaks and engine failure**
Already drawn: A seacock is open when its handle lines up with the pipe and closed when it is across it; With one engine failed, the boat turns away from the working side.

```
Read AGENTS.md and codex/GRAPHICS_TASKS.md. In graphics.js, add a second figure to window.FIGS.m7l4 for the lesson "Fire, leaks and engine failure": A fire triangle and extinguisher type chart for boats. Follow the figure rules, keep it accurate to the lesson text in content.js, and show me a screenshot at 390 px in light and dark mode before committing.
```

**m7l5 · Bad weather**
Already drawn: Land downwind of you is a lee shore: every problem pushes you towards it.

```
Read AGENTS.md and codex/GRAPHICS_TASKS.md. In graphics.js, add a second figure to window.FIGS.m7l5 for the lesson "Bad weather": Heavy weather options compared: reef and continue, heave-to, run off, motor into it. Follow the figure rules, keep it accurate to the lesson text in content.js, and show me a screenshot at 390 px in light and dark mode before committing.
```

### Module 8: Longer trips and the Italy crossing

**m8l1 · From day trips to overnight trips**
Already drawn: A simple watch system for an overnight passage.

```
Read AGENTS.md and codex/GRAPHICS_TASKS.md. In graphics.js, add a second figure to window.FIGS.m8l1 for the lesson "From day trips to overnight trips": Alternative watch systems for two, three and four crew. Follow the figure rules, keep it accurate to the lesson text in content.js, and show me a screenshot at 390 px in light and dark mode before committing.
```

**m8l2 · Sailing at night**
Already drawn: The same power vessel seen from four sides at night.

```
Read AGENTS.md and codex/GRAPHICS_TASKS.md. In graphics.js, add a second figure to window.FIGS.m8l2 for the lesson "Sailing at night": A night-vision diagram: red light versus white light and the 20-minute adaptation curve. Follow the figure rules, keep it accurate to the lesson text in content.js, and show me a screenshot at 390 px in light and dark mode before committing.
```

**m8l3 · Planning the crossing to Italy**
Already drawn: Common cruising routes across the Adriatic.

```
Read AGENTS.md and codex/GRAPHICS_TASKS.md. In graphics.js, add a second figure to window.FIGS.m8l3 for the lesson "Planning the crossing to Italy": A timeline of a Vis to Vieste crossing: departure time, shipping lane crossing, arrival in daylight. Follow the figure rules, keep it accurate to the lesson text in content.js, and show me a screenshot at 390 px in light and dark mode before committing.
```

**m8l4 · Paperwork**
Already drawn: Keep every original aboard in one waterproof folder, with a scan of each on your phone.

```
Read AGENTS.md and codex/GRAPHICS_TASKS.md. In graphics.js, add a second figure to window.FIGS.m8l4 for the lesson "Paperwork": A Schengen 90/180-day calculator diagram. Follow the figure rules, keep it accurate to the lesson text in content.js, and show me a screenshot at 390 px in light and dark mode before committing.
```

**m8l5 · Two months island to island**
Already drawn: One natural two-month loop from Split: north to Šibenik and the Kornati, back through the central islands, south to Korčula, Lastovo and Mljet, then the Elaphiti islands near Dubrovnik before working home.

```
Read AGENTS.md and codex/GRAPHICS_TASKS.md. In graphics.js, add a second figure to window.FIGS.m8l5 for the lesson "Two months island to island": A water, fuel and power budget for two people over a week at anchor. Follow the figure rules, keep it accurate to the lesson text in content.js, and show me a screenshot at 390 px in light and dark mode before committing.
```

### Module 9: Owning the boat

**m9l1 · Match the licence to the boat**
Already drawn: Gross tonnage measures volume, not weight.

```
Read AGENTS.md and codex/GRAPHICS_TASKS.md. In graphics.js, add a second figure to window.FIGS.m9l1 for the lesson "Match the licence to the boat": A size-versus-gross-tonnage chart for five popular cruising cats, using published registration data only. Follow the figure rules, keep it accurate to the lesson text in content.js, and show me a screenshot at 390 px in light and dark mode before committing.
```

**m9l2 · Buying well**
Already drawn: Buy in this order.

```
Read AGENTS.md and codex/GRAPHICS_TASKS.md. In graphics.js, add a second figure to window.FIGS.m9l2 for the lesson "Buying well": A survey checklist diagram highlighting catamaran-specific checks: bridgedeck, crossbeams, saildrives, bulkheads. Follow the figure rules, keep it accurate to the lesson text in content.js, and show me a screenshot at 390 px in light and dark mode before committing.
```

**m9l3 · Keeping it running**
Already drawn: A little every week keeps a boat reliable.

```
Read AGENTS.md and codex/GRAPHICS_TASKS.md. In graphics.js, add a second figure to window.FIGS.m9l3 for the lesson "Keeping it running": A saildrive cross-section showing the seal, oil and anode. Follow the figure rules, keep it accurate to the lesson text in content.js, and show me a screenshot at 390 px in light and dark mode before committing.
```

**m9l4 · Your first weeks as an owner**
Already drawn: Climb one step at a time with your own boat.

```
Read AGENTS.md and codex/GRAPHICS_TASKS.md. In graphics.js, add a second figure to window.FIGS.m9l4 for the lesson "Your first weeks as an owner": A personal limits card template with wind, sea state, visibility and crew fields. Follow the figure rules, keep it accurate to the lesson text in content.js, and show me a screenshot at 390 px in light and dark mode before committing.
```

### Module 10: Power catamarans

**m10l1 · What a power catamaran is**
Already drawn: Seen from above; Seen from the side.

```
Read AGENTS.md and codex/GRAPHICS_TASKS.md. In graphics.js, add a second figure to window.FIGS.m10l1 for the lesson "What a power catamaran is": A side-by-side cutaway of a sailing cat and a power cat, showing engine size, fuel tanks and the flybridge. Follow the figure rules, keep it accurate to the lesson text in content.js, and show me a screenshot at 390 px in light and dark mode before committing.
```

**m10l2 · Speed and fuel**
Already drawn: Fuel for every nautical mile, from published tests of one 14 m power cat; Slow is economical: the hulls push through the water; The fuel rule: plan to use no more than two thirds of the tank.

```
Read AGENTS.md and codex/GRAPHICS_TASKS.md. In graphics.js, add a second figure to window.FIGS.m10l2 for the lesson "Speed and fuel": A fuel-burn curve (litres per hour against speed) for a 14 m power cat, using published test figures only. Follow the figure rules, keep it accurate to the lesson text in content.js, and show me a screenshot at 390 px in light and dark mode before committing.
```

**m10l3 · Driving fast safely**
Already drawn: Croatia's 2025 rules near the coast; Your wash is your responsibility.

```
Read AGENTS.md and codex/GRAPHICS_TASKS.md. In graphics.js, add a second figure to window.FIGS.m10l3 for the lesson "Driving fast safely": A plan view of a Dalmatian bay with the 50 m and 300 m lines, a swimming area and a harbour approach marked 8 knots. Follow the figure rules, keep it accurate to the lesson text in content.js, and show me a screenshot at 390 px in light and dark mode before committing.
```

**m10l4 · Waves and weather under power**
Already drawn: Into waves (a head sea), slow down until the boat rides softly.

```
Read AGENTS.md and codex/GRAPHICS_TASKS.md. In graphics.js, add a second figure to window.FIGS.m10l4 for the lesson "Waves and weather under power": A side view of a power cat slamming into a head sea at 18 knots compared with riding softly at 10 knots. Follow the figure rules, keep it accurate to the lesson text in content.js, and show me a screenshot at 390 px in light and dark mode before committing.
```

**m10l5 · Parking a power cat**
Already drawn: A bow thruster pushes the front of the boat sideways; Agree hand signals before you come in, because from the flybridge you may not hear the crew or see the stern corners.

```
Read AGENTS.md and codex/GRAPHICS_TASKS.md. In graphics.js, add a second figure to window.FIGS.m10l5 for the lesson "Parking a power cat": A top view of a power cat backing stern-to with a crosswind, showing engine and bow-thruster use at each step. Follow the figure rules, keep it accurate to the lesson text in content.js, and show me a screenshot at 390 px in light and dark mode before committing.
```

**m10l6 · Power licences and courses**
Already drawn: Two ways to qualify for power.

```
Read AGENTS.md and codex/GRAPHICS_TASKS.md. In graphics.js, add a second figure to window.FIGS.m10l6 for the lesson "Power licences and courses": A decision chart: which power certificate covers which boat length and which trip, from the Croatian ministry table. Follow the figure rules, keep it accurate to the lesson text in content.js, and show me a screenshot at 390 px in light and dark mode before committing.
```

