/* A paused, hands-on first berth. All controls and scoring belong to app.js. */
(function () {
  "use strict";

  const steps = [
    { name: "Back in", gear: -1,
      why: "The stern (back) faces the dashed box. Astern moves it towards the box.",
      watch: "Watch the speed rise. Both engines push equally, so the heading stays at 180°." },
    { name: "Coast", gear: 0,
      why: "Neutral cuts the push, but momentum keeps the boat moving.",
      watch: "Watch the boat glide backwards even with both engines in Neutral." },
    { name: "Slow down", gear: 1,
      why: "A brief push Ahead opposes the backward motion. The guide will pause again.",
      watch: "The speed is falling. The boat is still moving backwards." },
    { name: "Settle", gear: 0,
      why: "Return to Neutral before the boat starts moving forward.",
      watch: "Let the boat settle inside the box without touching the dock." }
  ];
  const gearNames = ["Astern", "Neutral", "Ahead"];

  function mount(wrap, berth) {
    const find = selector => wrap.querySelector(selector);
    const scenario = find("#scenario");
    const pause = find("#pauseSim");
    const gears = Array.from(wrap.querySelectorAll(".eng [data-eng]"));
    gears.forEach(button => {
      const side = button.dataset.eng === "p" ? "Port" : "Starboard";
      button.setAttribute("aria-label", button.textContent + ", " + side + " engine");
    });
    const panel = document.createElement("div");
    panel.className = "simTutor";
    panel.setAttribute("role", "region");
    panel.setAttribute("aria-label", "Guided berth");
    panel.innerHTML =
      '<div class="tutorText" role="status" aria-atomic="true"><strong></strong><span></span></div>' +
      '<button type="button" class="tutorSwitch" aria-describedby="tutorHint"></button>';
    find(".eng").before(panel);
    const title = panel.querySelector("strong");
    const hint = panel.querySelector("span");
    hint.id = "tutorHint";
    const toggle = panel.querySelector("button");
    let active = false, run = null, step = 0, waiting = true, last = "";

    // Announce changes of instruction, not every frame or speed change.
    function show(label, message, action, targets, resume) {
      const key = label + message + action + !!resume;
      if (key === last) return;
      last = key;
      title.textContent = label;
      hint.textContent = message;
      toggle.textContent = action;
      panel.classList.toggle("coaching", active);
      pause.classList.toggle("tutorTarget", !!resume);
      gears.forEach(button => {
        const wanted = targets && targets[button.dataset.eng] === Number(button.dataset.v);
        button.classList.toggle("tutorTarget", !!wanted);
      });
    }

    function leave() {
      active = false;
      run = null;
      scenario.removeAttribute("data-guided");
      show("First berth", "Start a short, aligned approach with pauses for gear changes.", "Guide me");
    }
    function start() {
      scenario.value = "1";
      scenario.setAttribute("data-guided", "");
      scenario.dispatchEvent(new Event("change", { bubbles: true }));
      active = true;
      run = null;
      toggle.focus({ preventScroll: true });
    }
    leave();
    toggle.addEventListener("click", () => {
      if (!active) start();
      else leave();
    });
    scenario.addEventListener("change", () => {
      if (scenario.value !== "1") leave();
    }, true);
    find("#wind").addEventListener("input", leave);

    // Distances are model coordinates, not measurements for use on the water.
    // In neutral, surge decays at 0.9/s. Estimate the remaining coast only
    // for the windless, straight approach, never for scoring or steering.
    function checkpoint(s) {
      const gap = s.y - berth.quay - berth.L / 2;
      // Start 26 units clear of the dock. Cut thrust below the simulator's
      // 2.5 kn warning, leaving headroom for the next frame (up to 50 ms).
      if (step === 0) return s.u <= -15.5;
      if (step === 1) return gap <= 14;
      if (step === 2) return gap + s.u / 0.9 >= 5.5;
      return false;
    }

    function update(s) {
      if (!active) return;
      if (s.mode !== 1 || s.wind) return leave();
      if (run !== s) {
        run = s;
        step = 0;
        waiting = true;
      }
      if (s.replaying) {
        show("Replay", "Watch how the boat kept moving in Neutral. End replay to return.", "End guide");
        return;
      }
      if (s.done) {
        show("Berth complete", s.bumps ? "Try again without contact." :
          "You stopped clear of the dock. End the guide, then choose Start again to try without hints.", "End guide");
        return;
      }
      if (s.bumps || Math.abs(s.x - berth.x) > 9 || Math.abs(s.th - Math.PI) > 0.08) {
        if (!s.paused) pause.click();
        show("Off course", "Unequal thrust turns the boat. Choose Start again to retry, or end the guide to practise freely.", "End guide");
        return;
      }
      if (!waiting && checkpoint(s)) {
        step++;
        waiting = true;
      }
      const lesson = steps[step];
      const desired = lesson.gear;
      const port = s.p !== desired, starboard = s.s !== desired;
      if ((waiting || port || starboard) && !s.paused) pause.click();
      // The normal Pause button can still be disabled for a few frames
      // immediately after resetting a finished run or a replay.
      if (waiting && !s.paused) return;
      waiting = false;
      const speed = s.paused && step > 0 ? " · " + (Math.abs(s.u) / 7).toFixed(1) + " kn" : "";
      const label = (step + 1) + " / 4 · " + lesson.name + speed;
      if (port || starboard) {
        const which = port && starboard ? "both engines" : port ? "Port" : "Starboard";
        const targets = {};
        if (port) targets.p = desired;
        if (starboard) targets.s = desired;
        show(label, "Set " + which + " to " + gearNames[desired + 1] + ". " + lesson.why, "End guide", targets);
      } else if (s.paused) {
        show(label, "Both set. Press Resume. " + lesson.watch, "End guide", null, true);
      } else {
        show(label, lesson.watch, "End guide");
      }
    }
    return { update };
  }
  window.SimGuide = { mount };
})();
