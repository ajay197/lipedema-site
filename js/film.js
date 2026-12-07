/* ═══════════════════════════════════════════════════════════════
   STORY FILM
   The hero's "Watch her story" button opens a full-screen player for
   assets/video/story.mp4 (the stitched Flow scenes). Educational
   captions come from assets/video/story.vtt and are drawn in our own
   type; the film ends on a self-check / call screen.
   The button only appears once story.mp4 exists.
═══════════════════════════════════════════════════════════════ */
(function () {
  const SRC = "assets/video/story.mp4";
  const film = document.getElementById("film");
  const v = document.getElementById("filmVideo");
  const btns = document.querySelectorAll("[data-film]");
  if (!film || !v || !btns.length) return;
  const cap = document.getElementById("filmCap");
  const prog = document.getElementById("filmProg");
  const playB = document.getElementById("filmPlay");
  const muteB = document.getElementById("filmMute");
  const end = document.getElementById("filmEnd");
  let lastFocus = null;

  fetch(SRC, { method: "HEAD" }).then((r) => {
    if (!r.ok) return;
    btns.forEach((b) => (b.hidden = false));
    v.addEventListener("loadedmetadata", () => {
      const s = Math.round(v.duration);
      document.querySelectorAll("[data-film] .dur").forEach((d) => (d.textContent = `· ${s}s`));
    }, { once: true });
    v.preload = "metadata";
    v.src = SRC;
  }).catch(() => {});

  // captions: read the VTT cues ourselves so they match the page's type
  const track = v.textTracks && v.textTracks[0];
  if (track) {
    track.mode = "hidden";
    track.addEventListener("cuechange", () => {
      cap.textContent = "";
      const c = track.activeCues && track.activeCues[0];
      if (!c) { cap.classList.remove("on"); return; }
      cap.appendChild(c.getCueAsHTML());
      cap.classList.remove("on"); void cap.offsetWidth; cap.classList.add("on");
    });
  }

  const hero = document.getElementById("heroVideo");   // the silent background copy on the first card
  function open() {
    lastFocus = document.activeElement;
    if (hero) hero.pause();
    film.hidden = false;
    document.documentElement.classList.add("film-open");
    requestAnimationFrame(() => film.classList.add("in"));
    end.hidden = true;
    v.currentTime = 0;
    v.muted = false;
    v.play().catch(() => { v.muted = true; v.play().catch(() => {}); });
    sync();
    playB.focus();
    if (window.dataLayer) dataLayer.push({ event: "story_video_open" });
  }
  function close() {
    if (film.hidden) return;
    v.pause();
    film.classList.remove("in");
    document.documentElement.classList.remove("film-open");
    setTimeout(() => (film.hidden = true), 450);
    const heroCard = hero && hero.closest(".card");
    if (hero && hero.src && heroCard && heroCard._vis !== false) hero.play().catch(() => {});
    if (lastFocus) lastFocus.focus({ preventScroll: true });
  }
  function sync() {
    playB.textContent = v.paused ? "▶" : "❚❚";
    playB.setAttribute("aria-label", v.paused ? "Play" : "Pause");
    muteB.textContent = v.muted ? "🔇" : "🔊";
    muteB.setAttribute("aria-label", v.muted ? "Unmute" : "Mute");
  }

  btns.forEach((b) => b.addEventListener("click", open));
  // capture phase, so the film closes before a CTA inside it scrolls to the form
  film.addEventListener("click", (e) => { if (e.target.closest("[data-film-close]")) close(); }, true);
  playB.addEventListener("click", () => { v.paused ? v.play() : v.pause(); });
  muteB.addEventListener("click", () => { v.muted = !v.muted; sync(); });
  document.getElementById("filmReplay").addEventListener("click", () => { end.hidden = true; v.currentTime = 0; v.play(); });
  v.addEventListener("click", () => { v.paused ? v.play() : v.pause(); });
  v.addEventListener("play", sync);
  v.addEventListener("pause", sync);
  v.addEventListener("volumechange", sync);
  v.addEventListener("timeupdate", () => { if (v.duration) prog.style.width = (v.currentTime / v.duration) * 100 + "%"; });
  v.addEventListener("ended", () => {
    end.hidden = false;
    cap.classList.remove("on");
    if (window.dataLayer) dataLayer.push({ event: "story_video_complete" });
  });

  // while open: Esc closes, space toggles, and the time machine's own keys are blocked
  addEventListener("keydown", (e) => {
    if (film.hidden) return;
    if (e.key === "Escape") { e.preventDefault(); close(); }
    else if (e.key === " " && !e.target.closest("a, button")) { e.preventDefault(); v.paused ? v.play() : v.pause(); }
    else if (e.key === "Tab") {                     // keep focus inside the dialog
      const f = [...film.querySelectorAll("button, a[href]")].filter((x) => x.offsetParent);
      if (!f.length) return;
      const i = f.indexOf(document.activeElement);
      if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
    }
    e.stopImmediatePropagation();
  }, true);
})();
