/* Short spoken rehearsals. Each row: situation, hint, model, changed situation, model.
   Session-only state survives lesson redraws without touching scores or practical credit. */
(function () {
  "use strict";
  const cases = {
    m1l1: [
      "You face the bow. Point to the port stern. Which corner did you choose?",
      "Name the side first, then the end.",
      "The back left corner. Port is left when you face the bow, and stern means back.",
      "Now turn to face the stern. Which hand points to that same corner?",
      "Your right hand. Your left and right switched, but the boat’s port side stayed put."
    ],
    m1l2: [
      "A crew member calls a sheet a piece of cloth. Explain its job by describing what moves when you ease it.",
      "Does the sail change height or angle?",
      "A sheet is a line. Letting it out lets the sail swing farther away from the middle of the boat.",
      "The next line runs up the mast and lifts the sail instead. Name it.",
      "That is a halyard. Follow a line to what it moves rather than guessing from its colour."
    ],
    m1l3: [
      "A guest hears a bilge pump running. Explain where the water collects and what the pump does.",
      "Picture the lowest space inside each hull.",
      "Water collects in the bilge. The pump moves it out of the boat. That alone does not explain where it came from.",
      "Water is coming in through a pipe that passes through the hull. Which fitting controls that opening?",
      "The seacock is the valve at the hull opening. A pump removes water already inside; the valve controls flow through the pipe."
    ],
    m1l4: [
      "A friend says the wind cannot be strong because the cat is still level. What would you check instead?",
      "Think about what the two widely spaced hulls do.",
      "The wide stance resists leaning. Check wind speed and gusts. Use the wind reading specified by this boat’s sail reduction guide instead of waiting for a big lean.",
      "The sails are down in the marina. Can you ignore that same wind?",
      "No. Wind still pushes on the high sides. Allow for sideways drift even without sails."
    ],
    m2l1: [
      "You turn away from the wind and it feels lighter on your face. Has the weather changed?",
      "Imagine riding a bicycle with a breeze behind you.",
      "Not necessarily. Moving with the wind reduces the apparent wind you feel. Check the true wind before deciding it has eased.",
      "Now you turn back towards the wind at the same speed. Predict what you feel.",
      "A stronger breeze on your face. Your movement now adds to the wind you feel, even if the true wind stays steady."
    ],
    m2l2: [
      "The wind comes straight across your starboard side. Name the point of sail and explain what gave it away.",
      "Picture a line across the widest part of the boat.",
      "A beam reach. The wind comes across the boat, roughly at a right angle to its length.",
      "Now the wind comes over the back corner. Name the change and describe the new sail setting.",
      "A broad reach. Let the sails farther out than on the beam reach because the wind is coming from farther behind."
    ],
    m2l3: [
      "You zigzag towards a destination upwind. Which end of the boat passes through the wind on each turn? Name the turn.",
      "Imagine the bow pointing directly into the wind for an instant.",
      "The bow passes through the wind. That is a tack.",
      "You are sailing downwind and plan to turn the stern through the wind. What should the crew confirm first?",
      "This is a gybe. Agree who controls the sheet, get clear of the boom and moving lines, and wait for everyone to say they are ready."
    ],
    m2l4: [
      "On a steady course the ribbon on the sheltered side of the jib lifts. Which way would you adjust the sheet, and what would you watch?",
      "The sail may look tidy even when pulled in too far.",
      "Ease the sheet a little. Look for both ribbons streaming back, then compare boat speed.",
      "This time the ribbon on the windward side lifts. Keep the course steady. What changes?",
      "Try pulling the sheet in a little instead. Check both ribbons again before making another adjustment."
    ],
    m2l5: [
      "A crewmate remembers a reefing speed from another cat. What information do you need on this boat?",
      "The boat may feel level even when overloaded.",
      "Check whether this boat’s reefing table uses true wind or apparent wind, the wind felt aboard. Use the matching reading and sailing angle, allow for gusts and reef early.",
      "You see short ties between two reinforced reef corners. Should they carry the pull of the sail?",
      "No. The reinforced corners carry the load. The short ties only gather loose sailcloth."
    ],
    m3l1: [
      "In the simulator, centre the wheel in calm water. Port engine ahead, starboard astern. Predict the bow’s movement before you try it.",
      "Imagine pushing the left hull forward and pulling the right one back.",
      "The bow swings to starboard, clockwise from above. The opposite pushes help the boat pivot.",
      "Leave port ahead but put starboard in neutral. How does the path change?",
      "The boat moves ahead in a wider turn to starboard. Only the port engine is pushing now."
    ],
    m3l2: [
      "At very low speed the wind hits your port side. Imagine ten seconds in neutral. Which way will you drift, and which end tends to move first?",
      "Follow the wind across the boat.",
      "Expect drift to starboard, often with the bows blowing away first. Neutral removes engine thrust, not the wind.",
      "You turn around so the same wind hits starboard. Name the new downwind side.",
      "Port is now downwind. The wind still blows the same way across the marina, but the boat has turned."
    ],
    m3l3: [
      "In a laid-mooring berth the crew picks up a thin line from the quay. Explain what ultimately holds the bow.",
      "Separate the line used for retrieval from the one that takes the load.",
      "The thin lazy line retrieves the heavy bow line. The heavy line runs to a fixed mooring ahead and is secured to a bow cleat. Keep loose lines clear of propellers.",
      "Someone suggests driving ahead to prove that the bow line holds. Which lines would that actually test?",
      "Ahead thrust loads the stern lines. It does not prove the bow line holds. Check the opposing lines and the stern’s clearance from the quay."
    ],
    m3l4: [
      "Illustrative example: highest water depth 5 m, bow roller 1 m above water. At an example scope of 5:1, how much chain is that?",
      "Start at the seabed and measure all the way to the roller.",
      "5 + 1 = 6 m vertically. Multiply by 5 to get 30 m of chain. This is arithmetic, not a recommended scope.",
      "The highest expected water depth is revised to 6 m. Recalculate and name one other check.",
      "6 + 1 = 7 m, so the same ratio gives 35 m. More chain increases the space needed to swing. Reassess the site and conditions."
    ],
    m3l5: [
      "Before departure someone says, “We’ll all help with the lines.” Turn that into a useful crew briefing.",
      "Who does what, and when?",
      "Name the person responsible for each line, agree the release order and decide who confirms the lines are clear.",
      "The heavy bow line has been released but its thin pickup line is still floating beside the hull. Are you clear?",
      "Not yet. Confirm both lines have sunk clear of the propellers before using propulsion."
    ],
    m4l1: [
      "A boat stays lined up with one spot on your railing while getting closer. What risk does that suggest?",
      "Think about direction and distance together.",
      "A steady bearing with decreasing distance suggests collision risk. Check with repeated bearings and all available means, rather than waiting for the boat to look large.",
      "The bearing changes slightly. Can you stop watching?",
      "No. A small change does not guarantee safe clearance. Keep checking the distance, bearing and effect of any action until safely past."
    ],
    m4l2: [
      "Two boats under sail alone are in sight in open water, with collision risk and neither overtaking. Wind hits your port side and their starboard side. Who gives way?",
      "Compare the sides the wind comes from, not the sides the boats are on.",
      "You give way. You are on port tack and they are on starboard tack. Act early and clearly, then check that you pass safely.",
      "Same conditions, but both are now on port tack and the other boat is nearer the wind. Who gives way?",
      "The other boat is windward and gives way. On the same tack, position relative to the wind decides. Keep monitoring even when standing on."
    ],
    m4l3: [
      "Your engine is propelling the boat with the sail up. An ordinary motorboat crosses from your starboard side in sight in open water. There is collision risk and no overtaking. What is your role?",
      "Which source of power is propelling you?",
      "You are power-driven too. Keep clear and avoid crossing ahead if circumstances allow. Check the result of your action.",
      "In fog you detect a contact only by radar on the same side. Does the same crossing assignment apply?",
      "No. The boats are not in sight of each other. Apply the restricted-visibility rules rather than assigning in-sight crossing roles."
    ],
    m4l4: [
      "A ferry is approaching. A guest says its timetable gives it priority. What facts would you establish first?",
      "Start with the encounter and the water available.",
      "Check visibility, overtaking, any channel or traffic lanes and whether the ferry is limited in where it can go. A timetable does not decide the encounter.",
      "Your small cat is in a narrow channel and the ferry can safely navigate only inside it. What now matters?",
      "Do not impede its passage. The constraint is the water it needs, not its passenger schedule."
    ],
    m4l5: [
      "At night you see one white light. Give two different explanations before you decide what it is.",
      "Could you be looking at the back of a moving boat?",
      "It might be a stern light or an anchored boat’s all-round light. A single sighting is not enough to identify the vessel.",
      "The light stays in the same direction and appears closer. What matters more than guessing the type?",
      "Assess collision risk. Keep watching, check bearing and distance with all available means, and do not assume the light is stationary."
    ],
    m5l1: [
      "On a Mercator chart your divider span matches three minutes on the nearby latitude scale. About what distance does that represent?",
      "Use the scale on the side of the chart.",
      "About three nautical miles. For this chart measurement, count one nautical mile per minute of latitude.",
      "Your partner used three minutes of longitude on the bottom edge instead. Can you accept the same answer?",
      "No. Longitude spacing changes with latitude. Transfer the span to the nearby latitude scale to measure the distance."
    ],
    m5l2: [
      "A lighthouse bears 090° true from you. In which direction from the lighthouse would you draw a line back towards your boat?",
      "Face east, then turn halfway around.",
      "Draw west, 270° true, from the lighthouse. Your boat is somewhere on that line.",
      "You also see a tower due north. Where does that place you?",
      "Draw south from the tower. The intersection with the first line gives an estimated position. Compare it with an independent fix."
    ],
    m5l3: [
      "Illustrative trip: you leave at 09:00 with 24 nautical miles to cover at 6 knots over the ground. When should you arrive?",
      "Knots tell you how many nautical miles you cover each hour.",
      "24 ÷ 6 = 4 hours. Add four hours to 09:00 for a 13:00 arrival, without stops.",
      "After two hours you have covered 12 miles. You now expect only 4 knots. Update the arrival time.",
      "It is 11:00. The remaining 12 miles take 3 hours at 4 knots, so expect 14:00. Use the distance left, not the original distance."
    ],
    m5l4: [
      "Two black cones on a cardinal mark point away from one another. Sketch the shape and name the side of safer water.",
      "Think of the outline of an egg.",
      "Top cone up, bottom cone down. It is an east cardinal mark. The indicated side is east of the mark.",
      "Both cone tips now point towards one another. Does your direction of travel change the meaning?",
      "That is a west cardinal mark. It indicates the west side regardless of whether you are entering or leaving."
    ],
    m5l5: [
      "You have gathered forecasts, charts and harbour notes. What comes next before you brief the crew?",
      "You have appraised the trip. What would you draw?",
      "Plan the route. Mark waypoints, hazards and alternatives, and work out timing for a daylight arrival.",
      "You are underway and the position on the screen has drifted off the planned line. Which part of APEM are you doing now?",
      "Monitor. Compare your actual position with the route, check hazards and record your position. Reassess rather than blindly following the line."
    ],
    m5l6: [
      "Water is lower than expected at the quay. Outside, a floating buoy leans as water flows past. Which observation suggests a current?",
      "Separate vertical level from horizontal movement.",
      "Water flowing past the buoy suggests a current. A change in water level may reflect tide or weather.",
      "What would you check separately for clearance below the boat and time to your destination?",
      "Check local water levels for clearance and current direction and speed for progress over the ground. A tide prediction alone cannot answer both."
    ],
    m6l1: [
      "A map app shows light wind. The official sea forecast mentions a warning. Where do you start?",
      "Which part of the forecast could change the whole trip?",
      "Read the warning first. Check its area and timing, then compare the wider weather pattern and local details with the app.",
      "The two forecasts still disagree about a storm during your trip. What would you tell the crew?",
      "We cannot assume the milder forecast will win. Check current official updates and postpone if a safe window is uncertain."
    ],
    m6l2: [
      "At 10:00 a bay open to the north-west is flat calm. A typical maestral is forecast. Predict the view at 15:00.",
      "What direction does this summer breeze come from?",
      "The north-west breeze can build through the afternoon and send short, steep waves into the bay.",
      "You can choose another lunch stop. What feature would you look for?",
      "Shelter from the expected north-west wind and waves. Choose for conditions during the stop, not just at arrival."
    ],
    m6l3: [
      "A cloud cap sits over the mountains and the air is unusually clear. The forecast warns of north-east gusts. Which wind fits?",
      "Clear air need not mean gentle weather.",
      "Bura. Cold air can rush down from the mountains in strong gusts, especially through valleys.",
      "A proposed anchorage opens to the north-east. What is wrong with that plan?",
      "It faces the expected wind. Choose verified shelter from the north-east before the bura arrives."
    ],
    m6l4: [
      "A swell arrives from the south before the local wind rises. Pressure is falling and the sky is hazy. What might be building?",
      "Think of a slow build over a long stretch of sea.",
      "Jugo, a damp south-east wind. Waves can travel ahead of it, so calm air nearby can be misleading.",
      "The forecast shows a sharp shift to north-west after the front. Is shelter from the south-east enough?",
      "No. Check exposure after the shift as well. A protected spot can become exposed within minutes."
    ],
    m6l5: [
      "At anchor on a humid afternoon you hear thunder. A tall cloud spreads flat across the top. Does the sudden calm reassure you?",
      "Picture the shape of an anvil.",
      "No. These can be signs of a nevera. Check warnings and radar, holding, swing room, neighbouring boats and a safe escape route early.",
      "A neighbour is close. Why might paying out more chain create a new problem?",
      "The boat can swing through a larger area if the wind shifts. Check clearance all round before considering extra chain."
    ],
    m6l6: [
      "A warning announcement ends with instructions to listen elsewhere. What detail should you write down first?",
      "The announcement and full message may be on different channels.",
      "Note the station and working channel for the full warning. Listen for the affected area, timing and conditions.",
      "You missed the time the warning starts. Should you copy yesterday’s timing?",
      "No. Get the current warning again or check the latest official forecast. Do not fill a gap from memory."
    ],
    m7l1: [
      "A first-time guest nods when you explain the lifejackets. How could you check understanding before departure?",
      "Ask for a demonstration instead of a yes or no.",
      "Ask the guest to find a lifejacket and put it on. Check the fit together while still at the dock.",
      "Just two of you will sail. What if the skipper is the one who falls in?",
      "Both people need to know how to stop the boat, call for help and use the recovery equipment. Rehearse both roles with an instructor."
    ],
    m7l2: [
      "In a dockside rehearsal someone calls “Person overboard!” The person is still attached by a tether. What makes this different?",
      "What happens if the boat keeps moving through the water?",
      "Movement can drag them under. Stop the boat through the water immediately using the practised method, check their airway, alert rescuers as soon as safely possible and use the recovery gear.",
      "Now the person is separated. A crewmate marks the position on the chartplotter. Has anyone called for help?",
      "The mark only records a position. With spare crew, assign a continuous pointer and someone to send the distress alert immediately while the helm controls the boat. Throw flotation. Keep practice calls off the air."
    ],
    m7l3: [
      "Off the air, rehearse just the people count for a distress call. Three set out. One is now in the water. What do you say?",
      "Separate the number aboard from the number needing recovery.",
      "“One person overboard, two people still aboard.” A total of three alone hides the immediate problem.",
      "The radio has no current position. What could you use instead during this rehearsal?",
      "Use a current independent position or give bearing and distance from a named landmark. Identify an old position as such with its time. Do not transmit a practice call."
    ],
    m7l4: [
      "During a flooding drill the pump is running. What observation tells you whether water is still gaining?",
      "Listen to the pump, then look at the water.",
      "Watch the water level in both hulls. Running pumps do not guarantee falling water. If flooding threatens people or the boat, send a distress alert and Mayday without waiting for repairs.",
      "The crew isolated the cooling-water supply to one engine. Can you start that engine?",
      "Keep it stopped. Closing the valve also removed its cooling-water supply."
    ],
    m7l5: [
      "In rough weather the wind is pushing the boat towards a rocky coast. Why does a small delay matter more here?",
      "Imagine the engines stop. Where does the wind carry you?",
      "This is a lee shore. Drift eats into the space between you and the rocks, leaving less time to solve a problem.",
      "The closest harbour has breaking waves across the entrance. Is distance the deciding factor?",
      "No. Assess whether the entrance is safe in these conditions. Keep sea room and consider a safer alternative rather than rushing in."
    ],
    m8l1: [
      "The skipper plans to stay awake for the whole overnight trip. What would you change?",
      "Who needs to be alert when a hard decision comes up?",
      "Plan watches so the skipper also sleeps and an alert person is always on deck. Leave clear written instructions for waking the skipper.",
      "On your watch you see a light you cannot identify. Should you wait for the next handover?",
      "Wake the skipper if unsure. Asking early leaves time to assess the situation together."
    ],
    m8l2: [
      "You step outside at night after reading a bright screen. Why is the horizon harder to see?",
      "Eyes need time to adjust to darkness.",
      "Bright light disrupts night vision. Dim the screens and use a dim task light for reading. Keep the correct navigation lights on.",
      "You see a moving light but no matching AIS target. Can you dismiss it?",
      "No. Not every vessel broadcasts. Keep a visual lookout, check direction and relative movement, and use all available means."
    ],
    m8l3: [
      "Illustrative crossing: 72 nautical miles at 6 knots. To arrive by 17:00, what departure time does the arithmetic give before adding any margin?",
      "Work backwards from arrival.",
      "72 ÷ 6 = 12 hours. Counting back from 17:00 gives 05:00. This leaves no allowance for delays.",
      "If you make only 4 knots from 05:00, what happens to the arrival plan?",
      "72 ÷ 4 = 18 hours, so arrival slips to 23:00. Rework the daylight arrival, weather window and alternatives before committing."
    ],
    m8l4: [
      "Your folder has the skipper’s radio operator certificate. Which separate radio document would you look for?",
      "One document belongs to a person, the other to the boat.",
      "Look for the boat’s radio licence. The operator certificate identifies the person qualified to use the radio.",
      "You switch to another charter boat for the crossing. What else needs checking?",
      "Check that boat’s papers, written crossing permission and insurance for both countries. Recheck current requirements for the flag, crew and route."
    ],
    m8l5: [
      "Your next three stops are remote bays. What would you check besides food and fuel?",
      "Think about what runs out and what fills up.",
      "Check fresh water and battery levels, plus space in the holding tanks. Plan refill and pump-out stops before you need them.",
      "Weather could keep you in one bay longer. How should that affect your plan?",
      "Allow extra supplies and tank capacity, or make a service stop earlier. Avoid a schedule that forces you to move in poor weather."
    ],
    m9l1: [
      "A seller gives you only the model name and says your certificate is fine. What boat details would you request?",
      "A brochure name is not a registration document.",
      "Ask for registration, official length, gross tonnage and intended flag. Match the exact certificate to the actual boat and use.",
      "The intended route changes from coastal cruising to an international crossing. What needs another check?",
      "Verify the navigation area and destination requirements with the relevant authorities and operator. Confirm insurance for the new route too."
    ],
    m9l2: [
      "A seller offers a short test sail instead of an independent survey. What might the test sail miss?",
      "Separate how the boat performs from its underlying condition.",
      "A trial shows how systems work under way. A surveyor checks condition, including areas you cannot assess on a short sail. Arrange both.",
      "Both checks go well. What practical problem could still leave you without a place for the boat?",
      "A berth may not fit the cat’s width or be available year-round. Confirm space and cost before committing."
    ],
    m9l3: [
      "The log says only “engines serviced”. What would you add so the next owner can plan the next service?",
      "An engine has a clock as well as a calendar.",
      "Record the date, running hours for each engine, work done and next service due from the manual.",
      "The boat hardly moves this season. What maintenance reminders still matter?",
      "Check calendar-based service and expiry dates, including lifejackets, extinguishers and the liferaft. Low engine hours do not stop time."
    ],
    m9l4: [
      "You have just bought a cat. What would you do before taking it far from home?",
      "Make the first problems easy to bring home.",
      "Learn this boat with an instructor. Practise in your own berth and make short local trips to uncover problems and refine checklists.",
      "A friend wants to depart even though visibility is below your written limit. What is the point of the card now?",
      "Stay in harbour. A limit agreed in advance helps resist pressure to leave. Review limits later with experience, not at departure."
    ],
    m10l1: [
      "A sailor says switching to a power cat means skipping all the earlier lessons. Name two skills that still transfer.",
      "What still happens in a marina or at anchor?",
      "Twin-engine handling and anchoring still matter, as do lookout, navigation and weather planning. The sail controls are what disappear.",
      "Both engines become unavailable. Which fallback has disappeared too?",
      "There are no sails to provide propulsion. A fuel and contingency plan matters even with two engines."
    ],
    m10l2: [
      "Illustrative run: both engines together burn 40 litres per hour at 10 knots over the ground. How much fuel for 30 nautical miles before reserve?",
      "Start with hours, then multiply by the combined burn.",
      "30 ÷ 10 = 3 hours. At 40 litres per hour that is 120 litres. Do not double a figure already covering both engines.",
      "You carry 150 usable litres. Does the trip fit the course planner’s one-third reserve?",
      "No. Reserve 50 litres, leaving 100 for the trip. The predicted burn exceeds that allowance by 20 litres."
    ],
    m10l3: [
      "At 20 knots a marker is one nautical mile ahead. At constant speed, how long until you reach it?",
      "Divide the 60 minutes in an hour by 20.",
      "Just three minutes. A faster boat gives you less time to identify hazards and respond.",
      "Your wash is rocking boats ahead of a tight turn. When should you reduce speed and warn the crew?",
      "Warn the crew and slow before the turn. Account for the effect of your wash as well as any posted limit."
    ],
    m10l4: [
      "Waves coming from ahead are slamming the bridgedeck. What assumption in your passage plan needs revisiting?",
      "A fast cruising speed in flat water is not a promise.",
      "Reduce speed for a softer ride. Recalculate passage time and check the weather window at a realistic speed.",
      "Now waves come from behind and you are catching a steep crest. What new danger do you see?",
      "Running down its face can bury the bows. Ease back before overtaking and let the crest move ahead. Watch also for waves catching the stern."
    ],
    m10l5: [
      "From the upper helm you lose sight of both stern corners. What would you agree with the crew before reversing?",
      "Decide who can see the gap and how they will report it.",
      "Assign observers with a clear view. Rehearse signals for stop, slow and distance remaining, and confirm you can see them.",
      "A crosswind starts pushing the high sides. What would you predict before trying the approach?",
      "Picture where the boat will drift in neutral. Allow space for that sideways movement and reassess if the margin disappears."
    ],
    m10l6: [
      "A school offers a certificate with a familiar name. How would you check that it covers the power cat you plan to charter?",
      "Look beyond the initials printed on the brochure.",
      "Check the exact issuer, title and power endorsement against current requirements for the flag, size, use and area. Get written confirmation from the authority and charter operator.",
      "Your mileage target is full. Does that settle whether you are ready for the next course?",
      "No. Check the school’s current prerequisites, including any skipper days, night hours, handling and navigation skills. Miles alone cannot demonstrate them."
    ]
  };

  const sessions = new Map();
  function lab(id) {
    if (!Object.prototype.hasOwnProperty.call(cases, id)) return "";
    if (!sessions.has(id)) sessions.set(id, {turn: 0, hint: false});
    const {turn, hint} = sessions.get(id);
    const [first, clue, model, change, follow] = cases[id];
    const second = turn >= 2;
    const revealed = turn % 2 === 1;
    const label = revealed ? (second ? "Start again" : "Change the situation") : "Compare your answer";
    return '<section class="lessonLab" data-lab="' + id + '" aria-label="Spoken practice">' +
      '<div class="labHead"><span class="lab">Talk it through</span><span class="lab">' +
      (second ? '2 of 2 · What changed?' : '1 of 2 · First call') + '</span></div>' +
      (second ? '<p class="labContext">' + first + '</p>' : '') +
      '<h2 tabindex="-1">' + (second ? change : first) + '</h2>' +
      (revealed ? '<div class="labModel" tabindex="-1"><strong>One way to answer</strong><p>' +
        (second ? follow : model) + '</p></div>' :
        '<p class="labGuide">Say your answer aloud, then compare. No score.</p>') +
      (turn === 0 && hint ? '<p class="labHint" tabindex="-1"><strong>Hint:</strong> ' + clue + '</p>' : '') +
      '<div class="row"><button type="button" class="btn go" data-lab-action="next">' + label + '</button>' +
      (turn === 0 && !hint ? '<button type="button" class="btn" data-lab-action="hint">Get a hint</button>' : '') +
      (revealed ? '<button type="button" class="btn" data-lab-action="retry">Try this part again</button>' : '') +
      '</div></section>';
  }
  document.addEventListener("click", function (event) {
    const button = event.target.closest("button[data-lab-action]");
    if (!button) return;
    const root = button.closest(".lessonLab");
    if (!root) return;
    const id = root.dataset.lab;
    const state = sessions.get(id);
    if (!state) return;
    const action = button.dataset.labAction;
    state.hint = action === "hint";
    if (action === "next") state.turn = (state.turn + 1) % 4;
    if (action === "retry") state.turn &= 2;
    const fragment = document.createElement("template");
    fragment.innerHTML = lab(id);
    const next = fragment.content.firstElementChild;
    root.replaceWith(next);
    next.querySelector(state.hint ? ".labHint" : state.turn % 2 ? ".labModel" : "h2").focus();
  });
  window.lessonLab = lab;
})();
