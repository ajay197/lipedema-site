/* ═══════════════════════════════════════════════════════════════
   TIME MACHINE ENGINE
   Dated cards stacked in fog. Scroll moves the camera through them:
   the front card rushes toward you and fades past; the next arrives
   from the haze. A rail of dates lets visitors jump in time.
═══════════════════════════════════════════════════════════════ */
(function () {
  const track = document.getElementById("track");
  const stage = document.getElementById("stage");
  const cards = [...stage.querySelectorAll(".card")];
  const N = cards.length;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ── tuning ──
  const HOLD = 0.42;          // fraction of each card's scroll segment where it sits still at the front
  const SEG_VH = 1.05;        // viewport heights of scroll per card
  const GAP = 760;            // px of depth between cards
  const PASS_FADE = 0.42;     // how far (in cards) the front card travels toward you before it's gone
  const DEPTH_SHOW = 4.2;     // how many cards deep you can see into the fog

  // ── today's date on the "today" stamps ──
  const now = new Date();
  const pad = (n) => String(n).padStart(2, "0");
  document.querySelectorAll("[data-stamp-today]").forEach((s) => (s.textContent = `'${String(now.getFullYear()).slice(2)} ${pad(now.getMonth() + 1)} ${pad(now.getDate())}`));
  cards[0].dataset.year = now.getFullYear();
  document.getElementById("yr").textContent = now.getFullYear();

  // ── images: load generated photos if present, otherwise show placeholder art ──
  cards.forEach((c) => {
    c.querySelectorAll(".photo[data-img]").forEach((ph) => {
      const base = ph.dataset.img;
      let tries = 0;
      ph.classList.add("ph");
      const load = () => {
        const src = tries ? `${base}?retry=${tries}` : base, img = new Image();
        img.onload = () => { ph.style.backgroundImage = `url("${src}")`; ph.classList.remove("ph"); };
        img.onerror = () => { if (++tries <= 2) setTimeout(load, 900 * tries); };   // a dropped request shouldn't leave a blank card
        img.src = src;
      };
      load();
    });
    c.querySelectorAll("video.photo[data-video]").forEach((v) => {
      v.style.display = "none";
      if (reduce) return;                               // reduced motion: keep the still photo, no looping background video
      fetch(v.dataset.video, { method: "HEAD" }).then((r) => {
        if (!r.ok) return;
        v.src = v.dataset.video; v.style.display = "";
        v.style.objectFit = "cover"; v.style.width = "100%"; v.style.height = "100%";
        if (c._vis) v.play().catch(() => {});        // otherwise setVis() starts it when the card comes on screen
      }).catch(() => {});
    });
  });
  const fogVideo = document.getElementById("fogVideo");
  if (fogVideo && !reduce) {
    fetch(fogVideo.dataset.src, { method: "HEAD" }).then((r) => { if (r.ok) { fogVideo.src = fogVideo.dataset.src; fogVideo.play().catch(() => {}); } else fogVideo.remove(); }).catch(() => fogVideo.remove());
  }

  // ── per-card scatter (deterministic) so the stack reads as loose prints ──
  const seeds = cards.map((_, i) => ({
    x: [-1, 0.8, -0.55, 1, -0.9, 0.45, -0.3, 0.95, -1, 0.6, -0.7, 0.85, -0.5, 1, -0.85, 0.5, -0.6, 0][i % 18],
    y: [0.6, -0.5, 0.9, -0.8, 0.4, -0.9, 0.7, -0.3, 0.8, -0.6, 0.5, -0.9, 0.6, -0.4, 0.9, -0.7, 0.3, 0][i % 18],
    r: [-3.5, 2.8, -1.8, 3.6, -2.6, 1.6, -3.2, 2.2, -1.4, 3, -2.2, 1.8, -3, 2.6, -1.6, 3.2, -2, 0][i % 18],
  }));

  // ── layout ──
  let S = innerHeight * SEG_VH, trackTop = 0, vw = innerWidth;
  function layout() {
    S = innerHeight * SEG_VH;
    vw = innerWidth;
    track.style.height = (N - 1) * S + innerHeight + S * HOLD + "px";
    trackTop = track.getBoundingClientRect().top + scrollY;
    sizeWarp();
  }
  const holdCenter = (i) => trackTop + i * S + (i === 0 ? 0 : S * HOLD * 0.5);

  // scroll → target progress (in card units), with a hold plateau per card
  const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  function targetP() {
    const s = scrollY - trackTop;
    if (s <= 0) return 0;
    const u = s / S, i = Math.floor(u), t = u - i;
    if (i >= N - 1) return N - 1;
    const f = t < HOLD ? 0 : ease((t - HOLD) / (1 - HOLD));
    return i + f;
  }

  // ── rail ──
  const rail = document.getElementById("rail");
  const railProg = document.getElementById("railProg");
  const ticks = cards.map((c, i) => {
    const b = document.createElement("button");
    b.type = "button"; b.className = "tick";
    if (i > 0 && c.dataset.act !== cards[i - 1].dataset.act) b.classList.add("gap");
    const d = c.dataset.date || "";
    b.innerHTML = `<span class="l">${c.dataset.label}</span><span class="d">${/^\d{4}$/.test(d) ? d : d.toUpperCase()}</span><span class="m"></span>`;
    b.setAttribute("aria-label", `Travel to ${d}: ${c.dataset.label}`);
    b.addEventListener("click", () => travelTo(i));
    rail.appendChild(b);
    return b;
  });
  let travelling = false, travelTimer;
  function travelTo(i) {
    travelling = true;
    clearTimeout(travelTimer);
    window.scrollTo({ top: holdCenter(i), behavior: reduce ? "auto" : "smooth" });
    travelTimer = setTimeout(() => (travelling = false), 1600);
  }

  // ── readout ──
  const readAct = document.getElementById("readAct");
  const readYr = document.getElementById("readYr");
  const readPlace = document.getElementById("readPlace");
  const ACTS = {
    rewind: ['<span class="ic">◀◀</span><span>Rewind</span>'],
    record: ['<span class="ic">▶</span><span>The record</span>'],
    today: ['<span class="ic">●</span><span>You, today</span>'],
    forward: ['<span class="ic">▶▶</span><span>Fast-forward</span>'],
  };
  let lastYr = "", lastAct = "", lastPlace = "", lastActive = -1;
  function updateHUD(p) {
    p = Math.max(0, Math.min(N - 1, p));
    const a = Math.floor(p), b = Math.min(N - 1, a + 1), f = p - a;
    const ya = +cards[a].dataset.year, yb = +cards[b].dataset.year;
    const near = Math.round(p);
    let yr;
    if (ya && yb && f > 0.001) yr = String(Math.round(ya + (yb - ya) * f));
    else yr = cards[near].dataset.year || cards[near].dataset.date.toUpperCase();
    if (yr !== lastYr) { readYr.textContent = yr; lastYr = yr; }
    const act = cards[near].dataset.act;
    if (act !== lastAct) { readAct.innerHTML = ACTS[act][0]; lastAct = act; }
    const place = cards[near].dataset.place || "";
    if (place !== lastPlace) { readPlace.textContent = place; lastPlace = place; }
    if (near !== lastActive) {
      ticks.forEach((t, i) => t.classList.toggle("on", i === near));
      lastActive = near;
    }
    const first = ticks[0], last = ticks[N - 1];
    const span = last.offsetTop - first.offsetTop;
    railProg.style.top = first.offsetTop + first.offsetHeight / 2 + "px";
    railProg.style.height = (span * (p / (N - 1))) + "px";
  }

  // ── card transforms ──
  function render(p) {
    const spread = Math.min(vw * 0.085, 120);
    for (let i = 0; i < N; i++) {
      const c = cards[i], d = i - p, s = seeds[i];
      let z, x = 0, y = 0, r = 0, op = 1, veil = 0, blur = 0;
      if (d >= 0) {
        if (d > DEPTH_SHOW + 0.6) { if (c._vis) setVis(c, false); continue; }
        z = -d * GAP;
        const k = Math.min(d, 3);
        x = s.x * spread * k;
        y = s.y * 26 * k - k * 6;
        r = s.r * Math.min(d * 1.4, 1);
        veil = Math.min(0.86, Math.pow(d / DEPTH_SHOW, 0.8) * 0.95);
        op = d > DEPTH_SHOW - 0.6 ? Math.max(0, 1 - (d - (DEPTH_SHOW - 0.6)) / 1.2) : 1;
        blur = d > 0.5 ? Math.min(2.6, (d - 0.5) * 1.1) : 0;
      } else {
        if (d < -PASS_FADE - 0.05) { if (c._vis) setVis(c, false); continue; }
        z = -d * GAP * 1.25;
        op = Math.max(0, 1 + d / PASS_FADE);
        op = op * op;
        blur = Math.min(6, -d * 10);
      }
      if (!c._vis) setVis(c, true);
      c.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, ${z.toFixed(1)}px) rotateZ(${r.toFixed(2)}deg)`;
      c.style.opacity = op.toFixed(3);
      c.style.zIndex = String(1000 - Math.round(d * 10));
      c.style.filter = blur > 0.15 && !reduce ? `blur(${blur.toFixed(1)}px)` : "none";
      c._veil = c._veil || c.querySelector(".veil");
      c._veil.style.opacity = veil.toFixed(3);
      const live = Math.abs(d) < 0.22;
      if (live !== c._live) { c.classList.toggle("live", live); c._live = live; c.setAttribute("aria-hidden", live ? "false" : "true"); }
    }
  }

  // ── warp particles: dust motes that streak when you travel ──
  const cv = document.getElementById("warp");
  const ctx = cv.getContext("2d");
  let cw = 0, ch = 0, dpr = 1;
  const P = [];
  function sizeWarp() {
    dpr = Math.min(devicePixelRatio || 1, 2);
    cw = stage.clientWidth; ch = stage.clientHeight;
    cv.width = cw * dpr; cv.height = ch * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  const PCOUNT = innerWidth < 760 ? 140 : 260;
  for (let i = 0; i < PCOUNT; i++) P.push({ x: (Math.random() * 2 - 1) * 1.6, y: (Math.random() * 2 - 1) * 1.1, z: Math.random() });
  function drawWarp(vel, dt) {
    ctx.clearRect(0, 0, cw, ch);
    const f = Math.min(cw, ch) * 0.5, cx = cw / 2, cy = ch * 0.48;
    const speed = 0.035 + vel * 0.55;          // cards/sec → depth units/sec
    const streak = Math.min(0.25, Math.abs(vel) * 0.06);
    ctx.lineCap = "round";
    for (const p of P) {
      p.z -= speed * dt;
      if (p.z < 0.03) { p.z += 1; p.x = (Math.random() * 2 - 1) * 1.6; p.y = (Math.random() * 2 - 1) * 1.1; }
      if (p.z > 1) { p.z -= 0.97; }
      const sx = cx + (p.x / p.z) * f * 0.35, sy = cy + (p.y / p.z) * f * 0.35;
      if (sx < -50 || sx > cw + 50 || sy < -50 || sy > ch + 50) continue;
      const a = Math.min(1, (1 - p.z) * 1.1) * 0.55;
      const size = (1 - p.z) * 2.2 + 0.3;
      if (streak > 0.01) {
        const z2 = p.z + streak * Math.sign(vel || 1);
        const ex = cx + (p.x / Math.max(0.03, z2)) * f * 0.35, ey = cy + (p.y / Math.max(0.03, z2)) * f * 0.35;
        ctx.strokeStyle = `rgba(255,226,206,${a})`;
        ctx.lineWidth = size;
        ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(ex, ey); ctx.stroke();
      } else {
        ctx.fillStyle = `rgba(255,230,214,${a})`;
        ctx.beginPath(); ctx.arc(sx, sy, size * 0.7, 0, 6.283); ctx.fill();
      }
    }
  }

  // show/hide a card; its videos only play while it is on screen (saves battery, and a video still
  // playing inside a hidden card can keep that card painted over the one in front)
  function setVis(c, on) {
    c.style.visibility = on ? "visible" : "hidden";
    c._vis = on;
    c.querySelectorAll("video[src]").forEach((v) => {
      if (!on) v.pause();
      else if (!document.documentElement.classList.contains("film-open")) v.play().catch(() => {});
    });
  }

  // ── HUD visibility (hide once past the tunnel) ──
  const readout = document.getElementById("readout");
  const mcta = document.getElementById("mcta");
  const assess = document.getElementById("assess");
  function hudVis() {
    const end = trackTop + track.offsetHeight - innerHeight * 0.6;
    const past = scrollY > end;
    readout.classList.toggle("hud-hidden", past);
    rail.classList.toggle("hud-hidden", past);
    const aTop = assess.getBoundingClientRect().top;
    mcta.classList.toggle("hide", aTop < innerHeight * 0.9 || scrollY < innerHeight * 0.3);
  }

  // ── gentle snap: when the visitor stops mid-transition, settle on the nearest card ──
  let idle;
  function onScroll() {
    hudVis();
    clearTimeout(idle);
    if (travelling || reduce) return;
    idle = setTimeout(() => {
      const s = scrollY - trackTop;
      if (s < 0 || s > (N - 1) * S) return;
      const u = s / S, i = Math.floor(u), t = u - i;
      if (t > HOLD && t < 0.985) {
        const target = t > HOLD + (1 - HOLD) * 0.5 ? i + 1 : i;
        travelling = true;
        window.scrollTo({ top: holdCenter(target), behavior: "smooth" });
        clearTimeout(travelTimer);
        travelTimer = setTimeout(() => (travelling = false), 900);
      }
    }, 170);
  }
  addEventListener("scroll", onScroll, { passive: true });

  // keyboard travel
  addEventListener("keydown", (e) => {
    if (e.defaultPrevented || e.target.closest("input, select, textarea, #qstage")) return;
    if (e.key === " " && e.target.closest("button, a, [tabindex], [role=button]")) return;   // space presses a focused control
    const s = scrollY - trackTop;
    if (s < -10 || s > (N - 1) * S + 10) return;
    const cur = Math.round(targetP());
    if (["ArrowDown", "PageDown", " "].includes(e.key) && cur < N - 1) { e.preventDefault(); travelTo(cur + 1); }
    if (["ArrowUp", "PageUp"].includes(e.key) && cur > 0) { e.preventDefault(); travelTo(cur - 1); }
  });

  // FAQ flips
  document.querySelectorAll(".flip").forEach((f) => {
    const b = f.querySelector(".front");
    if (b) { b.type = "button"; b.setAttribute("aria-expanded", "false"); }
    f.addEventListener("click", () => { const on = f.classList.toggle("on"); if (b) b.setAttribute("aria-expanded", on); });
  });

  // form CTAs
  document.querySelectorAll("[data-goto-form]").forEach((a) => a.addEventListener("click", (e) => {
    e.preventDefault();
    travelling = true;
    clearTimeout(travelTimer);
    assess.scrollIntoView({ behavior: reduce ? "auto" : "smooth" });
    travelTimer = setTimeout(() => (travelling = false), 2500);
  }));

  // ── loop ──
  let cur = 0, prevCur = 0, last = performance.now(), vel = 0;
  function frame(t) {
    const dt = Math.min(0.1, (t - last) / 1000); last = t;
    const tgt = targetP();
    cur += (tgt - cur) * (1 - Math.exp(-dt * 10));
    if (Math.abs(tgt - cur) < 0.0004) cur = tgt;
    const v = dt > 0 ? (cur - prevCur) / dt : 0;
    vel += (v - vel) * (1 - Math.exp(-dt * 8));
    prevCur = cur;
    render(cur);
    updateHUD(cur);
    if (!reduce) drawWarp(vel, dt);
    requestAnimationFrame(frame);
  }

  // ── fit: if a card's text is taller than its print (short screens, browser zoom), scale that card's text down ──
  // measured top-anchored, because bottom-anchored text (phone story cards) overflows upwards where scrollHeight can't see it;
  // stage tiles clip their own text, so they're checked too
  function overflows(ct) {
    if (ct.scrollHeight > ct.clientHeight + 1) return true;                     // content taller than the card
    if (ct.scrollWidth > ct.clientWidth + 1) return true;                       // e.g. a table wider than the card
    const r = ct.getBoundingClientRect();
    for (const k of ct.children) {                                            // any block poking out the top or bottom
      if (!k.offsetParent) continue;
      const b = k.getBoundingClientRect();
      if (b.height && (b.top < r.top - 1 || b.bottom > r.bottom + 1)) return true;
    }
    return [...ct.querySelectorAll(".stage-t")].some((t) => t.scrollHeight > t.clientHeight + 2);
  }
  function fitCards() {
    const minZ = innerHeight < 500 ? 0.5 : 0.62;
    cards.forEach((c) => {
      const ct = c.querySelector(".print > .content");
      if (!ct) return;
      const tf = c.style.transform;
      c.style.transform = "none";                                               // measure flat, not tilted in 3D
      const deco = [...ct.querySelectorAll(".figure3d")];                      // the swaying 3D figure is absolute and decorative:
      deco.forEach((d) => (d.style.display = "none"));                          // leave it out of the measurement
      let z = 1;
      ct.style.zoom = "";
      while (overflows(ct) && z > minZ) { z -= 0.04; ct.style.zoom = z.toFixed(2); }
      deco.forEach((d) => (d.style.display = ""));
      c.style.transform = tf;
    });
  }
  // ── fit the rail: if any date's label (shown beside the active date) would run into the front card, hide the labels ──
  const railEl = document.getElementById("rail");
  function fitRail() {
    railEl.classList.remove("no-labels");
    const half = cards[0].offsetWidth / 2, cardRight = innerWidth / 2 + half;
    let hit = false;
    ticks.forEach((t) => {
      const l = t.querySelector(".l");
      if (!l || hit || getComputedStyle(l).display === "none") return;
      const was = t.classList.contains("on");
      t.classList.add("on", "measuring");
      if (l.getBoundingClientRect().left < cardRight + 10) hit = true;
      t.classList.remove("measuring");
      if (!was) t.classList.remove("on");
    });
    railEl.classList.toggle("no-labels", hit);
  }
  const fitAll = () => { fitCards(); fitRail(); };
  let fitT;
  addEventListener("resize", () => { layout(); clearTimeout(fitT); fitT = setTimeout(fitAll, 120); });
  layout();
  fitAll();
  if (document.fonts) document.fonts.ready.then(fitAll);
  hudVis();
  cur = prevCur = targetP();
  // intro: the stack arrives out of the fog
  if (!reduce && scrollY < 10) cur = prevCur = -1.4;
  requestAnimationFrame(frame);
  window.__tm = { travelTo, get p() { return cur; }, cards };
})();
