/* Device-only retrieval practice. No access to the graded progress record. */
window.createReviewLab = function (helpers) {
  "use strict";
  const { readAid, remember, panel, esc, shuffle, checkRoute, answerArt, moduleReview } = helpers;
  const key = "misses.v1";
  const intervals = [1, 3, 7];
  const bank = new Map(), byQuestion = new Map();
  const lessons = new Map(window.COURSE.modules.flatMap(m => m.lessons.map(l => [l.id, l])));
  function index(source, title, q, lesson, power) {
    // Keep identity through question and choice shuffling, including in practice exams.
    // Edited prompts keep their original storage key so scheduled reviews survive.
    const id = source + ":" + (q.reviewKey || q.q);
    bank.set(id, { id, title, q, lesson, power });
    byQuestion.set(q, id);
  }
  window.COURSE.modules.forEach(m => {
    m.quiz.forEach((q, i) => index(m.id, "Module " + m.n + " · " + m.t, q,
      lessons.get(moduleReview?.[m.id]?.[i]), m.n === 10));
    m.lessons.forEach((l, i) => window.LESSON_QUIZ[l.id].forEach(q =>
      index(l.id, "Lesson " + m.n + "." + (i + 1) + " · " + l.t, q, l, m.n === 10)));
  });

  let temporary = null;
  function load() {
    const saved = temporary || readAid(key, {});
    return Object.fromEntries(Object.entries(saved || {}).filter(([id, a]) =>
      bank.has(id) && a && Number.isInteger(a.step) && a.step >= 0 && a.step <= intervals.length &&
      Number.isSafeInteger(a.due) && a.due >= 0 && a.due <= 8640000000000000));
  }
  function counts(queue = load()) {
    const now = Date.now(), items = Object.values(queue);
    return { due: items.filter(a => a.due <= now).length, total: items.length };
  }
  function badge(n) { return n ? " · " + n + " due" : ""; }
  function button() {
    return '<button class="btn sm" data-act="misses">Missed questions<span data-review-count>' +
      badge(counts().due) + '</span></button>';
  }
  function save(queue) {
    remember(key, queue);
    // The host handles storage errors. Keep the round playable if storage is blocked.
    temporary = JSON.stringify(readAid(key, null)) === JSON.stringify(queue) ? null : queue;
    const n = counts(queue).due;
    document.querySelectorAll("[data-review-count]").forEach(el => { el.textContent = badge(n); });
  }
  function record(q, choice) {
    const id = byQuestion.get(q);
    if (!id || !Number.isInteger(choice) || choice < 0 || choice >= q.a.length) return;
    const queue = load(), a = queue[id], now = Date.now();
    if (choice !== q.c) {
      queue[id] = { step: 0, due: now, wrong: choice };
    } else if (!a || a.due > now) {
      // Rehearsing early must not count as a spaced recall.
      return a;
    } else if (a.step === intervals.length) {
      delete queue[id];
    } else {
      const next = new Date(now);
      next.setDate(next.getDate() + intervals[a.step]);
      queue[id] = { step: a.step + 1, due: next.getTime(), wrong: a.wrong };
    }
    save(queue);
    return queue[id];
  }

  function date(t) {
    return esc(new Date(t).toLocaleString(undefined, { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }));
  }
  function show(title, html) {
    panel(title, html);
    const body = document.getElementById("panelBody");
    body.querySelector("[tabindex]")?.focus({ preventScroll: true });
    return body;
  }
  function open(result) {
    const queue = load(), now = Date.now();
    const all = Object.keys(queue).sort((a, b) => queue[a].due - queue[b].due);
    const due = all.filter(id => queue[id].due <= now);
    const batch = (due.length ? due : all).slice(0, 5);
    const n = batch.length;
    const title = due.length ? due.length + " due now" : n ? "All caught up" :
      result ? "Review finished" : "No missed questions yet";
    let html = '<h3 tabindex="-1">' + title + '</h3>';
    if (result) html += '<p>' + result + '</p>';
    if (!n) {
      html += '<p>Questions you miss in lesson checks, module checks and practice exams appear here.</p>' +
        '<div class="row"><button class="btn go" data-act="review" data-id="5">Practice five questions</button></div>';
    } else {
      const label = (due.length ? "Review " : "Practice early · ") + n + (n === 1 ? " question" : " questions");
      if (!due.length) html += '<p>Next review: ' + date(queue[all[0]].due) + '. An early correct answer keeps that date.</p>';
      html += '<div class="row"><button class="btn go" data-begin>' + label + '</button></div>' +
        '<p class="note">After a correct answer, review again in 1 day, then 3 days, then 7 days. A miss restarts the question.</p>' +
        '<details class="answerArt"><summary>Review schedule · ' + all.length + '</summary><div class="stack">' +
        all.map(id => '<button class="hit" data-single="' + esc(id) + '"><small>' + esc(bank.get(id).title) +
          ' · ' + (queue[id].due <= now ? "Due now" : date(queue[id].due)) + '</small><b>' +
          esc(bank.get(id).q.q) + '</b></button>').join("") + '</div></details>';
    }
    html += '<p class="note">' + (temporary ? "Saved for this session only." : "Saved on this device.") +
      ' Review does not change your check scores.</p>';
    const body = show("Missed questions", html);
    if (n) {
      body.querySelector("[data-begin]").onclick = () => ask(batch);
      body.querySelectorAll("[data-single]").forEach(b => { b.onclick = () => ask([b.dataset.single]); });
    }
  }

  function ask(batch, i = 0, score = 0, firstAttempt = true) {
    if (i === batch.length) return open(score + " of " + i + " correct on the first try this round. Your check scores are unchanged.");
    const { id, q, title, lesson, power } = bank.get(batch[i]);
    const before = load()[id];
    const route = n => checkRoute ? checkRoute("Missed questions", n, batch.length, power) : "";
    const body = show("Review " + (i + 1) + " of " + batch.length, route(i) +
      '<div class="checkDeck practiceCheck"><span class="lab">' + esc(title) + '</span>' +
      '<p tabindex="-1">' + esc(q.q) + '</p>' +
      shuffle(q.a.map((_, j) => j)).map(j => '<button class="opt" data-choice="' + j + '">' +
        esc(q.a[j]) + '</button>').join("") + '<div class="stack" data-response></div></div>');
    const choices = body.querySelectorAll("[data-choice]");
    choices.forEach(b => {
      b.onclick = () => {
        if (b.disabled) return;
        const choice = Number(b.dataset.choice), ok = choice === q.c;
        const after = record(q, choice);
        choices.forEach(option => {
          option.disabled = true;
          if (Number(option.dataset.choice) === q.c) option.classList.add("right");
          else if (option === b) option.classList.add("wrong");
        });
        if (checkRoute) body.querySelector(".checkRoute").outerHTML = route(i + 1);
        const schedule = !ok ? "Due again now." : after ? "Next review: " + date(after.due) + "." : "Spaced review complete.";
        const previous = before && q.a[before.wrong];
        const response = body.querySelector("[data-response]");
        response.innerHTML = '<div class="fb stack" tabindex="-1"><b class="' + (ok ? "r" : "x") + '">' +
          (ok ? "Correct: " : "Correct answer: ") + esc(q.a[q.c]) + '</b><div>' + esc(q.why) + '</div>' +
          (previous && before.wrong !== choice && before.wrong !== q.c ?
            '<div class="note">Last missed answer: ' + esc(previous) + '</div>' : "") +
          '<strong>' + schedule + '</strong></div><div class="row"><button class="btn go" data-continue>' +
          (i + 1 === batch.length ? "See results" : "Next question") + '</button>' +
          (!ok ? '<button class="btn" data-retry>Try again</button>' : "") + '</div>' +
          (lesson ? (answerArt ? answerArt(lesson.id) : "") + '<button class="hit" data-act="jump" data-id="' +
            esc(lesson.id) + '">Read lesson · ' + esc(lesson.t) + '</button>' : "");
        response.querySelector("[data-continue]").onclick = () => ask(batch, i + 1, score + Number(firstAttempt && ok));
        if (!ok) response.querySelector("[data-retry]").onclick = () => ask(batch, i, score, false);
        const feedback = response.querySelector(".fb");
        feedback.focus({ preventScroll: true });
        feedback.scrollIntoView({ block: "nearest" });
      };
    });
  }
  return { button, counts, record, open: () => open() };
};
