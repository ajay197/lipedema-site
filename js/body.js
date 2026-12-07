/* ═══════════════════════════════════════════════════════════════
   Body silhouette (lipedema distribution) · body map · types · stages
   Pure SVG, generated from one symmetric point list.
═══════════════════════════════════════════════════════════════ */
(function () {
  const NS = "http://www.w3.org/2000/svg";
  const W = 240, CX = 120;

  // Right half outline, from the neck clockwise to the crotch.
  // Lipedema proportions: slim torso, full hips/thighs/upper arms, abrupt ankle "cuff", slim feet & hands.
  const R = [
    [128, 72], [131, 88], [150, 96], [166, 106],
    [176, 124], [183, 150], [187, 176], [188, 198],      // full upper arm
    [191, 222], [194, 246], [196, 262],                  // forearm
    [202, 278], [205, 296], [200, 309], [194, 306], [190, 292], [186, 278], [184, 264], // slim hand
    [180, 242], [175, 220], [170, 199],                  // inner forearm
    [165, 176], [158, 152], [150, 132],                  // inner upper arm -> armpit
    [146, 152], [141, 176], [137, 200], [143, 222],      // slim waist
    [157, 244], [168, 270], [173, 296],                  // wide hips
    [171, 324], [165, 352], [156, 378],                  // outer thigh -> knee
    [158, 402], [157, 428], [151, 454], [141, 474],      // full calf, abrupt ankle
    [139, 484], [144, 497], [148, 507], [143, 513], [127, 513], [124, 500], [124, 482], // slim foot
    [128, 458], [131, 430], [131, 404], [129, 388],      // inner calf
    [134, 372], [131, 352], [129, 330], [123, 314],      // inner-knee pad, inner thigh
  ];
  const L = R.map(([x, y]) => [W - x, y]).reverse();
  const PTS = [...R, [CX, 312], ...L];

  function catmull(points) {
    const p = points, n = p.length;
    let d = `M${p[0][0]},${p[0][1]}`;
    for (let i = 0; i < n; i++) {
      const p0 = p[(i - 1 + n) % n], p1 = p[i], p2 = p[(i + 1) % n], p3 = p[(i + 2) % n];
      const t = 0.5 / 3;
      const c1 = [p1[0] + (p2[0] - p0[0]) * t, p1[1] + (p2[1] - p0[1]) * t];
      const c2 = [p2[0] - (p3[0] - p1[0]) * t, p2[1] - (p3[1] - p1[1]) * t];
      d += ` C${c1[0].toFixed(1)},${c1[1].toFixed(1)} ${c2[0].toFixed(1)},${c2[1].toFixed(1)} ${p2[0]},${p2[1]}`;
    }
    return d + "Z";
  }
  const BODY = catmull(PTS);
  const HEAD = "M120,19 C134,19 143,31 143,46 C143,62 133,73 120,73 C107,73 97,62 97,46 C97,31 106,19 120,19Z";

  let uid = 0;
  function svgEl(tag, attrs, parent) {
    const e = document.createElementNS(NS, tag);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }

  // Base figure: dark glass fill, topographic scan rings, ivory contour.
  function figure(container, opts = {}) {
    const id = "b" + uid++;
    const svg = svgEl("svg", { viewBox: "0 0 240 524", "aria-hidden": opts.hidden ? "true" : "false", role: "img" });
    if (opts.label) svgEl("title", {}, svg).textContent = opts.label;
    const defs = svgEl("defs", {}, svg);
    const g1 = svgEl("linearGradient", { id: id + "fill", x1: "0", y1: "0", x2: "1", y2: "1" }, defs);
    svgEl("stop", { offset: "0", "stop-color": "#3a2e38", "stop-opacity": ".9" }, g1);
    svgEl("stop", { offset: "1", "stop-color": "#151017", "stop-opacity": ".9" }, g1);
    const zg = svgEl("radialGradient", { id: id + "zone" }, defs);
    svgEl("stop", { offset: "0", "stop-color": "#ffb08f", "stop-opacity": ".95" }, zg);
    svgEl("stop", { offset: ".6", "stop-color": "#e8a68f", "stop-opacity": ".55" }, zg);
    svgEl("stop", { offset: "1", "stop-color": "#e8a68f", "stop-opacity": "0" }, zg);
    const sg = svgEl("radialGradient", { id: id + "spared" }, defs);
    svg.style.setProperty("--zg", `url(#${id}zone)`);       // ids unique per figure; CSS reads them from here
    svg.style.setProperty("--sg", `url(#${id}spared)`);
    svgEl("stop", { offset: "0", "stop-color": "#8fd3c1", "stop-opacity": ".9" }, sg);
    svgEl("stop", { offset: "1", "stop-color": "#8fd3c1", "stop-opacity": "0" }, sg);
    const cp = svgEl("clipPath", { id: id + "clip" }, defs);
    svgEl("path", { d: BODY }, cp);
    svgEl("path", { d: HEAD }, cp);

    svgEl("path", { d: HEAD, fill: `url(#${id}fill)`, stroke: "rgba(244,238,230,.75)", "stroke-width": "1" }, svg);
    svgEl("path", { d: BODY, fill: `url(#${id}fill)` }, svg);
    const clipped = svgEl("g", { "clip-path": `url(#${id}clip)` }, svg);
    // scan rings (3D hologram feel)
    const rings = svgEl("g", { stroke: "rgba(244,238,230,.10)", fill: "none", "stroke-width": ".6" }, clipped);
    for (let y = 84; y < 520; y += opts.mini ? 14 : 9) svgEl("ellipse", { cx: CX, cy: y, rx: 90, ry: 3.2 }, rings);
    const zones = svgEl("g", {}, clipped);
    svgEl("path", { d: BODY, fill: "none", stroke: "rgba(244,238,230,.8)", "stroke-width": opts.mini ? "1.6" : "1.1", "stroke-linejoin": "round" }, svg);
    container.appendChild(svg);
    return { svg, zones, id };
  }

  // ── BODY MAP ───────────────────────────────────────────────
  const ZONES = [
    { k: "arms", name: "Upper arms", tag: "Common", shapes: [[176, 150, 20, 50], [64, 150, 20, 50]], dot: [178, 150],
      text: "Fat collects symmetrically on the upper arms and can feel soft, tender or painful to pressure. Arm involvement usually appears alongside the legs.",
      tip: "Look for a clear line where the fuller arm meets a slimmer wrist." },
    { k: "fore", name: "Forearms", tag: "Sometimes", shapes: [[186, 228, 15, 32], [54, 228, 15, 32]], dot: [187, 228],
      text: "The forearms are sometimes involved, while the hands are typically spared.",
      tip: "A 'cuff' at the wrist, with fullness above and a slim hand below, is a classic clue." },
    { k: "hips", name: "Hips & buttocks", tag: "Very common", shapes: [[120, 270, 58, 36]], dot: [120, 262],
      text: "Disproportionate fullness through the hips and buttocks, often with a much smaller waist and upper body. Clothing sizes may differ above and below the waist.",
      tip: "Often the first area people notice, frequently around puberty." },
    { k: "thighs", name: "Thighs", tag: "Very common", shapes: [[150, 320, 26, 46], [90, 320, 26, 46]], dot: [152, 318],
      text: "Inner and outer thighs enlarge symmetrically. The tissue may feel nodular, like small beads under the skin, and can be painful to pressure and bruise easily.",
      tip: "Heaviness and achiness often build through the day." },
    { k: "knees", name: "Inner knees", tag: "Common", shapes: [[134, 372, 14, 16], [106, 372, 14, 16]], dot: [134, 372],
      text: "Fat pads on the inner side of the knee are common and can make walking uncomfortable as they rub together.",
      tip: "Knee fat pads can affect gait and joint comfort over time." },
    { k: "calves", name: "Lower legs", tag: "Common", shapes: [[145, 424, 18, 38], [95, 424, 18, 38]], dot: [146, 420],
      text: "The calves and shins can be columnar, with no natural narrowing. Legs may feel heavy, swollen or tired, especially in heat or after standing.",
      tip: "Lower legs alone (Type V) is a less common pattern." },
    { k: "ankles", name: "Ankles", tag: "Signature", shapes: [[138, 474, 16, 9], [102, 474, 16, 9]], dot: [140, 474],
      text: "The fat often stops abruptly at the ankle, creating a 'cuff' or 'bracelet' with a slim foot below. Presentation varies from person to person.",
      tip: "A visible step at the ankle is one of the most recognizable signs." },
    { k: "spared", name: "Hands & feet", tag: "Usually spared", spared: true, shapes: [[197, 292, 13, 20], [43, 292, 13, 20], [134, 502, 16, 12], [106, 502, 16, 12]], dot: [134, 503],
      text: "Hands and feet are usually not affected. This is a key difference from lymphedema, where swelling commonly reaches the hands or feet.",
      tip: "In lymphedema, the skin on top of the toes often can't be pinched (Stemmer's sign). In lipedema alone, it usually can." },
  ];

  function buildBodyMap() {
    const host = document.getElementById("bodyFigure");
    if (!host) return;
    const { svg, zones } = figure(host, { label: "Female figure showing areas commonly affected by lipedema" });
    const zoneEls = {}, hotEls = {};
    ZONES.forEach((z) => {
      const g = svgEl("g", { class: "zone" + (z.spared ? " spared" : "") }, zones);
      z.shapes.forEach(([cx, cy, rx, ry]) => svgEl("ellipse", { cx, cy, rx, ry }, g));
      zoneEls[z.k] = g;
    });
    const hots = svgEl("g", {}, svg);
    ZONES.forEach((z) => {
      const g = svgEl("g", { class: "hot" + (z.spared ? " spared" : ""), tabindex: "0", role: "button", "aria-label": z.name }, hots);
      svgEl("circle", { class: "ring", cx: z.dot[0], cy: z.dot[1], r: 5 }, g);
      svgEl("circle", { class: "dot", cx: z.dot[0], cy: z.dot[1], r: 4 }, g);
      const t = svgEl("text", { x: z.dot[0] + 11, y: z.dot[1] + 3 }, g);
      t.textContent = z.name;
      g.addEventListener("click", () => select(z.k));
      g.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); select(z.k); } });
      hotEls[z.k] = g;
    });
    const list = document.getElementById("zoneList");
    const detail = document.getElementById("zoneDetail");
    ZONES.forEach((z) => {
      const b = document.createElement("button");
      b.type = "button"; b.textContent = z.name; b.dataset.k = z.k;
      if (z.spared) b.classList.add("sp");
      b.addEventListener("click", () => select(z.k));
      list.appendChild(b);
    });
    function select(k) {
      const z = ZONES.find((x) => x.k === k);
      Object.entries(zoneEls).forEach(([kk, el]) => el.classList.toggle("on", kk === k));
      Object.entries(hotEls).forEach(([kk, el]) => el.classList.toggle("active", kk === k));
      list.querySelectorAll("button").forEach((b) => { b.classList.toggle("active", b.dataset.k === k); b.setAttribute("aria-pressed", b.dataset.k === k); });
      detail.classList.toggle("sp", !!z.spared);
      detail.innerHTML = `<div class="zt"><small>${z.tag}</small>${z.name}</div><p>${z.text}</p><p class="tip">${z.tip}</p>`;
    }
    select("thighs");
    // idle tour: cycle zones until the visitor interacts
    let touring = true, ti = 3;
    const tour = setInterval(() => {
      if (!touring) return clearInterval(tour);
      const card = host.closest(".card");
      if (!card || !card.classList.contains("live")) return;
      ti = (ti + 1) % ZONES.length; select(ZONES[ti].k);
    }, 4200);
    const stopTour = () => (touring = false);
    list.addEventListener("pointerdown", stopTour);
    hots.addEventListener("pointerdown", stopTour);
  }

  // ── TYPES ───────────────────────────────────────────────
  const TYPES = [
    // show = slice of the photo's height [from, to] (0 = top, 1 = bottom) to frame above the labels:
    // the photos are head-to-feet, so each column frames just that type's area plus a little context
    { n: "Type I", h: "Hips & buttocks", p: "Pelvis, hips and buttocks.", show: [0.27, 0.75], rects: [[66, 232, 108, 92]] },
    { n: "Type II", h: "Hips to knees", p: "Buttocks down to the knees, often with inner-knee pads.", show: [0.29, 0.82], rects: [[66, 232, 108, 158]] },
    { n: "Type III", h: "Hips to ankles", p: "Buttocks down to the ankles, with a cuff.", show: [0.29, 0.96], rects: [[66, 232, 108, 246]] },
    { n: "Type IV", h: "Arms", p: "Upper arms and/or forearms, usually with the legs.", show: [0.11, 0.6], rects: [], ell: [[176, 150, 20, 50], [64, 150, 20, 50], [186, 226, 15, 32], [54, 226, 15, 32]] },
    { n: "Type V", h: "Lower legs", p: "Knees to ankles only, the calves.", show: [0.48, 0.97], rects: [[66, 384, 108, 94]] },
  ];
  // size + place a type photo so its "show" slice fills the space above the labels; any side gap is filled
  // with the photo's own backdrop colour and the edges feather into it, so narrow columns still look whole
  function fitTypePhoto(card, t) {
    const tp = card.querySelector(".tphoto"), img = tp.querySelector("img");
    if (!img || !img.naturalHeight) return;
    const w = tp.clientWidth, h = tp.clientHeight;
    if (!w || !h) return;
    const tn = card.querySelector(".tn");
    const bandTop = 10, bandBot = Math.max(bandTop + 40, tn.offsetTop - 6);
    const [a, b] = t.show;
    let H = (bandBot - bandTop) / (b - a);
    H = Math.max(H, h * 0.9);                       // never shrink the figure to a doll in a tall column
    const top = bandTop - a * H;
    img.style.height = H + "px";
    img.style.top = top + "px";
  }
  function edgeColour(img) {
    try {
      const c = document.createElement("canvas"); c.width = 24; c.height = 40;
      const x = c.getContext("2d"); x.drawImage(img, 0, 0, 24, 40);
      const d = x.getImageData(0, 8, 24, 20).data; let r = 0, g = 0, bl = 0, n = 0;
      for (let y = 0; y < 20; y++) for (const col of [0, 1, 22, 23]) { const k = (y * 24 + col) * 4; r += d[k]; g += d[k + 1]; bl += d[k + 2]; n++; }
      return `rgb(${(r / n) | 0},${(g / n) | 0},${(bl / n) | 0})`;
    } catch (e) { return ""; }
  }
  // first file that exists wins: Flow downloads as PNG, optimised copies are JPG
  function firstImage(urls, done) {
    if (!urls.length) return;
    const img = new Image();
    img.onload = () => done(urls[0]);
    img.onerror = () => firstImage(urls.slice(1), done);
    img.src = urls[0];
  }
  function buildTypes() {
    const grid = document.getElementById("typesGrid");
    if (!grid) return;
    TYPES.forEach((t, i) => {
      const card = document.createElement("div");
      card.className = "type";
      card.innerHTML = `<div class="tphoto" aria-hidden="true"></div><div class="mini"></div><span class="tn">${t.n.toUpperCase()}</span><h3>${t.h}</h3><p>${t.p}</p>`;
      grid.appendChild(card);
      const tp = card.querySelector(".tphoto");
      firstImage(["jpg", "png", "webp"].map((x) => `assets/img/type-${i + 1}.${x}`), (url) => {
        const img = new Image();
        img.alt = "";
        img.onload = () => {
          tp.style.backgroundColor = edgeColour(img);
          tp.appendChild(img);
          card.classList.add("has-photo");
          fitTypePhoto(card, t);
          new ResizeObserver(() => fitTypePhoto(card, t)).observe(card);
        };
        img.src = url;
      });
      const { zones } = figure(card.querySelector(".mini"), { mini: true, hidden: true });
      const g = svgEl("g", { class: "zone on" }, zones);
      g.style.animationDelay = (Math.random() * -2).toFixed(2) + "s";
      (t.rects || []).forEach(([x, y, w, h]) => svgEl("rect", { x, y, width: w, height: h, fill: "rgba(232,166,143,.75)" }, g));
      (t.ell || []).forEach(([cx, cy, rx, ry]) => svgEl("ellipse", { cx, cy, rx, ry, fill: "rgba(232,166,143,.8)" }, g));
    });
  }

  // ── STAGES (skin cross-sections) ───────────────────────────
  const STAGES = [
    { h: "Smooth surface", p: "Skin looks smooth, but the fat beneath feels enlarged, with small nodules like grains of rice.", wave: 0, nod: 4, nr: [2, 3.2], lymph: false },
    { h: "Uneven surface", p: "Skin becomes uneven with indentations, like a quilted mattress. Larger nodules can be felt.", wave: 4, nod: 3, nr: [4, 6], lymph: false },
    { h: "Large lobules", p: "Bigger masses of tissue form, especially around the thighs and knees, and can overhang.", wave: 11, nod: 2, nr: [7, 10], lymph: false },
    { h: "Lipo-lymphedema", p: "Lipedema plus lymphedema: lymphatic fluid builds up, and the feet and hands may become involved.", wave: 12, nod: 2, nr: [7, 10], lymph: true },
  ];
  function rng(seed) { return () => ((seed = (seed * 9301 + 49297) % 233280) / 233280); }
  function buildStages() {
    const grid = document.getElementById("stagesGrid");
    if (!grid) return;
    STAGES.forEach((s, i) => {
      const el = document.createElement("div");
      el.className = "stage-t";
      el.innerHTML = `<div class="tissue"></div><div class="sb"><div class="sn">${i + 1}</div><h3>${s.h}</h3><p>${s.p}</p></div>`;
      grid.appendChild(el);
      const svg = svgEl("svg", { viewBox: "0 0 200 100", preserveAspectRatio: "xMidYMid slice", "aria-hidden": "true" });
      const r = rng(17 + i * 31);
      // skin surface
      let d = "M0,100 L0,30 ";
      for (let x = 0; x <= 200; x += 10) {
        const y = 30 - (s.wave ? Math.abs(Math.sin(x / (i === 1 ? 9 : 22))) * s.wave : 0);
        d += `L${x},${y.toFixed(1)} `;
      }
      d += "L200,100 Z";
      if (s.lymph) svgEl("rect", { x: 0, y: 30, width: 200, height: 70, fill: "rgba(120,170,220,.16)" }, svg);
      svgEl("path", { d, fill: "rgba(232,166,143,.12)", stroke: "rgba(244,238,230,.75)", "stroke-width": "1.2" }, svg);
      // dermis band
      svgEl("path", { d: d.replace(/L0,30/, "L0,36"), fill: "none", stroke: "rgba(244,238,230,.12)", "stroke-width": "1", transform: "translate(0,6)" }, svg);
      const count = i === 0 ? 46 : i === 1 ? 26 : 12;
      for (let k = 0; k < count; k++) {
        const rr = s.nr[0] + r() * (s.nr[1] - s.nr[0]);
        svgEl("circle", { cx: (r() * 200).toFixed(1), cy: (44 + r() * 52).toFixed(1), r: rr.toFixed(1), fill: "rgba(232,166,143,.22)", stroke: "rgba(232,166,143,.6)", "stroke-width": ".7" }, svg);
      }
      if (s.lymph) for (let k = 0; k < 14; k++) svgEl("circle", { cx: (r() * 200).toFixed(1), cy: (40 + r() * 56).toFixed(1), r: 1.6, fill: "rgba(150,200,240,.7)" }, svg);
      el.querySelector(".tissue").appendChild(svg);
    });
  }

  buildBodyMap();
  buildTypes();
  buildStages();
})();
