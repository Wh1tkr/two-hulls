/* Course content for Two Hulls. Authored text only: no user data lives here. */
window.COURSE = {
  phases: [
    {
      id: "p0", wp: "WP0", name: "Ground school", when: "Dec 2026 – Feb 2027", where: "At home, this app",
      why: "Learn the language before you step aboard. Every course afterwards goes faster.",
      target: null,
      steps: [
        ["p0a", "Finish modules 1 to 4 here and pass each check"],
        ["p0b", "Tie the six knots without looking"],
        ["p0c", "Book ASA 101 and 103 for spring at a school near home (inland lakes count)"],
        ["p0d", "Get out once as a guest on any sailboat: a club open day or a friend's boat"]
      ]
    },
    {
      id: "p1", wp: "WP1", name: "First sails", when: "Mar – Jun 2027", where: "Home waters, small keelboat",
      why: "Small boats teach wind fastest, and mistakes are cheap. Catamarans hide what the wind is doing; a keelboat shows you.",
      target: { days: 10, nm: 100 },
      steps: [
        ["p1a", "ASA 101 Keelboat Sailing"],
        ["p1b", "ASA 103 Coastal Cruising"],
        ["p1c", "Join a club or sailing co-op and sail ten separate days"],
        ["p1d", "Helm a tack, a gybe and a crew-overboard pickup with no help"]
      ]
    },
    {
      id: "p2", wp: "WP2", name: "Bareboat and catamaran", when: "Jul – Oct 2027", where: "Liveaboard course week on a cruising cat",
      why: "This is the week you become legal to skipper in Croatia, and the first time you handle two engines.",
      target: { days: 20, nm: 300 },
      steps: [
        ["p2a", "ASA 104 Bareboat Cruising"],
        ["p2b", "ASA 114 Cruising Catamaran (often taught with 104 in one week)"],
        ["p2c", "VHF radio operator certificate"],
        ["p2d", "Apply for the International Proficiency Certificate (IPC)"],
        ["p2e", "One week in Dalmatia with a hired skipper who coaches while you helm"]
      ]
    },
    {
      id: "p3", wp: "WP3", name: "Dalmatia apprenticeship", when: "2028 season", where: "Split, Trogir, Šibenik charter bases",
      why: "Licences are paper. This season turns them into habits: stern-to berthing, buoys, anchoring, and reading bura and jugo.",
      target: { days: 35, nm: 900, night: 12 },
      steps: [
        ["p3a", "Skipper a charter cat for a week, with a coach aboard for the first two days"],
        ["p3b", "Second charter week entirely as skipper"],
        ["p3c", "Berth stern-to on a lazy line 20 times, pick up 10 buoys, anchor overnight 10 times"],
        ["p3d", "ASA 105 and 106, or RYA Day Skipper then Coastal Skipper in Croatia"],
        ["p3e", "First night passage, and 12 night hours in the logbook"],
        ["p3f", "Sit out a forecast bura or jugo in a safe harbour, then debrief what you saw"]
      ]
    },
    {
      id: "p4", wp: "WP4", name: "Passage maker", when: "Late 2028 – 2029", where: "Open Adriatic and tidal waters",
      why: "Italy is 12 to 15 hours of open sea with shipping. You cross it first as crew, then in command.",
      target: { days: 50, nm: 2500, night: 12 },
      steps: [
        ["p4a", "Cross the Adriatic as crew under an experienced skipper"],
        ["p4b", "Cross the Adriatic as skipper with a mentor aboard"],
        ["p4c", "One tidal mile-building week (the Adriatic is almost tideless)"],
        ["p4d", "Diesel engine course, first aid at sea, sea survival"],
        ["p4e", "RYA Yachtmaster Coastal exam"],
        ["p4f", "Reach Yachtmaster Offshore sea time: 2,500 nm, 50 days, 5 days as skipper"]
      ]
    },
    {
      id: "p5", wp: "WP5", name: "Owner", when: "2029", where: "Your own catamaran, Dalmatia",
      why: "By now buying is a boat decision, not a competence gamble.",
      target: null,
      steps: [
        ["p5a", "Confirm your certificate covers the boat's length and gross tonnage before you sign"],
        ["p5b", "Independent survey and sea trial"],
        ["p5c", "A week of own-boat tuition with an instructor on your catamaran"],
        ["p5d", "Shakedown: two weeks close to your home marina"],
        ["p5e", "Two months island to island"],
        ["p5f", "Italy and back"]
      ]
    }
  ],

  expert: { nm: 2500, days: 50, skipper: 5, night: 12, passages: 5 },

  licences: [
    ["ASA 104 Bareboat", "Yes, to 18 m", "No"],
    ["ASA 106 Advanced Coastal", "Yes, to 24 m", "Yes"],
    ["ASA IPC", "Yes", "Yes"],
    ["RYA Day Skipper practical", "Yes, to 18 m", "Yes"],
    ["RYA Coastal Skipper CoC", "Yes, to 500 GT", "Yes"],
    ["RYA Yachtmaster Offshore", "Unrestricted", "Yes"]
  ],

  sources: [
    ["Croatian ministry table of recognised certificates (edition filed May 2026)", "https://mmpi.gov.hr/UserDocsImages/dokumenti/MORE/More%205_26/TABLICE%20MoU%20HR-EN%2021-5_26/TBL-%20MoU%20ENG%2021-5_26.pdf"],
    ["Planned Croatian licence reform, Croatia Week, June 2026", "https://www.croatiaweek.com/croatia-boating-licence-reform-mandatory-practical-training-skipper-rules/"],
    ["Croatia clearance and Schengen rules, Noonsite", "https://v2.noonsite.com/place/croatia/view/clearance"],
    ["Maritime safety broadcasts, Plovput", "https://www.plovput.hr/en/radio-service/maritime-safety-information-msi"],
    ["195 maritime search and rescue, gov.hr", "https://gov.hr/en/195-maritime-search-and-rescue-service/1188"],
    ["RYA Yachtmaster Coastal exam requirements", "https://www.rya.org.uk/training/certificates-of-competence/yachtmaster-coastal"],
    ["RYA Yachtmaster Offshore exam requirements", "https://www.rya.org.uk/training/certificates-of-competence/yachtmaster-offshore"],
    ["ASA 114 Cruising Catamaran standard", "https://americansailing.com/certifications/asa-114-cruising-catamaran/"],
    ["US Sailing International Proficiency Certificate", "https://www.ussailing.org/education/adult/certification-courses-endorsements/ipc"],
    ["Adriatic passages, CruisersWiki", "https://www.cruiserswiki.org/wiki/Adriatic_Sea"],
    ["Catamaran handling series, Yachting World", "https://www.yachtingworld.com/catamaran-sailing/10-essential-multihull-sailing-skills-you-need-to-know-160085"],
    ["WOBBLE engine checks, Motor Boat & Yachting", "https://www.mby.com/training/how-to-stay-safe-and-legal-on-the-water-and-why-logbooks-still-matter-139393"],
    ["Lagoon 450 F specifications, Lagoon", "https://catamarans-lagoon.com/boats/lagoon-450f"],
    ["Navigation light arcs, COLREG Rule 21 (33 CFR 83.21)", "https://www.law.cornell.edu/cfr/text/33/83.21"]
  ],

  modules: [
    {
      id: "m1", n: 1, t: "Know your catamaran", sub: "The words and the parts",
      lessons: [
        { id: "m1l1", t: "Words that keep you safe", mins: 4, body: [
          "On a boat nobody says left or right, because those change when you turn around. The boat's sides never change.",
          ["<b>Bow</b> is the front, <b>stern</b> is the back.",
           "<b>Port</b> is the boat's left side when you face the bow. Its colour is red.",
           "<b>Starboard</b> is the boat's right side. Its colour is green.",
           "<b>Windward</b> is the side the wind hits first. <b>Leeward</b> is the sheltered side.",
           "<b>Beam</b> is the width. <b>Draft</b> is how deep the boat sits. A popular 45 ft cruising cat, the Lagoon 450, is 7.9 m wide and draws only 1.3 m."],
          "A catamaran has two <b>hulls</b> joined by the <b>bridgedeck</b>, which carries the saloon and cockpit. You steer from the <b>helm</b>.",
          "Memory hook: <em>port</em> and <em>left</em> both have four letters, and port wine is red."
        ], drill: "Stand in any room, call one wall the bow, and have someone fire port, starboard, windward and leeward at you until you point without thinking." },
        { id: "m1l2", t: "Rig and sails", mins: 5, body: [
          "The <b>mast</b> stands up, the <b>boom</b> sticks out behind it. The <b>mainsail</b> runs up the mast and along the boom. The <b>genoa</b> or <b>jib</b> is the sail in front.",
          ["A <b>halyard</b> pulls a sail up.", "A <b>sheet</b> pulls a sail in or lets it out. Sheets are ropes, not sails.", "<b>Reefing lines</b> shrink the mainsail when the wind builds.", "The <b>traveller</b> is a track that slides the mainsheet from side to side. On a cat it is wide and is your main power control.", "<b>Winches</b> give you leverage. <b>Clutches</b> hold a line once it is tight."],
          "A cruising cat's mainsail is large and heavy, with a wide top. Its shrouds are swept back, so the boom cannot swing out as far as on a monohull. That matters downwind.",
          "Rope under load can break bones. Never wrap a line around your hand, and keep fingers clear of winches."
        ], drill: "On your first boat, trace every line from its clutch to where it ends. Do not sail until you can name what each one does." },
        { id: "m1l3", t: "Under the floor", mins: 5, body: [
          "A cruising cat is a small apartment with two engine rooms. Most problems on a two-month cruise are systems problems, not sailing problems.",
          ["Two diesel engines, one in each stern, each with its own propeller and fuel filter.", "Two rudders, linked to one wheel.", "Fresh water tanks, a holding tank for each toilet, and fuel tanks.", "House batteries, charged by engines, solar and shore power.", "A <b>windlass</b> that raises the anchor, bilge pumps, and <b>seacocks</b>: valves where pipes pass through the hull."],
          "Before every engine start run <b>WOBBLE</b>: Water (coolant and the seawater strainer), Oil, Belts, Bilges, Look for leaks or damage, Electrics. Once running, check that cooling water is spitting from the exhaust."
        ], drill: "Find every seacock and both fuel shut-offs on any boat you board. Time yourself. Under two minutes is the goal." },
        { id: "m1l4", t: "Why two hulls change everything", mins: 5, body: [
          "A monohull leans over and tells you when it has too much sail. A catamaran stays flat and says nothing. That silence is the single biggest thing to respect.",
          ["<b>Stability</b> comes from width, not a heavy keel. Flat, comfortable, and fast to accelerate.", "<b>No self-righting.</b> A monohull that is knocked down comes back up. A capsized cat stays upside down. It is very rare on cruising cats, and the prevention is simple: reduce sail early.", "<b>Windage.</b> High sides catch wind. At slow speed in a marina the wind moves you more than the rudders do.", "<b>Shallow draft.</b> You can anchor closer in than monohulls.", "<b>Weight matters.</b> Overloading slows a cat and makes waves slap the bridgedeck."],
          "The payoff is two engines set far apart. You can spin the boat in its own length, which makes docking easier than on a monohull once you learn it."
        ], drill: "Try the twin-engine simulator under Practice before your first course. Ten clean berths with wind set to zero, then add wind." }
      ],
      quiz: [
        { q: "You face the bow. Which side is on your right, and what colour is its light?", a: ["Port, red", "Starboard, green", "Starboard, red", "Port, green"], c: 1, why: "Starboard is the boat's right side and shows green. Port is left and red." },
        { q: "What does a sheet do?", a: ["Raises a sail", "Covers the sail in harbour", "Pulls a sail in or lets it out", "Holds the mast up"], c: 2, why: "Sheets trim sails. Halyards raise them." },
        { q: "A catamaran is carrying too much sail. How does it warn you?", a: ["It heels sharply", "It barely warns you at all", "The wheel locks", "An alarm sounds"], c: 1, why: "A cat stays flat. You reef from wind speed numbers, not from feel." },
        { q: "What is a seacock?", a: ["A valve where a pipe passes through the hull", "A type of anchor", "The engine cooling pump", "A knot"], c: 0, why: "If a hose fails, closing its seacock stops the water coming in." },
        { q: "In a marina at slow speed, what moves a cruising cat most?", a: ["The rudders", "The keel", "Wind on its high sides", "The tide"], c: 2, why: "Windage dominates at low speed, so you steer with the two engines." }
      ]
    },
    {
      id: "m2", n: 2, t: "How sailing works", sub: "Wind, trim and reefing",
      lessons: [
        { id: "m2l1", t: "Wind is everything", mins: 5, body: [
          "Before you touch a rope, ask where the wind is from. Look at flags, ripples on the water, and the arrow at the masthead.",
          "<b>True wind</b> is what you feel standing still. <b>Apparent wind</b> is what you feel moving: true wind combined with your own speed. Sailing towards the wind, apparent wind is stronger. Sailing away from it, it feels deceptively gentle.",
          "Wind strength uses the Beaufort scale:",
          ["Force 3, 7 to 10 knots: easy, learning weather.", "Force 4, 11 to 16 knots: ideal sailing.", "Force 5, 17 to 21 knots: lively. A cat should be thinking about its first reef.", "Force 6, 22 to 27 knots: reefed, experienced crew.", "Force 7 and above, 28 knots or more: stay in harbour for your first seasons."]
        ], drill: "For one week, guess the wind direction and Beaufort force every time you step outside, then check an app. You are training the habit, not the accuracy." },
        { id: "m2l2", t: "Points of sail", mins: 5, body: [
          "A sailboat cannot sail straight into the wind. There is a <b>no-go zone</b> of roughly 45 degrees either side of it, and a cruising cat's is a little wider, about 50.",
          ["<b>Close hauled:</b> as near the wind as you can go, sails pulled in tight.", "<b>Close reach:</b> a little off the wind, sails eased slightly.", "<b>Beam reach:</b> wind from the side. Fast and comfortable.", "<b>Broad reach:</b> wind over the back corner, sails well out.", "<b>Run:</b> wind from directly behind. Slow and unstable on a cat."],
          "To get upwind you zigzag through the no-go zone. That zigzag is called tacking."
        ], drill: "Open Points of sail under Practice. Cover the label, set the dial at random, and name the point of sail and where the sails should be." },
        { id: "m2l3", t: "Tacking and gybing", mins: 5, body: [
          "<b>Tacking</b> turns the bow through the wind. The helm asks \"Ready about?\", the crew answers \"Ready\", the helm says \"Tacking\" and turns.",
          "A cat is wide and light, so it loses speed in a tack. Build speed first, turn steadily, and keep the jib held on the old side for a moment so the wind pushes the bow round. If you stall facing the wind you are <b>in irons</b>; use an engine to finish the turn.",
          "<b>Gybing</b> turns the stern through the wind. The boom swings across with force. Before every gybe, pull the mainsheet in and centre the traveller so the boom has only a short distance to travel. Say \"Ready to gybe?\", then \"Gybing\".",
          "An accidental gybe is how booms injure people. Downwind, steer a broad reach rather than a dead run."
        ], drill: "On your first course, ask to do ten tacks and ten controlled gybes in a row as helm. Repetition beats explanation." },
        { id: "m2l4", t: "Sail trim in one rule", mins: 4, body: [
          "The beginner's rule: <b>when in doubt, let it out.</b> Ease the sheet until the front edge of the sail starts to flutter, then pull in just enough to stop it.",
          "Small ribbons on the sail called <b>telltales</b> show airflow. Both streaming back means the trim is right. Inner one lifting: pull in or turn away from the wind. Outer one lifting: ease out or turn towards it.",
          "On a cat, think traveller first. In a gust, drop the traveller to leeward to spill power, instead of fighting the mainsheet.",
          "An over-tightened sail looks neat and goes slowly. Speed on the log is your judge."
        ], drill: "Sail a beam reach, ease the jib until it flutters, trim until it stops, and read the boat speed. Then over-tighten and watch the speed drop." },
        { id: "m2l5", t: "Reefing by numbers", mins: 5, body: [
          "<b>Reefing</b> makes the sails smaller. On a monohull you reef when the boat leans too far. A cat does not lean, so you reef from the wind instrument and the builder's reefing table.",
          "Every boat's table is different. As an illustration only, many production cats call for a first reef around 18 to 20 knots of apparent wind sailing upwind, a second around 25, and a third above 30.",
          ["If you are wondering whether to reef, reef.", "Reef before dark, always.", "Reef before the gust front arrives, not during it.", "Shaking a reef out takes two minutes. Putting one in too late can take the rig."],
          "Loud loads, spray over the bows and a hard wheel are the signs you waited too long."
        ], drill: "On your own boat, photograph the reefing table, tape it at the helm, and practise putting in and shaking out a reef at the dock until it takes under four minutes.", verify: "Reefing wind speeds here are illustrative. Use your own boat's manual." }
      ],
      quiz: [
        { q: "You are sailing towards the wind at 7 knots in 12 knots of true wind. The apparent wind is…", a: ["Less than 12 knots", "Exactly 12 knots", "More than 12 knots", "Zero"], c: 2, why: "Your own speed adds to the wind when you sail towards it. That is why upwind feels windier." },
        { q: "Your cat stalls facing the wind halfway through a tack. What is this called, and the simplest fix?", a: ["A gybe; ease the main", "In irons; use an engine to finish the turn", "Broaching; drop the anchor", "Heaving to; do nothing"], c: 1, why: "Cats stall in tacks more easily than monohulls. A touch of engine pushes the bow through." },
        { q: "Before a gybe you should…", a: ["Let the mainsheet right out", "Pull the mainsheet in and centre the traveller", "Lower the jib", "Speed up as much as possible"], c: 1, why: "A short swing means a gentle gybe. A long swing is violent." },
        { q: "The front edge of the jib is fluttering. What do you do?", a: ["Pull the sheet in a little", "Ease the sheet more", "Reef", "Nothing"], c: 0, why: "Ease until it flutters, then trim in until it just stops." },
        { q: "On a catamaran, when do you reef?", a: ["When the boat leans past 20 degrees", "When the builder's table says so for the wind speed, and before dark", "Only above Force 8", "When the crew complain"], c: 1, why: "No heel means no natural warning. You go by the numbers." }
      ]
    },
    {
      id: "m3", n: 3, t: "Handling under power", sub: "Two engines, berthing, anchoring",
      lessons: [
        { id: "m3l1", t: "Steering with two engines", mins: 5, body: [
          "At slow speed a cat's rudders do very little. Centre the wheel, leave it, and steer with the two throttles like a tank or a shopping trolley.",
          ["Both ahead: straight forward.", "Both astern: straight back.", "Port ahead, starboard astern: the boat spins clockwise on the spot, bow to starboard.", "Starboard ahead, port astern: spins anticlockwise.", "One engine ahead, other in neutral: a wide turn away from the working engine."],
          "Use short bursts and wait to see the effect. Neutral is a gear you should be in most of the time."
        ], drill: "In open water, spin the boat 360 degrees each way on the spot, then back up in a straight line for five boat lengths. Do this on every new boat before you go near a berth." },
        { id: "m3l2", t: "Wind, momentum and going slowly", mins: 4, body: [
          "A cat is light with tall sides. Two things follow.",
          ["It stops quickly when you take the power off, so you can approach slowly.", "It blows sideways quickly, and the bows blow downwind first."],
          "Before any manoeuvre ask one question: <b>where will the wind push me if I do nothing?</b> Then plan so the wind helps, or so you have room when it does not.",
          "The rule every instructor repeats: never approach a dock faster than you are willing to hit it. If an approach looks wrong, back out and start again. Nobody remembers a second attempt. Everybody remembers a crunch."
        ], drill: "Stop the boat beside a buoy in open water and hold it within one boat length for two minutes using only the engines, first bow to wind, then beam to wind." },
        { id: "m3l3", t: "Stern-to with a lazy line", mins: 6, body: [
          "This is the standard Croatian marina berth, and the manoeuvre you will do most. You reverse to the quay. The stern is tied to shore, and the bow is held off by a <b>lazy line</b>: a rope lying on the seabed, tied to a concrete block out in front.",
          ["Before entering: fenders both sides, two stern lines ready, a crew member with a boat hook.", "Turn outside the berth so your stern points at the gap. Reverse in slowly, steering with the engines.", "Pass the <b>windward</b> stern line ashore first. Then the other.", "The marina hand passes you a thin line from the quay. It leads to the lazy line. Walk it forward to the bow and cleat it tight.", "Put the engine on that side in <b>neutral</b> while the line is near the stern. A lazy line round a propeller ends your week.", "Finally, power gently ahead against the stern lines to check the bow line holds."]
        ], drill: "Count your stern-to berths in the logbook notes. The plan asks for 20 before you call it learned." },
        { id: "m3l4", t: "Buoys and anchoring", mins: 6, body: [
          "<b>Buoys:</b> approach slowly into the wind. Bring the buoy between the bows, thread a line from each bow through its ring to make a V-shaped <b>bridle</b>, and cleat both. Many Dalmatian bays charge a nightly fee for buoys.",
          "<b>Anchoring:</b>",
          ["Choose sand. It shows pale turquoise. Dark patches are seagrass, which holds badly and is protected.", "Check the depth, then let out chain of at least five times the depth. More if wind is forecast.", "Attach the bridle to the chain so the load goes to both bows.", "Reverse gently, then firmly, to dig the anchor in. Watch two fixed points ashore to confirm you are not dragging.", "Snorkel over the anchor. Set an anchor alarm on your phone."],
          "In narrow coves it is normal to anchor and then run two long lines from the sterns to rocks or bollards ashore. Ask yourself where a night bura from the north-east would put you."
        ], drill: "Anchor for lunch on every sailing day, even when you do not need to. Ten overnight anchorings is the Phase 3 target." },
        { id: "m3l5", t: "Leaving and coming home", mins: 3, body: [
          "<b>Before leaving:</b>",
          ["Forecast checked this morning, and a plan B harbour chosen.", "WOBBLE engine checks, both engines warm.", "Hatches shut, loose things stowed, shore power cable off.", "Crew briefed: who releases which line, in what order.", "Lazy line dropped first and <b>given time to sink</b> before any propeller turns."],
          "<b>Coming back:</b> call the marina on VHF, usually channel 17, sails down and stowed outside the harbour, fenders and lines ready before you enter, and arrive with plenty of daylight."
        ], drill: "Write your own departure checklist on one card. Read it aloud every single time for your first season." }
      ],
      quiz: [
        { q: "Port engine ahead, starboard engine astern. What does the cat do?", a: ["Moves straight ahead", "Spins clockwise, bow to starboard", "Spins anticlockwise, bow to port", "Moves sideways to port"], c: 1, why: "The port hull is pushed forward and the starboard hull back, so the bow swings to starboard." },
        { q: "Reversing into a stern-to berth with a crosswind, which stern line goes ashore first?", a: ["The leeward one", "The windward one", "Either", "Neither, bow line first"], c: 1, why: "The windward line stops the boat blowing down onto your neighbour." },
        { q: "The marina hand gives you the lazy line near your port stern. What do you do with the port engine?", a: ["Give it a burst ahead", "Put it in neutral", "Put it astern", "Switch it off and on"], c: 1, why: "A turning propeller will grab the line. Neutral until it is clear and forward." },
        { q: "You anchor in 6 metres. What is the minimum chain to let out in settled weather?", a: ["6 m", "12 m", "30 m", "100 m"], c: 2, why: "At least five times the depth. More when wind is forecast." },
        { q: "The seabed shows dark patches and pale turquoise patches. Where do you drop the anchor?", a: ["Dark patch", "Pale turquoise patch", "It makes no difference", "On the boundary"], c: 1, why: "Pale is sand, which holds well. Dark is seagrass: poor holding, and protected." }
      ]
    },
    {
      id: "m4", n: 4, t: "Rules of the road", sub: "Who gives way, lights and sounds",
      lessons: [
        { id: "m4l1", t: "The three duties", mins: 4, body: [
          "The collision regulations, called COLREGs, apply to every vessel on the sea. Three duties come before any right of way.",
          ["<b>Keep a lookout</b> at all times, by sight, hearing and every instrument you have.", "<b>Travel at a safe speed</b> for the visibility, traffic and your stopping distance.", "<b>Decide early whether there is a risk of collision.</b>"],
          "The test for collision risk: watch the other vessel against a fixed part of your own boat, such as a stanchion. If it stays lined up while getting closer, you are on a collision course. Sailors call it constant bearing, decreasing range.",
          "No rule gives you the right to hit someone. If the other vessel does not do its part, you must act."
        ], drill: "On any boat, pick three other vessels and call out for each: is the bearing changing or steady?" },
        { id: "m4l2", t: "Sail meets sail", mins: 4, body: [
          "A boat is on <b>port tack</b> when the wind comes over its port side, and on starboard tack when it comes over the starboard side.",
          ["<b>Opposite tacks:</b> the boat on port tack gives way.", "<b>Same tack:</b> the boat to windward gives way.", "<b>Overtaking:</b> the overtaking boat keeps clear, whatever the tacks. This applies to every type of vessel."],
          "If you are on port tack and cannot tell what tack the other boat is on, assume you give way.",
          "When you give way, do it early and make it obvious: a big turn the other skipper cannot miss. When you stand on, hold your course and speed so you are predictable."
        ], drill: "Work through Who gives way under Practice until you score ten out of ten twice running." },
        { id: "m4l3", t: "Under engine", mins: 4, body: [
          "The moment your engine is driving the boat you are a <b>power-driven vessel</b>, even with sails up. Sailing privileges are gone.",
          ["<b>Head on:</b> both turn to starboard and pass port side to port side.", "<b>Crossing:</b> if the other vessel is on your starboard side, you give way. At night you would be looking at her red light. Red means stop.", "<b>Overtaking:</b> the overtaking vessel keeps clear."],
          "A power-driven vessel gives way to a sailing vessel. But read the next lesson before relying on that."
        ], drill: "When motoring, say out loud for every crossing vessel: \"She is on my starboard side, I give way\" or \"She is on my port side, I stand on and watch her.\"" },
        { id: "m4l4", t: "The pecking order", mins: 5, body: [
          "Vessels that manoeuvre less easily get priority. From most to least privileged:",
          ["Not under command, for example broken down.", "Restricted in ability to manoeuvre, such as a dredger or a boat tending divers.", "Constrained by draught.", "Fishing with nets or trawls.", "Sailing.", "Power-driven."],
          "Two more rules matter daily in Dalmatia. In a <b>narrow channel</b>, small craft and sailing vessels must not impede a ship that can only navigate inside it. And in practice a ferry leaving Split cannot stop or swerve for you.",
          "The working rule for a small boat among big ones: stay out of their way early, cross behind them, and never assume they have seen you."
        ], drill: "Watch ferries on an AIS app for ten minutes. Note their speed, then work out how far one travels in the six minutes it might take you to cross its bow." },
        { id: "m4l5", t: "Lights, shapes and sounds", mins: 6, body: [
          "At night you identify vessels by their lights.",
          ["<b>Sidelights:</b> red to port, green to starboard.", "<b>Stern light:</b> white, facing aft.", "<b>Masthead light:</b> white, facing forward. Only shown under engine.", "<b>Sailing:</b> sidelights and stern light, no masthead light.", "<b>At anchor:</b> one all-round white light. By day, a black ball."],
          "By day a boat motoring with sails up should show a black cone, point down.",
          "<b>Sound signals:</b>",
          ["One short blast: I am turning to starboard.", "Two short: I am turning to port.", "Three short: my engines are going astern.", "Five or more short: I do not understand your intentions. Ferries use this on yachts.", "In fog: power vessels sound one long blast every two minutes; sailing vessels one long and two short."]
        ], drill: "Run the Lights drill under Practice. On your first night sail, name every light you see before checking it on AIS." }
      ],
      quiz: [
        { q: "A vessel stays lined up with your shroud while getting closer. This means…", a: ["She will pass ahead", "She will pass astern", "Risk of collision", "She is at anchor"], c: 2, why: "A steady bearing with closing range is the definition of collision risk." },
        { q: "You are sailing on port tack. Another yacht approaches on starboard tack. Who gives way?", a: ["You do", "She does", "The larger boat", "The faster boat"], c: 0, why: "Port tack gives way to starboard tack." },
        { q: "You are motoring with the mainsail up. A yacht under sail alone is converging. Who gives way?", a: ["She does, you have a sail up", "You do, you are a power-driven vessel", "Whoever is on port tack", "Nobody"], c: 1, why: "An engine driving the boat makes you power-driven, whatever is hoisted." },
        { q: "Both under engine. A motorboat is crossing from your starboard side. You should…", a: ["Hold course and speed", "Give way: slow down or turn to pass behind her", "Speed up to cross ahead", "Sound five blasts"], c: 1, why: "The vessel that has the other on her own starboard side gives way." },
        { q: "A ferry sounds five short blasts at you. What is it saying?", a: ["Thank you", "I am turning to port", "I do not understand your intentions, get clear", "I am at anchor"], c: 2, why: "Five or more short blasts is the doubt and danger signal." },
        { q: "At night you see a single white light low on the water that is not moving. Most likely…", a: ["A vessel at anchor", "A sailing vessel head on", "A fishing boat trawling", "A ferry"], c: 0, why: "One all-round white light is an anchor light. It could also be a stern light, so keep watching." }
      ]
    },
    {
      id: "m5", n: 5, t: "Navigation", sub: "Charts, buoys and passage plans",
      lessons: [
        { id: "m5l1", t: "Reading a chart", mins: 5, body: [
          "A chart is a map of the sea bed. Numbers scattered over the water are depths in metres at low water. Land is tinted buff, shallow water blue.",
          "Position is given as <b>latitude</b> (north or south) and <b>longitude</b> (east or west), in degrees and minutes. Split is near 43°30' N, 16°26' E.",
          "The one fact to memorise: <b>one minute of latitude equals one nautical mile.</b> You measure distance on the scale at the side of the chart, never the top or bottom.",
          "A nautical mile is 1,852 m. A <b>knot</b> is one nautical mile per hour.",
          "Learn the symbols for rocks, wrecks and lights first. A small cross, sometimes ringed with dots, marks a rock at or just under the surface: the kind that sinks boats."
        ], drill: "On a chart or the Navionics app, measure three distances between Dalmatian islands using the latitude scale. Split to Vis town is about 30 nm." },
        { id: "m5l2", t: "Compass and bearings", mins: 4, body: [
          "Directions are given in degrees from north: 090 is east, 180 south, 270 west.",
          "A magnetic compass does not point to true north. The gap is called <b>variation</b>. In the Adriatic it is small, around 4 to 5 degrees east at present, and is printed on the chart's compass rose.",
          "The boat's own metal and electrics pull the compass too. That is <b>deviation</b>, and it differs by heading.",
          "A <b>bearing</b> is the direction from you to something. Two bearings on two charted landmarks cross at your position. That is a <b>fix</b>, and it works when the electronics do not."
        ], drill: "With a hand-bearing compass or phone compass, take bearings on two landmarks and plot where they cross. Compare with GPS." },
        { id: "m5l3", t: "Speed, time and distance", mins: 3, body: [
          "Distance equals speed multiplied by time. Everything in passage planning comes from it.",
          ["18 nm at 6 knots takes 3 hours.", "At 6 knots you cover 1 nm every 10 minutes.", "An 85 nm crossing at 6.5 knots takes about 13 hours."],
          "Plan with a cautious speed. A cruising cat might sail at 7 or 8 knots on a good reach and 5 against wind and waves. Use 5.5 to 6 for planning, and work out your fuel range for motoring the whole way."
        ], drill: "Before each day sail, write down your estimated arrival time. Afterwards compare. Your estimates will sharpen within a few weeks." },
        { id: "m5l4", t: "Buoys: Europe is the other way round", mins: 5, body: [
          "This one catches Americans. The United States uses \"red right returning\". Europe uses the opposite system, IALA Region A.",
          "<b>In Croatia and Italy, entering a harbour from the sea: red marks stay on your port side, green marks on your starboard side.</b> The buoy colours match your own boat's light colours on the way in.",
          "<b>Cardinal marks</b> are yellow and black and tell you which side has safe water. A north cardinal means pass to the north of it. Their top marks are two black cones:",
          ["North: both point up.", "South: both point down.", "East: points apart, like an egg.", "West: points together, like a wine glass."],
          "An <b>isolated danger</b> mark is black with a red band and two black balls on top. It sits on the hazard itself."
        ], drill: "Draw the four cardinal top marks from memory every morning for a week." },
        { id: "m5l5", t: "Planning a passage", mins: 5, body: [
          "Professionals use four steps, <b>APEM</b>:",
          ["<b>Appraise:</b> charts, pilot book, forecast, crew strength, daylight, fuel.", "<b>Plan:</b> route with waypoints, hazards marked, bolt-holes if the weather turns.", "<b>Execute:</b> brief the crew and go, at a time you chose.", "<b>Monitor:</b> check position against the plan regularly and note it in the log."],
          "A chartplotter is excellent and has two traps. Zoomed out, small rocks vanish from the screen, so always zoom in along the entire route. And it can fail, so keep a paper chart or a second device with charts downloaded.",
          "Arrive in daylight at any harbour you do not know."
        ], drill: "Plan Split to Vis on paper: distance, time at 6 knots, three hazards, two bolt-holes, the forecast you would want. Ask the Coach to critique it." },
        { id: "m5l6", t: "Tides and currents", mins: 3, body: [
          "The Adriatic barely has tides. In Dalmatia the range is a few tens of centimetres, and currents are usually weak, around half a knot. Sea level changes more with weather: a long jugo raises it, high pressure lowers it.",
          "That makes Croatia forgiving to learn in. It also leaves a gap. In much of the world the tide moves several metres and the current runs faster than your boat.",
          "The RYA expects at least half of a Yachtmaster candidate's sea time to be in tidal waters. Phase 4 includes a tidal week for that reason."
        ], drill: "During your tidal week, work out the height of tide for an anchorage by hand and check it against the depth sounder." }
      ],
      quiz: [
        { q: "One minute of latitude equals…", a: ["One kilometre", "One nautical mile", "One statute mile", "Sixty nautical miles"], c: 1, why: "That is why you measure distance on the side scale of the chart." },
        { q: "Entering a Croatian harbour from seaward, a red buoy should be on your…", a: ["Starboard side", "Port side", "Either side", "Stern"], c: 1, why: "Europe is IALA Region A: red to port coming in. The opposite of the US rule." },
        { q: "A yellow and black buoy has two cones on top, both pointing up. Where is the safe water?", a: ["South of it", "East of it", "North of it", "West of it"], c: 2, why: "Both cones up is a north cardinal mark. Pass north of it." },
        { q: "How long does 24 nm take at 6 knots?", a: ["2 hours", "3 hours", "4 hours", "6 hours"], c: 2, why: "24 divided by 6 is 4 hours." },
        { q: "What is the chartplotter trap when planning a route?", a: ["It shows too many rocks", "Small hazards disappear when you zoom out", "It only works in daylight", "It uses kilometres"], c: 1, why: "Always zoom in along the whole route before trusting it." },
        { q: "Why does the plan include a week in tidal waters?", a: ["Croatia requires it", "The Adriatic is nearly tideless, and Yachtmaster expects tidal experience", "Catamarans need tides to float", "It is cheaper"], c: 1, why: "Tides and strong currents are a skill you cannot learn in Dalmatia." }
      ]
    },
    {
      id: "m6", n: 6, t: "Adriatic weather", sub: "Maestral, bura, jugo, nevera",
      lessons: [
        { id: "m6l1", t: "Reading a forecast", mins: 4, body: [
          "Check the forecast every morning and every evening afloat. Use more than one source and look for where they disagree.",
          ["<b>DHMZ</b>, the Croatian weather service, publishes a marine forecast for the Adriatic in English, with warnings.", "<b>VHF radio</b> broadcasts the same forecast several times a day.", "<b>Apps</b> such as Windy or PredictWind show wind maps hour by hour. The ALADIN model is the local one."],
          "Read in this order: warnings first, then the general situation, then wind for your area, then the trend over the next days.",
          "Watch the barometer. A fast fall means wind is coming, usually jugo. Forecast gusts matter more than average wind."
        ], drill: "Starting now, read the DHMZ Adriatic marine forecast once a week and compare it with what Windy shows for Split. You will know the patterns before you arrive." },
        { id: "m6l2", t: "Maestral, the friendly one", mins: 3, body: [
          "The maestral is the summer sea breeze, from the north-west. It starts late morning, builds to Force 4 or 5 in the afternoon, and dies at sunset.",
          "It is a sign of stable, fine weather. White puffy clouds over the islands and mountains go with it.",
          "Plan around it. Mornings are calm: good for motoring north-west or practising manoeuvres. Afternoons give a fast sail south-east. It is strongest in the channels between the islands and the mainland.",
          "By late afternoon it raises a chop, so anchorages open to the north-west get uncomfortable. Choose your lunch stop with the 3 pm wind in mind, not the 10 am calm."
        ], drill: "For any planned day, write which hours you expect to motor and which to sail, based on the maestral cycle." },
        { id: "m6l3", t: "Bura, the dangerous one", mins: 5, body: [
          "The bura is a cold, dry wind from the north-east that falls off the coastal mountains onto the sea. It arrives suddenly and blows in violent gusts.",
          ["<b>Signs:</b> a cap of cloud sitting on the mountain ridges, very clear air, a sudden chill.", "<b>Where:</b> worst in the north under the Velebit range, and anywhere a valley funnels it to the coast.", "<b>Sea:</b> short, steep waves with spray. Gusts hit from above and can flatten the water white.", "<b>When:</b> mostly autumn to spring, when it can last days. Summer bura is shorter but can still exceed gale force."],
          "What to do: when a bura warning is forecast, be tied up or anchored somewhere sheltered from the north-east before it arrives, with extra lines out. Do not anchor where a north-east wind would push you onto the shore. Do not go out to test it."
        ], drill: "On a map of Dalmatia, mark five harbours sheltered from the north-east. Those are your bura bolt-holes." },
        { id: "m6l4", t: "Jugo, the slow one", mins: 4, body: [
          "The jugo is a warm, humid wind from the south-east, also called sirocco. It comes with a low pressure system, cloud and rain.",
          "Unlike bura it builds slowly over a day or two, so you get warning: falling barometer, hazy sky, a long swell arriving from the south before the wind.",
          "Because it blows up the full length of the Adriatic it builds large waves. Harbours and anchorages open to the south or south-east become dangerous.",
          "When the front passes, the wind can swing to the north-west or to bura within minutes. Boats that sheltered from jugo can find themselves on the wrong side of the bay. Plan your shelter for both."
        ], drill: "For each bolt-hole you marked for bura, check whether it is also safe in jugo. The ones that are both are worth knowing by heart." },
        { id: "m6l5", t: "Nevera, the summer squall", mins: 4, body: [
          "A nevera is a summer thunderstorm squall, usually arriving from the west on a hot, humid afternoon or evening. It lasts under an hour and can bring 40 knots or more, rain, lightning and a sudden wind shift.",
          ["<b>Signs:</b> towering dark clouds with an anvil top to the west, distant thunder, an eerie calm, static on the radio.", "<b>Under way:</b> sails down and stowed early, engines on, lifejackets on, hatches shut, head for open water away from shore.", "<b>At anchor:</b> let out more chain, start the engines and be ready to motor gently into it. Watch the boats around you: some will drag."],
          "Most summer damage in Croatian anchorages happens in neveras. Forecasts mention them as a risk of sudden storms."
        ], drill: "Ask the Coach for a nevera scenario and talk through what you would do in the first five minutes." },
        { id: "m6l6", t: "Weather by radio", mins: 3, body: [
          "Coast radio stations broadcast the Adriatic forecast and warnings in Croatian and English on VHF.",
          ["<b>Split Radio</b> covers central Dalmatia on working channels including 07, 21, 23, 28, 81 and 84, with scheduled bulletins three times a day.", "Harbourmaster offices broadcast a continuous forecast loop: <b>channel 67 for Split</b>, 73 for Šibenik and Dubrovnik, 69 for Rijeka.", "<b>Channel 16</b> is for calling and distress. A warning is announced there before it is read on a working channel."],
          "Listening to the forecast in English every day is also the fastest way to learn the vocabulary examiners expect."
        ], drill: "On your first Croatian charter, tune to channel 67 off Split each morning and write the forecast down by hand.", verify: "Channels and broadcast times change. Confirm against the current Plovput listing each season." }
      ],
      quiz: [
        { q: "A cap of cloud sits on the mountain ridge, the air turns very clear and cold. Which wind is coming?", a: ["Maestral", "Jugo", "Bura", "Nevera"], c: 2, why: "Those are the classic bura signs. It arrives suddenly from the north-east." },
        { q: "The maestral is strongest…", a: ["Before dawn", "In the afternoon", "At midnight", "In winter"], c: 1, why: "It is a sea breeze: it builds from late morning, peaks in the afternoon and dies at sunset." },
        { q: "The barometer has fallen for a day, the sky is hazy, and a swell is rolling in from the south. Expect…", a: ["Bura", "Jugo", "Maestral", "Calm"], c: 1, why: "Jugo builds slowly with falling pressure and sends swell ahead of it." },
        { q: "You sheltered from jugo on the north side of an island. The front passes. What is the risk?", a: ["None", "The wind swings to the north and you are now exposed", "The tide drops", "Fog"], c: 1, why: "After a jugo the wind often swings to north-west or bura within minutes." },
        { q: "At anchor on a hot afternoon, a dark anvil cloud builds to the west. First action?", a: ["Go for a swim", "Let out more chain and start the engines", "Hoist the mainsail", "Turn off the VHF"], c: 1, why: "A nevera can hit 40 knots in minutes. More scope and engines ready." },
        { q: "Which wind should a beginner never go out to test?", a: ["Maestral", "A light morning breeze", "Bura", "None of them"], c: 2, why: "Bura gusts are violent and unpredictable even for experienced crews." }
      ]
    },
    {
      id: "m7", n: 7, t: "Safety and emergencies", sub: "Overboard, Mayday, fire, heavy weather",
      lessons: [
        { id: "m7l1", t: "The safety brief", mins: 4, body: [
          "The skipper is legally and morally responsible for everyone aboard. Before leaving, every guest gets a brief.",
          ["Where the lifejackets are and how they fit. Children and non-swimmers wear them on deck.", "Where the fire extinguishers, fire blanket and first aid kit are.", "How to start the engines and use the VHF distress button.", "Where the liferaft and flares are.", "One hand for yourself, one for the boat. Nobody goes forward at night or in rough water without telling the helm."],
          "At night and in rough weather, crew on deck clip on with a tether. The rule that works: if you are asking yourself whether to clip on, clip on.",
          "A cat feels like a patio. People relax, drink, and walk off the back. Most overboard cases happen in calm conditions."
        ], drill: "Write a two-minute safety brief and deliver it aloud to a friend. Then deliver it on every trip." },
        { id: "m7l2", t: "Crew overboard", mins: 5, body: [
          "The sequence is the same on every boat:",
          ["<b>Shout</b> \"Man overboard!\" so everyone knows.", "<b>Point.</b> One person does nothing but point at the casualty.", "<b>Throw</b> a lifebuoy or cushions to mark the spot and give them flotation.", "<b>Press</b> the MOB button on the chartplotter."],
          "Then on a cat: start both engines, get the sails under control or down, and come back. Approach slowly from downwind so the boat stops beside the person.",
          "Put the engines in <b>neutral</b> before the person is anywhere near the sterns. Propellers are the main danger in a recovery.",
          "In flat water the stern steps are the easy way back aboard. In waves the sterns pitch hard, so bring the person alongside amidships and use a ladder, a sling or a halyard."
        ], drill: "Throw a fender overboard without warning at least once on every trip and recover it as helm. Time it. Then let your crew do it, because the person overboard might be you." },
        { id: "m7l3", t: "VHF and the Mayday call", mins: 5, body: [
          "VHF radio reaches every vessel and rescue service nearby at once. A phone reaches one person. In Croatia you need a radio certificate to use it.",
          "<b>Channel 16</b> is the calling and distress channel. Modern radios have a red <b>DSC distress button</b> under a cover: lift the cover, hold the button about five seconds, and it sends your identity and position digitally. Then speak on 16.",
          "<b>Mayday</b> is for grave and imminent danger to the vessel or a person. The script:",
          ["Mayday, Mayday, Mayday.", "This is [boat name], three times, and your call sign or MMSI.", "Mayday [boat name].", "My position is…", "The nature of the distress.", "The help you need.", "Number of people aboard.", "Any other information. Over."],
          "<b>Pan-Pan</b> is for urgent situations short of that, such as engine failure off a lee shore. In Croatia you can also phone <b>195</b>, the sea rescue centre in Rijeka, or 112."
        ], drill: "Use the Mayday builder under Practice with a made-up boat name and read the script aloud until it comes without the screen." },
        { id: "m7l4", t: "Fire, flooding, engine failure", mins: 5, body: [
          "<b>Fire:</b> shout, get everyone on deck in lifejackets, cut the fuel or gas supply, fight it only if it is small, and send a distress call early. Know where each extinguisher is before you need it. Turn the gas off at the bottle after cooking.",
          "<b>Flooding:</b> find where the water is coming from. Taste it: fresh means a tank or hose, salt means the sea. Close seacocks, and plug holes with the wooden bungs kept beside them. A cat with one hull damaged normally stays afloat.",
          "<b>Engine failure:</b> you have a second engine. On one engine the boat turns away from the working side, so use the rudders and keep some speed on. The usual causes are simple: a blocked fuel filter, a failed cooling water impeller, or a rope round the propeller.",
          "<b>A rope round the propeller:</b> stop that engine at once. Do not try to power it off."
        ], drill: "On your course, ask to berth the boat on one engine. On your own boat, change an impeller and a fuel filter yourself in harbour." },
        { id: "m7l5", t: "Heavy weather", mins: 4, body: [
          "The best heavy weather tactic is to be in harbour. With modern forecasts, cruising sailors in the Adriatic can nearly always choose that.",
          "If you are caught out:",
          ["Reduce sail early and deeply.", "Everyone in lifejackets and clipped on. Hatches shut, loose gear stowed.", "Keep away from land you could be blown onto. Open sea is safer than a tricky harbour entrance.", "Slow the boat down. A cat going too fast slams its bridgedeck and can bury its bows.", "Keep the crew warm, fed and rested in turns. Tired skippers make the mistakes."],
          "Running towards the nearest harbour is often the wrong instinct. Ask whether the entrance is safe in this wind before you commit."
        ], drill: "Sail on a Force 5 to 6 day with an instructor, reefed down, before you ever meet those conditions alone." }
      ],
      quiz: [
        { q: "Someone falls overboard. What is the first thing to do?", a: ["Jump in after them", "Shout \"Man overboard\" and have someone point at them", "Lower the anchor", "Call the marina"], c: 1, why: "Alert the crew and never lose sight of the casualty. Then throw flotation and press MOB." },
        { q: "Bringing a person back to the stern of a cat, the engines must be…", a: ["Both ahead", "Both astern", "In neutral", "One ahead, one astern"], c: 2, why: "Turning propellers near a swimmer is the greatest danger in a recovery." },
        { q: "The DSC distress button is used by…", a: ["Pressing once briefly", "Lifting the cover and holding it about five seconds", "Turning the radio off and on", "Selecting channel 67"], c: 1, why: "Holding it sends your identity and position. Then you speak on channel 16." },
        { q: "The engine has failed but you are in no immediate danger, drifting slowly towards a shore two miles away. Which call?", a: ["Mayday", "Pan-Pan", "Sécurité", "No call"], c: 1, why: "Pan-Pan is for urgency. It becomes a Mayday if danger becomes grave and imminent." },
        { q: "Water is rising in a hull. It tastes salty. Next step?", a: ["Ignore it", "Check and close the seacocks in that hull", "Fill the water tank", "Open all hatches"], c: 1, why: "Salt water means the sea is coming in. Seacocks and hoses are the usual source." },
        { q: "Caught in rising wind near an unfamiliar harbour with a narrow entrance open to the waves. Often the safer choice is…", a: ["Run in at full speed", "Stay in open water with room to manoeuvre", "Anchor in the entrance", "Switch off the instruments"], c: 1, why: "Sea room is safety. A dangerous entrance is worse than open water." }
      ]
    },
    {
      id: "m8", n: 8, t: "Passages and the Italy crossing", sub: "Night sailing, planning, paperwork",
      lessons: [
        { id: "m8l1", t: "From day sails to passages", mins: 4, body: [
          "A passage is a trip long enough that people must sleep while the boat keeps moving. The sailing is the same. Managing people is the new skill.",
          ["<b>Watches:</b> the crew split into teams that alternate, for example three hours on and three off. Never fewer than one fully alert person on deck.", "<b>Fatigue</b> is the main hazard. The skipper must sleep too, and leaves clear orders for when to be woken.", "<b>Seasickness:</b> cats have a quick, jerky motion. Take medication before leaving, not after symptoms start.", "<b>Food and water:</b> prepared before departure, easy to eat with one hand."],
          "Standing orders every skipper gives: wake me for any vessel coming closer than two miles, any change in the wind, anything you are unsure of. No one is ever in trouble for waking the skipper."
        ], drill: "Do your first overnight as crew with an experienced skipper. Notice how they set watches and what they ask to be woken for." },
        { id: "m8l2", t: "Sailing at night", mins: 4, body: [
          "Night sailing is calm and beautiful once it is familiar, and disorienting the first time. Distances are hard to judge and shore lights hide navigation lights.",
          ["Reef before dark.", "Everyone on deck wears a lifejacket and is clipped on. Nobody leaves the cockpit alone.", "Protect your night vision: red light only, screens dimmed. Eyes take 20 minutes to adapt and one second to lose it.", "Use AIS to identify ships and see their closest approach, and radar if fitted. Small fishing boats often show on neither.", "Identify every light: what is it, which way is it heading, is the bearing steady?"],
          "The Yachtmaster Coastal exam asks for 12 logged night hours. Your first few should be on a route you already know by day."
        ], drill: "Leave a familiar harbour one hour before dawn with an instructor, then return to it after dark the same week." },
        { id: "m8l3", t: "Planning the crossing", mins: 6, body: [
          "The Adriatic averages about 85 nautical miles across. Most cruising boats cross in 12 to 15 hours. Common routes run Vis to Pescara, Lastovo to Vieste, Mali Lošinj to Ancona and Dubrovnik to Bari.",
          ["<b>Weather window:</b> settled high pressure, no bura or jugo warnings, and no thunderstorm risk. Wait for it. Having no deadline is your best safety equipment.", "<b>Timing:</b> leave so that you arrive in daylight. Often that means departing in the evening or before dawn.", "<b>Shipping:</b> large ships run up and down the middle of the Adriatic. Cross their lanes at a right angle and pass behind them.", "<b>Italian side:</b> gas platforms, which are lit, and fishing boats at night.", "<b>Fuel:</b> enough to motor the whole way plus a third in reserve.", "<b>Shore contact:</b> someone ashore knows your plan and when to raise the alarm."],
          "Stage yourself on an outer island such as Vis or Lastovo the night before. It shortens the open-water leg and gives you a rested start."
        ], drill: "Write a full crossing plan from Vis to Vieste two years before you need it. Ask the Coach to critique it, then rewrite it each season as you learn more." },
        { id: "m8l4", t: "Paperwork", mins: 5, body: [
          "Croatia and Italy are both in the Schengen area. Since Croatia joined on 1 January 2023, pleasure boats sailing between them are not subject to border checks, even though the trip crosses international waters.",
          "Carry the originals of:",
          ["Passports for everyone aboard, and your residence permit if you hold one.", "Boat registration and proof of ownership.", "Insurance certificate valid for both countries.", "Your skipper's certificate and VHF radio certificate.", "The boat's radio licence."],
          "Your certificate must cover an <b>international voyage in the Adriatic</b>. On the Croatian ministry's table, ASA 104 alone does not; ASA 106, the IPC and RYA Day Skipper practical and above do.",
          "Holders of a non-EU passport are limited to 90 days in any 180 in the Schengen area unless they have residence. Living in Dalmatia means sorting out a Croatian residence permit first.",
          "Italy applies its own rules to skippers and can be strict about licences. Check the Italian requirements for your boat's flag before the first crossing."
        ], drill: "Keep one waterproof folder with every original document and a phone scan of each.", verify: "Border, residence and licence rules change. Confirm with the harbourmaster's office in Split before each season." },
        { id: "m8l5", t: "Two months island to island", mins: 5, body: [
          "Living aboard for two months is a rhythm more than a route.",
          ["<b>Weather:</b> forecast every morning and evening. Move on good days, stay put on doubtful ones.", "<b>Water:</b> tanks last a few days with careful use. Refill at marinas and town quays.", "<b>Power:</b> solar covers most needs at anchor in summer. Watch the battery monitor daily.", "<b>Holding tanks:</b> empty them well offshore, never in a bay.", "<b>Nights:</b> mix anchor, buoy, town quay and marina. Marinas cost most and cats pay a surcharge for their width.", "<b>Maintenance:</b> one hour a week on engine checks, bilges, rigging and anything that has started to squeak."],
          "A natural arc from Split: north to the Šibenik islands and Kornati, back through Šolta, Brač, Hvar and Vis, then south to Korčula, Lastovo and Mljet, and on to the Elaphiti islands near Dubrovnik before working home.",
          "July and August are crowded and expensive. June and September have the same warm sea and half the boats."
        ], drill: "Sketch a two-month route with a bolt-hole for bura and for jugo at every stop. This is the capstone exercise of the plan." }
      ],
      quiz: [
        { q: "On passage, when should the watch wake the skipper?", a: ["Only in an emergency", "Whenever they are unsure of anything", "Never", "Only at watch change"], c: 1, why: "Being woken early is always better than being woken late." },
        { q: "Roughly how long does a cruising boat take to cross the Adriatic?", a: ["2 to 3 hours", "12 to 15 hours", "2 days", "A week"], c: 1, why: "About 85 nm at 6 to 7 knots." },
        { q: "The right weather for a first crossing is…", a: ["Bura, for speed", "The day after a jugo starts", "Settled high pressure with no warnings", "Any day you have booked"], c: 2, why: "Wait for a settled window. A deadline is the most common cause of bad decisions at sea." },
        { q: "How should you cross a shipping lane?", a: ["Along it, slowly", "At a right angle, passing behind ships", "Diagonally, ahead of ships", "Anchored"], c: 1, why: "A right angle gets you across fastest, and passing astern removes any doubt." },
        { q: "Sailing a private boat from Croatia to Italy, the border formalities are…", a: ["Full customs clearance out and in", "None for pleasure craft, as both are in Schengen, but carry all documents", "A visa on arrival", "Impossible by sea"], c: 1, why: "No border control for pleasure craft between Schengen countries since 2023. Documents must still be aboard." },
        { q: "Which certificate alone does NOT cover an Adriatic international voyage on the Croatian table?", a: ["ASA 106", "RYA Day Skipper practical", "ASA 104", "RYA Yachtmaster Offshore"], c: 2, why: "ASA 104 is listed for Croatian waters only. 106 or the IPC extends it." }
      ]
    },
    {
      id: "m9", n: 9, t: "Owning the boat", sub: "Licence limits, buying, upkeep",
      lessons: [
        { id: "m9l1", t: "Match the licence to the boat", mins: 4, body: [
          "Croatian rules limit what each certificate lets you skipper, by <b>length</b> and by <b>gross tonnage</b> (GT), which measures a boat's internal volume, not its weight.",
          "Catamarans have enormous volume for their length. Cats longer than roughly 42 feet can exceed 30 GT, where basic licences stop.",
          "On the ministry's table, ASA 104 covers yachts up to 18 m, ASA 106 up to 24 m, and RYA Coastal Skipper and Yachtmaster certificates up to 500 GT.",
          "So decide the boat and the certificate together. Ask the seller for the registered GT in writing and take it to the harbourmaster's office with your certificate before you pay a deposit.",
          "Croatia announced a reform of its licence rules in 2026, including compulsory practical training. Expect the details to change before you buy."
        ], drill: "Shortlist three catamarans you like and find the length and GT of each. Note which certificate each would need.", verify: "Limits here are as read from the May 2026 ministry table. Confirm before relying on them." },
        { id: "m9l2", t: "Buying well", mins: 5, body: [
          "Croatia has one of the world's largest charter fleets, so the market is full of ex-charter catamarans three to six years old. They are cheaper and well equipped, and they have had hard use.",
          ["<b>Survey:</b> always hire an independent marine surveyor, with the boat hauled out of the water.", "<b>Sea trial:</b> both engines at full power, every sail hoisted, every system switched on.", "<b>VAT:</b> ask for proof that EU VAT has been paid. Without it you may owe it.", "<b>Flag:</b> where the boat is registered decides which licence and equipment rules apply.", "<b>Insurance:</b> insurers ask for your sailing history. Your logbook here is evidence.", "<b>Berth:</b> annual marina contracts in Dalmatia are scarce in popular spots and cost more for a cat's width."],
          "Charter the model you want for a week before buying it. It is the cheapest survey you will ever pay for."
        ], drill: "In Phase 3, charter two different catamaran models and write one page on what you liked and disliked about each." },
        { id: "m9l3", t: "Keeping it running", mins: 4, body: [
          "A boat that sits in salt water needs steady attention. Owners who do a little every week have reliable boats.",
          ["<b>Engines:</b> oil and filters every season or by hours. Two engines means doing it twice.", "<b>Saildrives:</b> the rubber seals and the oil in the drive legs need checking and periodic replacement.", "<b>Hull:</b> hauled out each year or two for antifouling paint. A cat needs a wide travel lift, so book early.", "<b>Rigging:</b> inspect wire and fittings every season, with a professional check every few years.", "<b>Safety gear:</b> liferaft, flares, extinguishers and lifejackets all have service dates."],
          "Keep a maintenance log beside your sailing log. It protects resale value and your insurance position."
        ], drill: "Take a diesel engine course in Phase 4, then do one full engine service yourself under supervision." },
        { id: "m9l4", t: "Handover and shakedown", mins: 3, body: [
          "The first weeks with your own boat set your habits for years.",
          ["Hire an instructor for a week of own-boat tuition. They teach your boat, your berth, and your weak spots.", "Practise your home berth in different winds until it is boring.", "Shakedown for two weeks within a day's sail of home. Things break on new-to-you boats, and you want that near your marina.", "Build your own checklists: departure, arrival, anchoring, night, heavy weather.", "Only then start the two-month cruise, and only after that, Italy."],
          "An expert is not someone who knows everything. It is someone whose habits keep small problems small."
        ], drill: "Write your personal limits card: the wind strength, visibility and crew numbers beyond which you stay in harbour. Review it every season as your miles grow." }
      ],
      quiz: [
        { q: "Gross tonnage measures a boat's…", a: ["Weight", "Internal volume", "Sail area", "Engine power"], c: 1, why: "GT is volume. Catamarans are roomy, so their GT is high for their length." },
        { q: "Before paying a deposit on a catamaran in Croatia you should…", a: ["Check that your certificate covers its length and GT", "Repaint it", "Rename it", "Sell your logbook"], c: 0, why: "A licence that does not cover the boat means you cannot legally skipper it." },
        { q: "Why does VAT status matter on a used boat?", a: ["It affects sail trim", "Without proof of payment you may owe it", "It sets the boat's speed", "It does not matter"], c: 1, why: "An unpaid VAT liability can transfer to the buyer." },
        { q: "The cheapest way to test a model before buying is to…", a: ["Read the brochure", "Charter it for a week", "Ask the seller", "Watch a video"], c: 1, why: "A week aboard shows what a viewing cannot." },
        { q: "After taking delivery, the first cruise should be…", a: ["Straight to Italy", "Two weeks within a day's sail of home", "A night crossing", "A race"], c: 1, why: "Faults show up early on a new-to-you boat. Find them near your marina." }
      ]
    }
  ],

  knots: [
    { id: "k1", t: "Bowline", use: "A fixed loop that will not slip and unties easily. Use it for a loop over a bollard or to tie a sheet to a sail.", steps: ["Make a small loop in the rope, with the working end on top.", "Pass the end up through the loop.", "Take it round behind the standing part.", "Pass it back down through the small loop.", "Pull tight. The end should finish inside the big loop."] },
    { id: "k2", t: "Cleat hitch", use: "Secures a line to a cleat. You will tie this more than any other knot.", steps: ["Take a full turn round the base of the cleat.", "Cross over the top diagonally to the far horn.", "Go under that horn and cross back, making a figure of eight.", "Finish with one locking turn: a loop flipped so the end lies under itself.", "No more than one locking turn. Extra ones jam."] },
    { id: "k3", t: "Clove hitch", use: "Quick temporary tie to a rail or post. Use it for hanging fenders.", steps: ["Pass the rope over the rail.", "Cross over itself and go round the rail again.", "Tuck the end under the crossing you just made.", "Pull both ends tight.", "Add a half hitch if it will be left for long."] },
    { id: "k4", t: "Round turn and two half hitches", use: "Ties a line to a ring or post under load. Use it for stern lines to shore rings.", steps: ["Pass the end twice round the ring or post. That is the round turn, and it takes the strain.", "Pass the end round the standing part and through, making a half hitch.", "Make a second half hitch the same way.", "Slide both hitches up tight."] },
    { id: "k5", t: "Figure of eight", use: "A stopper knot on the end of a sheet so it cannot run out through a block.", steps: ["Make a loop near the end of the rope.", "Take the end round behind the standing part.", "Pass it back down through the loop.", "Pull tight. It should look like an 8."] },
    { id: "k6", t: "Rolling hitch", use: "Grips another rope or a rail without sliding. Use it to take the strain off a jammed line or to rig an anchor bridle.", steps: ["Wrap the end twice round the other rope, working towards the direction of pull.", "Cross over both wraps.", "Make one more wrap on the far side and tuck the end under it.", "Pull tight and test it by pulling along the rope."] }
  ],

  giveway: [
    { you: { x: 105, y: 150, h: 50, k: "sail" }, b: { x: 220, y: 150, h: 310, k: "sail" }, note: "Both sailing. Wind from the top. You are on port tack, B is on starboard tack.", a: ["I give way", "I stand on", "We both turn to starboard"], c: 0, why: "Port tack gives way to starboard tack. Turn early and pass behind her." },
    { you: { x: 150, y: 110, h: 60, k: "sail" }, b: { x: 150, y: 175, h: 50, k: "sail" }, note: "Both sailing on port tack. You are the boat nearer the wind, converging on B.", a: ["I give way", "I stand on", "We both turn to starboard"], c: 0, why: "Same tack: the windward boat keeps clear." },
    { you: { x: 85, y: 135, h: 90, k: "sail" }, b: { x: 205, y: 135, h: 90, k: "power" }, note: "You are sailing fast on a beam reach and catching a slow motorboat from directly behind.", a: ["I give way", "I stand on", "We both turn to starboard"], c: 0, why: "The overtaking vessel always keeps clear, even a sailing vessel overtaking a motorboat." },
    { you: { x: 160, y: 185, h: 0, k: "power" }, b: { x: 160, y: 75, h: 180, k: "power" }, note: "Both under engine, meeting head on.", a: ["I give way", "I stand on", "We both turn to starboard"], c: 2, why: "Head on, both turn to starboard and pass port to port." },
    { you: { x: 130, y: 180, h: 0, k: "power" }, b: { x: 235, y: 110, h: 270, k: "power" }, note: "Both under engine. B is crossing from your starboard side.", a: ["I give way", "I stand on", "We both turn to starboard"], c: 0, why: "She is on your starboard side, so you give way. At night you would see her red light." },
    { you: { x: 190, y: 180, h: 0, k: "power" }, b: { x: 85, y: 110, h: 90, k: "power" }, note: "Both under engine. B is crossing from your port side.", a: ["I give way", "I stand on", "We both turn to starboard"], c: 1, why: "You stand on: hold course and speed. Keep watching, and act if she does not give way." },
    { you: { x: 120, y: 170, h: 60, k: "sail" }, b: { x: 240, y: 105, h: 250, k: "power" }, note: "You are under sail alone. B is a small motorboat crossing.", a: ["I give way", "I stand on", "We both turn to starboard"], c: 1, why: "Power gives way to sail. Hold your course, and be ready in case she has not seen you." },
    { you: { x: 130, y: 175, h: 45, k: "motorsail" }, b: { x: 235, y: 125, h: 290, k: "sail" }, note: "You have the mainsail up and the engine in gear. B is under sail alone.", a: ["I give way", "I stand on", "We both turn to starboard"], c: 0, why: "With the engine driving the boat you are power-driven, so you give way to sail." },
    { you: { x: 115, y: 170, h: 60, k: "sail" }, b: { x: 235, y: 100, h: 250, k: "fish" }, note: "You are sailing. B is a fishing boat towing a trawl.", a: ["I give way", "I stand on", "We both turn to starboard"], c: 0, why: "Vessels fishing with nets or trawls rank above sailing vessels. Pass well astern of her and her gear." },
    { you: { x: 110, y: 170, h: 60, k: "sail" }, b: { x: 240, y: 90, h: 215, k: "ship" }, note: "You are sailing across the channel off Split. B is a large ferry that can only navigate inside the channel.", a: ["I give way", "I stand on", "We both turn to starboard"], c: 0, why: "In a narrow channel you must not impede a vessel that can only navigate within it. Keep clear early and pass behind." }
  ],

  lights: [
    { l: [["r", 160, 95]], a: ["Port side of a sailing vessel, crossing right to left", "A vessel at anchor", "A power vessel coming at you", "A fishing vessel"], c: 0, why: "A red sidelight alone, with no white masthead light, is the port side of a vessel under sail. She is heading to your left." },
    { l: [["g", 160, 95]], a: ["A vessel at anchor", "Starboard side of a sailing vessel, crossing left to right", "A pilot vessel", "A vessel aground"], c: 1, why: "A green sidelight alone is the starboard side of a vessel under sail, heading to your right." },
    { l: [["w", 160, 60], ["r", 178, 100], ["g", 142, 100]], a: ["A sailing vessel going away", "A power vessel under 50 m coming straight at you", "A vessel at anchor", "A trawler"], c: 1, why: "Both sidelights with a white masthead light above: a power-driven vessel, bow on to you." },
    { l: [["w", 160, 40], ["w", 160, 70], ["r", 182, 105], ["g", 138, 105]], a: ["A large ship coming straight at you", "Two small boats", "A vessel at anchor", "A sailing vessel"], c: 0, why: "Two masthead lights in a vertical line with both sidelights: a ship over 50 m, pointing directly at you. Get out of her way." },
    { l: [["w", 160, 95]], a: ["A vessel's stern light, or a vessel at anchor", "A sailing vessel's port side", "A trawler", "A pilot vessel"], c: 0, why: "A single white light is either a stern light, meaning you are looking at her from behind, or an anchor light. Watch whether it moves." },
    { l: [["r", 160, 50], ["w", 160, 78]], a: ["Not under command", "Fishing, not trawling", "Pilot vessel", "Trawling"], c: 1, why: "Red over white, fishing at night. She may have nets or lines out. Give her room." },
    { l: [["g", 160, 50], ["w", 160, 78]], a: ["Trawling", "Sailing", "At anchor", "Pilot vessel"], c: 0, why: "Green over white, trawling tonight. She is towing a net behind her. Pass well astern." },
    { l: [["r", 160, 45], ["r", 160, 75]], a: ["Fishing", "Not under command", "Pilot vessel", "Towing"], c: 1, why: "Red over red: not under command. She cannot manoeuvre. You keep clear." },
    { l: [["w", 160, 50], ["r", 160, 78]], a: ["Trawling", "Not under command", "Pilot vessel on duty", "Sailing"], c: 2, why: "White over red, pilot ahead." },
    { l: [["r", 160, 35], ["w", 160, 63], ["r", 160, 91]], a: ["Restricted in her ability to manoeuvre", "Fishing", "Aground", "Sailing"], c: 0, why: "Red, white, red in a vertical line: restricted in ability to manoeuvre, such as a dredger or a boat tending divers. Keep well clear." }
  ]
};
