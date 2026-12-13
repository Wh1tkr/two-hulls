/* Chapter positions are device-only study aids, not course credit. */
window.createVideoSchool = function ({panel, esc, readAid, remember}) {
  const chapters = window.FILM_CHAPTERS || [];
  const movieId = c => c.movie || "skipper-essentials";
  const poster = c => movieId(c) === "skipper-essentials" ? "videos/poster.webp" : "videos/" + movieId(c) + ".webp";
  const clock = seconds => {
    const t = Math.max(0, Math.round(seconds));
    return Math.floor(t / 60) + ":" + String(t % 60).padStart(2, "0");
  };
  const key = c => "film." + (movieId(c) === "skipper-essentials" ? "" : movieId(c) + ".") + c.id;
  function resume(c) {
    const pos = Number(readAid(key(c), 0));
    return pos > 0 && pos < c.end - c.start - .25 ? pos : 0;
  }
  function label(c) {
    const t = resume(c);
    return (t ? "Resume at " + clock(t) + " of " : "Watch video · ") + clock(c.end - c.start);
  }
  function button(index) {
    const c = chapters[+index];
    if (!c) return "";
    const img = window.PHOTOS?.[c.id]?.src || poster(c);
    return `<button class="filmLaunch" type="button" data-act="watchFilm" data-id="${+index}" aria-haspopup="dialog">
      <span class="filmThumb" aria-hidden="true"><img loading="lazy" src="${esc(img)}" alt=""></span>
      <span><small>${label(c)}</small><strong>${esc(c.title)}</strong></span>
    </button>`;
  }
  let dispose;
  function open(index, preferences = {}) {
    if (!chapters.length) return;
    if (dispose) dispose();
    let i = chapters[+index] ? +index : 0, c = chapters[i];
    const source = movieId(c), base = "videos/" + source, movie = base + ".mp4";
    const rates = [.5, .75, 1, 1.25, 1.5, 1.75, 2];
    panel(source === "harbour-skills" ? "Harbour skills" : source === "decisions-skills" ? "On the water" : "Skipper essentials", `
      <div class="filmSchool">
        <div class="filmMain">
          <video controls playsinline preload="metadata" poster="${esc(window.PHOTOS?.[c.id]?.src || poster(c))}">
            <track kind="captions" srclang="en" label="English" src="${esc(base)}.vtt" default>
          </video>
          <div class="filmError" role="alert" hidden>
            <p>Video unavailable. Check your connection and try again, or read this chapter below.</p>
            <button type="button" class="btn" data-film="retry">Try again</button>
          </div>
          <div class="filmControls">
            <button type="button" class="btn sm" data-film="cc" aria-pressed="true">Captions</button>
            <label>Speed <select aria-label="Playback speed" class="filmRate">${rates.map(r=>`<option value="${r}">${r}×</option>`).join("")}</select></label>
          </div>
          <p class="filmCaptionMsg" role="status"></p>
        </div>
        <div class="filmStudy">
          <label class="lab" for="filmPicker"></label>
          <select id="filmPicker" aria-label="Choose a chapter">${chapters.map((ch,j)=>`<option value="${j}">${j+1}. ${esc(ch.title)}</option>`).join("")}</select>
          <p class="filmStatus" role="status"></p>
          <div class="filmSteps" role="group" aria-label="Jump to a demonstration step" hidden></div>
          <details class="filmCheck"><summary>Quick check</summary><div></div></details>
          <div class="filmActions">
            <button type="button" class="btn go" data-film="next">Next chapter</button>
            <button type="button" class="btn" data-film="replay">Replay</button>
          </div>
          <details class="filmText"><summary>Chapter transcript</summary><div></div></details>
          <button type="button" class="link" data-act="jump">Read the lesson</button>
        </div>
      </div>`, true);
    const root = document.querySelector("#panelBody .filmSchool");
    const dialog = root.closest("dialog");
    const get = sel => root.querySelector(sel);
    const video = get("video"), picker = get("#filmPicker"), rate = get(".filmRate");
    const cc = get('[data-film="cc"]'), track = get("track"), text = get(".filmText");
    const check = get(".filmCheck"), status = get(".filmStatus"), error = get(".filmError");
    let pending = c.start + resume(c), finished = false, closed = false;
    let timer, lastSave = -1;
    function save(force) {
      if (closed || pending !== null || finished || video.seeking || video.error) return;
      const offset = video.currentTime - c.start;
      if (offset < 0 || offset >= c.end - c.start) return;
      if (force || Math.abs(lastSave - offset) >= 2) {
        lastSave = offset;
        remember(key(c), Math.floor(offset));
      }
    }
    function render() {
      picker.value = i;
      const steps = get(".filmSteps");
      steps.hidden = !c.steps;
      steps.innerHTML = (c.steps || []).map(([offset,name], j) =>
        `<button class="btn sm" type="button" data-step="${j}"><span>${clock(offset)}</span> ${esc(name)}</button>`).join("");
      get('label[for="filmPicker"]').textContent = "Chapter " + (i+1) + " of " + chapters.length + " · " + clock(c.end - c.start);
      video.setAttribute("aria-label", c.title);
      text.querySelector("div").innerHTML = c.lines.map(s=>`<p>${esc(s)}</p>`).join("");
      get('[data-act="jump"]').dataset.id = c.id;
      get('[data-film="next"]').hidden = i === chapters.length - 1;
      check.open = false;
      const order = c.options.map((_, n)=>n);
      for (let n=order.length-1; n>0; n--) {
        const k = Math.floor(Math.random()*(n+1));
        [order[n], order[k]] = [order[k], order[n]];
      }
      check.querySelector("div").innerHTML = `<p id="filmQuestion">${esc(c.question)}</p>
        <div role="group" aria-labelledby="filmQuestion">${order.map(n=>`<button type="button" class="btn" data-option="${n}">${esc(c.options[n])}</button>`).join("")}</div>
        <p class="filmFeedback" role="status"></p>`;
      status.textContent = "";
      lastSave = -1;
      finished = false;
    }
    function finish() {
      if (finished || closed) return;
      finished = true;
      clearTimeout(timer);
      video.pause();
      remember(key(c), 0);
      status.textContent = "Chapter complete. Try the quick check.";
      check.open = true;
    }
    function tick() {
      clearTimeout(timer);
      if (closed || video.seeking || pending !== null || finished || video.error) return;
      const left = c.end - video.currentTime;
      if (left <= .035 || video.ended) return finish();
      save(false);
      if (!video.paused && video.playbackRate > 0) timer = setTimeout(tick, Math.max(35, left * 1000 / video.playbackRate));
    }
    function play() {
      video.play().catch(err=>{
        if (closed || err.name === "AbortError" || video.error) return;
        status.textContent = "Press play on the video to start.";
      });
    }
    // Some static hosts return the entire file to a range request. In that
    // case Chromium reports a zero-length seekable range even during playback.
    let objectURL, fetching;
    function seek() {
      if (closed || !video.readyState || pending === null) return;
      if (!objectURL && pending > 0 && video.seekable.length && !video.seekable.end(0)) {
        if (fetching) return;
        video.pause();
        status.textContent = "Loading video for chapter playback…";
        fetching = new AbortController();
        fetch(movie, {signal:fetching.signal}).then(r=>{
          if (!r.ok) throw Error("Unavailable");
          return r.blob();
        }).then(blob=>{
          if (closed) return;
          objectURL = URL.createObjectURL(blob);
          status.textContent = "";
          video.defaultPlaybackRate = +rate.value;
          video.src = objectURL;
          play();
        }).catch(()=>{
          if (!closed) video.dispatchEvent(new Event("error"));
        }).finally(()=>{ fetching = null; });
        return;
      }
      video.currentTime = pending;
      pending = null;
    }
    function select(n, offset = resume(chapters[n])) {
      if (closed) return;
      // Replacing the media element isolates pending loads, blob URLs and caption tracks.
      if (movieId(chapters[n]) !== source) {
        open(n, {speed:+rate.value, captions:cc.disabled ? undefined : track.track.mode === "showing"});
        document.querySelector("#filmPicker").focus({preventScroll:true});
        return;
      }
      save(true);
      i = n;
      c = chapters[i];
      pending = c.start + offset;
      render();
      dialog.scrollTop = 0;
      if (!error.hidden) return;
      seek();
      if (!fetching) play();
    }
    video.addEventListener("loadedmetadata", seek);
    video.addEventListener("seeked", () => {
      if (closed || pending !== null) return;
      const t = video.currentTime;
      // Scrubbing the native timeline can change chapters in either direction.
      const n = chapters.findIndex(ch => movieId(ch) === source && t >= ch.start && t < ch.end);
      if (n >= 0 && (n !== i || finished)) {
        i = n; c = chapters[n]; render();
      }
      tick();
    });
    video.addEventListener("play", () => {
      if (finished && !video.seeking) select(i < chapters.length-1 ? i+1 : i);
    });
    video.addEventListener("pause", ()=>{ clearTimeout(timer); save(true); });
    video.addEventListener("timeupdate", tick);
    video.addEventListener("playing", tick);
    video.addEventListener("ended", finish);
    video.addEventListener("error", () => {
      if (closed) return;
      error.hidden = false;
      video.hidden = get(".filmControls").hidden = get('[data-film="replay"]').hidden = true;
      text.open = true;
    });
    picker.onchange = ()=>select(+picker.value);
    rate.onchange = ()=>{ video.playbackRate = +rate.value; };
    video.onratechange = ()=> {
      if (closed) return;
      if (rates.includes(video.playbackRate)) {
        rate.value = video.playbackRate;
        remember("filmRate", video.playbackRate);
      }
      tick();
    };
    function captions(show) {
      track.track.mode = show ? "showing" : "disabled";
      cc.setAttribute("aria-pressed", String(show));
    }
    track.onerror = ()=> {
      cc.disabled = true;
      get(".filmCaptionMsg").textContent = "Captions unavailable. Open the chapter transcript to follow along.";
    };
    captions(preferences.captions ?? readAid("filmCC", true));
    video.textTracks.onchange = ()=> {
      if (closed || cc.disabled) return;
      const showing = track.track.mode === "showing";
      cc.setAttribute("aria-pressed", String(showing));
      remember("filmCC", showing);
    };
    function load() {
      error.hidden = true;
      video.hidden = get(".filmControls").hidden = get('[data-film="replay"]').hidden = false;
      const speed = +rate.value || preferences.speed || readAid("filmRate", 1);
      video.defaultPlaybackRate = rates.includes(speed) ? speed : 1;
      rate.value = video.defaultPlaybackRate;
      video.src = objectURL || movie;
      play();
    }
    root.addEventListener("click", e => {
      const b = e.target.closest("button");
      if (!b) return;
      if (b.dataset.step !== undefined && c.steps) {
        select(i, c.steps[+b.dataset.step][0]);
        video.focus({preventScroll:true});
        return;
      }
      switch (b.dataset.film) {
        case "cc": captions(track.track.mode !== "showing"); break;
        case "next": if (i+1 < chapters.length) select(i+1); break;
        case "replay": select(i, 0); break;
        case "retry":
          pending = c.start + resume(c);
          finished = false;
          status.textContent = "";
          if (objectURL) URL.revokeObjectURL(objectURL);
          objectURL = null;
          load();
          break;
      }
      if (b.dataset.option !== undefined) {
        const right = +b.dataset.option === c.correct;
        check.querySelectorAll("button").forEach(el=>el.removeAttribute("data-result"));
        b.dataset.result = right ? "right" : "wrong";
        get(".filmFeedback").textContent = (right ? "Correct. " : "Not quite. ") + c.why;
      }
    });
    const observer = new MutationObserver(()=>{ if (!root.isConnected || !dialog.open) dispose(); });
    observer.observe(root.parentElement, {childList:true});
    observer.observe(dialog, {attributes:true, attributeFilter:["open"]});
    const onHide = ()=>save(true);
    window.addEventListener("pagehide", onHide);
    dispose = function () {
      observer.disconnect();
      window.removeEventListener("pagehide", onHide);
      clearTimeout(timer);
      save(true);
      closed = true;
      video.pause();
      video.removeAttribute("src");
      video.load();
      if (fetching) fetching.abort();
      if (objectURL) URL.revokeObjectURL(objectURL);
      document.querySelectorAll(".filmLaunch").forEach(el=>{
        const ch = chapters[+el.dataset.id];
        if (ch) el.querySelector("small").textContent = label(ch);
      });
      dispose = null;
    };
    render();
    rate.value = preferences.speed || readAid("filmRate", 1);
    load();
  }
  return {open, button};
};
