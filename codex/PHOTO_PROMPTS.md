# Lesson photo prompts

Each lesson opens with one AI-generated photo (`photos/<lessonId>.webp`, 1080 x 720, listed in `photos.js`; generate as JPEG, then convert to WebP). They were made with Codex image generation and checked by hand against the lesson text.

## Rules for photos

- One photo per lesson, 1200 x 800 JPEG, quality about 78, under 300 KB.
- No text, numbers, logos or brand names in the image. AI-drawn text is garbled.
- Anything the lesson teaches must be right in the photo: light colours and sides, buoy colours and shapes (IALA Region A), which way a wind arrow points, ropes and bridles. If it can't be made right, leave that detail out of the picture.
- Before committing, look at every new photo and compare it with the lesson. Redo any that teach something wrong.
- The caption is in `photos.js` (`cap`). The app adds "AI-generated photo" under it automatically.

## Regenerating on Windows

`codex/run_photos.ps1` runs `codex exec` once per lesson, four at a time, and copies each result to `out/<id>.png`. Put it next to `photo_prompts.json` (renamed `prompts.json`) and run:

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File .\run.ps1 m2l1 m3l5
```

With no ids it makes every photo that is missing. Every prompt gets this ending:

> Photorealistic photograph, natural light, landscape 3:2 framing. Absolutely no text, letters, numbers, logos, brand names or watermarks anywhere in the image. People only from the side or behind, no close-up faces.

## Prompts

- **m1l1**: Aerial drone photo looking straight down at a modern white cruising sailing catamaran about 45 feet long (generic design, no brand) anchored in a calm turquoise Dalmatian bay, both hulls and the trampoline net between the bows clearly visible, bows pointing to the top of the frame.
- **m1l2**: Side view from another boat of a modern white cruising sailing catamaran about 45 feet long (generic design, no brand) sailing in a light breeze on blue sea, full mainsail and a smaller headsail (jib) in front of the mast both set, the boom clearly visible along the bottom of the mainsail, rocky islands behind.
- **m1l3**: Inside the engine compartment of a sailing catamaran, seen through the open deck hatch at the back of one hull: a compact marine diesel engine with its drive belt, coolant reservoir and oil dipstick visible, clean and well lit by daylight from above.
- **m1l4**: Two sailboats sailing side by side in the same fresh breeze on the Adriatic: on the left a monohull sailboat heeling (leaning) clearly over, on the right a modern white cruising sailing catamaran about 45 feet long (generic design, no brand) sailing completely flat and upright. Small whitecaps.
- **m2l1**: Looking up a sailboat mast against a deep blue sky to the masthead wind indicator: a thin black arrow on a pivot with two small tail fins. The wind blows from the LEFT of the image to the RIGHT. Like a weathervane, the arrowhead points LEFT, into the wind, and the tail fins are on the RIGHT end. Just below it a small cloth flag streams out to the RIGHT, blown away from the wind. Arrowhead and flag point in opposite directions.
- **m2l2**: Aerial photo of a modern white cruising sailing catamaran about 45 feet long (generic design, no brand) on a beam reach, wind coming from the side, sails let halfway out, a straight wake behind, small ripples on dark blue water between islands.
- **m2l3**: a modern white cruising sailing catamaran about 45 feet long (generic design, no brand) in the middle of a tack, bows turning through the wind, the headsail flapping as it crosses to the other side, crew in the cockpit working a winch, calm sea and islands.
- **m2l4**: Close-up from the cockpit of the front edge of a white headsail with three short red and green ribbons (telltales) streaming straight back along both sides of the sail, sea and sky behind.
- **m2l5**: a modern white cruising sailing catamaran about 45 feet long (generic design, no brand) sailing in a fresh wind with whitecaps, the mainsail reefed: lowered part way so it is noticeably smaller, with the spare lower section of sail neatly folded and tied along the boom. Crew wearing lifejackets.
- **m3l1**: Helm station of a sailing catamaran: a steering wheel and, beside it, two matching engine throttle levers side by side, a hand resting on both levers, a marina softly out of focus behind.
- **m3l2**: a modern white cruising sailing catamaran about 45 feet long (generic design, no brand) motoring very slowly into a Croatian marina on a breezy day, flags on the quay blowing stiffly, the boat's tall sides catching the wind, crew on deck ready with ropes and fenders.
- **m3l3**: Seen from the stone quay: a modern white cruising sailing catamaran about 45 feet long (generic design, no brand) moored stern-to, its stern square to a Croatian stone quay, two stern lines running from the back corners of the boat to iron rings on the quay, and a rope from the bow running steeply down into clear turquoise water. Other boats moored the same way on both sides. Late-afternoon light.
- **m3l4**: a modern white cruising sailing catamaran about 45 feet long (generic design, no brand) at anchor in a quiet pine-fringed Dalmatian bay, seen from the front at water level: two ropes run from the two bows and join in a V at the anchor chain just above the clear water (an anchor bridle). The anchor chain leads down into pale turquoise water over sand.
- **m3l5**: Early morning in a small Croatian harbour: a modern white cruising sailing catamaran about 45 feet long (generic design, no brand) motoring slowly away from a stone town quay, seen from behind, a crew member on the side deck lifting a fender aboard, calm water and soft golden light. No buoys, no harbour light towers and no navigation marks anywhere in the image.
- **m4l1**: A crew member standing at the bow of a sailing catamaran looking ahead through binoculars, a white car ferry visible far away on the open sea, sunny day.
- **m4l2**: View from the deck of a sailboat of two other sailboats on the open Adriatic sailing on crossing courses, one closer and one further off, light breeze, sunny.
- **m4l3**: a modern white cruising sailing catamaran about 45 feet long (generic design, no brand) under engine with all sails down, passing well clear of a large white car ferry in a wide channel between Croatian islands, calm water, both boats' wakes visible.
- **m4l4**: A Croatian fishing trawler working at sea with its nets out behind it, seen from a nearby sailboat keeping well clear, gulls following, calm sea.
- **m4l5**: Night at sea: a motor boat approaching directly towards the camera, seen exactly bow-on, so only its navigation lights show clearly: a green light on the LEFT side of the image and a red light on the RIGHT side of the image, at the same height, with a single white light higher up in the centre. Dark sea, a few distant shore lights on the horizon.
- **m5l1**: A paper nautical chart spread on a boat's chart table, with brass dividers and a pencil on it: sand-coloured land, pale blue shallow water, white deep water, tiny depth numbers too small to read. Warm cabin light.
- **m5l2**: Close-up of a traditional marine steering compass on top of the binnacle in front of a sailboat's wheel: a clear glass dome with a floating rotating compass card inside, marked with fine evenly spaced degree tick marks and a single thin vertical lubber line at the front, sunny sea beyond. Not a dial with a needle. The card has tick marks only, no letters or numbers.
- **m5l3**: a modern white cruising sailing catamaran about 45 feet long (generic design, no brand) sailing on a long passage between Dalmatian islands, a long straight wake stretching behind it, a distant headland ahead, steady breeze.
- **m5l4**: View from the deck of a boat entering a small harbour in Croatia: on the LEFT side of the channel a red cylinder-shaped buoy, on the RIGHT side a green cone-shaped buoy, the harbour town ahead between them.
- **m5l6**: A Croatian stone town quay at the water's edge, the sea calm and almost touching the top of the quay, only a thin band of dark algae a few centimetres high on the stone showing how little the water level changes.
- **m5l5**: Skipper's hands planning a trip on a catamaran saloon table: a paper chart, a thick pilot guidebook, pencil and dividers, a tablet showing a colourful wind-arrow map, a cup of coffee, morning light.
- **m6l1**: Morning in the cockpit of a sailing catamaran in harbour: a person holding a tablet that shows a colourful wind map with arrows, while looking up at the sky and clouds. No readable text on the screen.
- **m6l2**: Summer afternoon on the Adriatic: a steady north-west breeze with small whitecaps, white puffy cumulus clouds over green islands, several sailboats sailing happily.
- **m6l3**: Bura wind on the Croatian coast: a flat band of white cloud sitting on top of bare grey coastal mountains, below it a dark blue sea streaked with white spray being blown off the wave tops, clear sky above.
- **m6l4**: Jugo wind on the Adriatic: grey overcast sky, humid hazy air, long rolling waves from the south-east breaking against a stone breakwater, rain clouds on the horizon.
- **m6l5**: A summer thunderstorm approaching over the Adriatic in the late afternoon: a dark arched shelf cloud moving in from the west, a dark line of wind on the water ahead of it, still bright calm water in the foreground with a modern white cruising sailing catamaran about 45 feet long (generic design, no brand) that has its sails down.
- **m6l6**: A fixed marine VHF radio mounted at a boat's navigation desk, its handset with a coiled cord in a cradle beside it, warm cabin light. No readable text.
- **m7l1**: In the cockpit of a sailing catamaran in harbour, a skipper showing three adult guests how to put on an inflatable lifejacket, everyone seen from the side, relaxed, sunny.
- **m7l2**: From the stern of a sailing catamaran at sea, a crew member points firmly at an orange ring lifebuoy floating in the water some distance behind the boat, calm sea.
- **m7l3**: Close-up of a hand holding the handset of a marine VHF radio at a boat's navigation desk, the radio's red distress button visible under its protective cover. No readable text.
- **m7l4**: Inside a sailing catamaran's galley: a red fire extinguisher in a wall bracket and a fire blanket pouch mounted near the gas cooker, tidy and well lit.
- **m7l5**: A small Croatian harbour sheltered behind a stone breakwater: boats including a modern white cruising sailing catamaran about 45 feet long (generic design, no brand) safely moored with extra ropes, while outside the breakwater big waves break white under a dark stormy sky.
- **m8l1**: Night watch on a sailing catamaran at sea: one crew member at the helm in a lifejacket with a safety tether clipped on, lit by dim red cockpit lights, stars above.
- **m8l2**: View from the cockpit of a sailboat at night at sea: a distant ship's navigation lights on the horizon, a coastline's town lights far away, a starry sky, a lifejacket in the foreground.
- **m8l3**: a modern white cruising sailing catamaran about 45 feet long (generic design, no brand) sailing on the open Adriatic with no land in sight anywhere, empty horizon all around, gentle swell, bright morning sun.
- **m8l4**: a modern white cruising sailing catamaran about 45 feet long (generic design, no brand) arriving at the harbour of a whitewashed southern Italian town built on a limestone cliff above the sea, calm water, late morning.
- **m8l5**: a modern white cruising sailing catamaran about 45 feet long (generic design, no brand) anchored alone in a quiet Dalmatian cove at sunset, solar panels on its roof, a small inflatable dinghy tied behind, towels drying on the rail, pine trees on the shore.
- **m9l1**: Aerial photo of a large Croatian charter marina full of white sailing catamarans and monohulls of many different sizes moored in long rows, mountains behind.
- **m9l2**: a modern white cruising sailing catamaran about 45 feet long (generic design, no brand) hauled out of the water in a boatyard, standing on metal supports, a marine surveyor in overalls inspecting the underside of one hull with a torch.
- **m9l3**: Close-up of a catamaran hull out of the water: the saildrive leg (an engine drive leg coming straight down through the hull) with its folding propeller, fresh dark antifouling paint, boatyard behind.
- **m9l4**: An instructor and a new owner at the helm of a modern white cruising sailing catamaran about 45 feet long (generic design, no brand) practising slow manoeuvres in a quiet Croatian marina, the instructor pointing towards a berth, calm morning.
- **m10l1**: a modern white cruising power catamaran about 45 feet long with a flybridge and no mast (generic design, no brand) at anchor in a turquoise Dalmatian bay, the flybridge steering position on the roof clearly visible, sunny day.
- **m10l2**: a modern white cruising power catamaran about 45 feet long with a flybridge and no mast (generic design, no brand) tied up at a Croatian marina fuel dock, a fuel nozzle inserted in its deck filler, sunny morning.
- **m10l3**: a modern white cruising power catamaran about 45 feet long with a flybridge and no mast (generic design, no brand) moving slowly with only a small wake along a rocky Croatian coastline, a line of small yellow buoys marking a swimming area close to the shore.
- **m10l4**: a modern white cruising power catamaran about 45 feet long with a flybridge and no mast (generic design, no brand) heading into moderate waves coming towards it, spray flying from the bows, cloudy sky, open sea.
- **m10l5**: a modern white cruising power catamaran about 45 feet long with a flybridge and no mast (generic design, no brand) reversing slowly into a stern-to berth in a Croatian marina, a crew member on the rear platform holding a stern line, calm water.
- **m10l6**: An instructor and a student aboard a small training powerboat on calm water, the student steering, the instructor pointing ahead, sunny day.
