/* ═══════════════════════════════════════════════════════════════
   SLIDE-SHOW ASSESSMENT FORM (lead capture)
   One question per card. Clicking an answer sends the card flying
   past you, like the time machine above, and the next one arrives
   out of the fog.

   ▸ CONNECT YOUR CRM: set LEAD_CONFIG.endpoint to any URL that
     accepts a JSON POST (Zapier / Make / GoHighLevel / HubSpot
     webhook, Formspree, your own API). Leave it empty and leads are
     kept in localStorage ("lipedema_leads") for testing.
═══════════════════════════════════════════════════════════════ */
const LEAD_CONFIG = {
  endpoint: "",          // e.g. "https://hooks.zapier.com/hooks/catch/XXXX/YYYY"
  bookingUrl: "",        // optional: Calendly / booking link shown after submit
  phone: "212-203-1020",
  source: "lipedema-time-machine-lp",
};

(function () {
  const form = document.getElementById("qstage");
  const bar = document.getElementById("qBar");
  const count = document.getElementById("qCount");
  if (!form) return;

  const STEPS = [
    { id: "intro", type: "intro", stamp: "START", hand: "60 seconds. no wrong answers." },
    { id: "areas", type: "multi", q: "Where do you notice <em>stubborn, symmetrical</em> fullness?", hint: "Choose all that apply.", stamp: "Q 01", hand: "both sides, usually.",
      opts: ["Hips & buttocks", "Thighs", "Inner knees", "Lower legs / ankles", "Upper arms", "Forearms"] },
    { id: "pain", type: "single", q: "Do those areas feel <em>painful or tender</em> to the touch?", stamp: "Q 02", hand: "even a light squeeze?",
      opts: ["Yes, often", "Sometimes", "Rarely or never"] },
    { id: "bruising", type: "single", q: "Do you <em>bruise easily</em> there?", stamp: "Q 03", hand: "marks from nowhere.",
      opts: ["Yes, all the time", "Occasionally", "Not really"] },
    { id: "diet", type: "single", q: "When you lose weight, do these areas <em>change?</em>", stamp: "Q 04", hand: "the rest of me changes…",
      opts: ["Barely, even when the rest of me does", "A little", "Yes, they slim down too", "I haven't tried"] },
    { id: "onset", type: "single", q: "When did you <em>first notice</em> it?", stamp: "Q 05", hand: "rewind a little.",
      opts: ["Puberty", "Pregnancy", "Menopause", "Another time", "Not sure"] },
    { id: "diagnosis", type: "single", q: "Has a doctor ever <em>evaluated</em> it?", stamp: "Q 06", hand: "be honest.",
      opts: ["Yes, diagnosed with lipedema", "I was told it's just weight", "Diagnosed with lymphedema", "Never evaluated"] },
    { id: "tried", type: "multi", q: "What have you <em>already tried?</em>", hint: "Choose all that apply.", stamp: "Q 07", hand: "everything, probably.",
      opts: ["Diet & exercise", "Compression garments", "Lymphatic drainage", "Physical therapy", "Liposuction before", "Nothing yet"] },
    { id: "goal", type: "single", q: "What would you like to <em>explore</em> with Dr. Shah?", stamp: "Q 08", hand: "what would help most?",
      opts: ["A clear diagnosis", "Non-surgical care", "Lipedema reduction surgery", "Not sure yet, I want guidance"] },
    { id: "location", type: "single", q: "Which office <em>suits you best?</em>", stamp: "Q 09", hand: "NYC or Miami?",
      opts: ["Midtown Manhattan", "Upper East Side", "Coral Gables, Miami", "Not sure yet"] },
    { id: "timeline", type: "single", q: "When would you like to be <em>seen?</em>", stamp: "Q 10", hand: "your timeline.",
      opts: ["As soon as possible", "Within 1–3 months", "In 3–6 months", "Just researching for now"] },
    { id: "contact", type: "contact", q: "Where should we <em>send your next step?</em>", stamp: "Q 11", hand: "almost there ♡" },
    { id: "result", type: "result", stamp: "DONE", hand: "the next date is yours." },
  ];
  const QCOUNT = STEPS.filter((s) => !["intro", "result"].includes(s.type)).length;
  const answers = {};
  let cur = 0;
  const KEYS = "ABCDEFGH";

  // UTM / referrer capture
  const params = new URLSearchParams(location.search);
  const utm = {};
  ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content", "gclid", "fbclid"].forEach((k) => params.get(k) && (utm[k] = params.get(k)));

  const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  function cardShell(step, i, inner) {
    const el = document.createElement("div");
    el.className = "qcard";
    el.dataset.i = i;
    el.innerHTML = `<div class="print">${inner}<span class="stamp">${step.stamp}</span></div>
      <div class="caption"><span class="hand">${step.hand}</span><span class="meta">${step.type === "intro" || step.type === "result" ? "Self-check" : `${String(i).padStart(2, "0")} / ${QCOUNT}`}</span></div>`;
    return el;
  }

  const navHTML = (i, next) => `<div class="qnav"><button type="button" class="back" data-back ${i <= 1 ? "hidden" : ""}>← Back</button>${next || ""}</div>`;

  const cardsEls = STEPS.map((step, i) => {
    let inner = "";
    if (step.type === "intro") {
      inner = `<p class="qn">Lipedema self-check</p>
        <h3>Could lipedema explain <em>what you've been feeling?</em></h3>
        <p class="hint" style="font-size:15px;line-height:1.6;margin-top:14px">Eleven quick taps. You'll see how many commonly reported signs you have, and Dr. Shah's team will contact you to arrange a consultation in New York or Miami.</p>
        <div class="qnav" style="justify-content:flex-start;gap:16px"><button type="button" class="btn btn-primary" data-next>Start the check <span class="arrow">→</span></button><span class="hint" style="margin:0">≈ 60 seconds</span></div>`;
    } else if (step.type === "single" || step.type === "multi") {
      inner = `<p class="qn">Question ${String(i).padStart(2, "0")}</p><h3>${step.q}</h3>${step.hint ? `<p class="hint">${step.hint}</p>` : ""}
        <div class="opts" role="${step.type === "multi" ? "group" : "radiogroup"}">
        ${step.opts.map((o, k) => `<button type="button" class="opt" role="${step.type === "multi" ? "checkbox" : "radio"}" aria-checked="false" data-v="${esc(o)}"><span class="k">${KEYS[k]}</span>${esc(o)}</button>`).join("")}
        </div>
        ${navHTML(i, step.type === "multi" ? `<button type="button" class="btn btn-primary btn-sm" data-next disabled style="opacity:.45">Continue <span class="arrow">→</span></button>` : "")}`;
    } else if (step.type === "contact") {
      inner = `<p class="qn">Question ${String(i).padStart(2, "0")} · Last step</p><h3>${step.q}</h3>
        <div class="fields">
          <div class="field"><label for="f_first">First name</label><input id="f_first" name="first_name" autocomplete="given-name" required /></div>
          <div class="field"><label for="f_last">Last name</label><input id="f_last" name="last_name" autocomplete="family-name" /></div>
          <div class="field"><label for="f_email">Email</label><input id="f_email" name="email" type="email" autocomplete="email" required /></div>
          <div class="field"><label for="f_phone">Mobile</label><input id="f_phone" name="phone" type="tel" autocomplete="tel" required /></div>
          <div class="field"><label for="f_contact">Best way to reach you</label><select id="f_contact" name="contact_pref"><option>Phone call</option><option>Text message</option><option>Email</option></select></div>
          <div class="field"><label for="f_time">Best time</label><select id="f_time" name="contact_time"><option>Morning</option><option>Afternoon</option><option>Evening</option><option>Any time</option></select></div>
          <label class="consent" id="consentWrap"><input type="checkbox" id="f_consent" name="consent" /> <span>I agree to be contacted by Dr. Nilay Shah's office by phone, text or email about my consultation request. Message and data rates may apply. I understand this doesn't create a doctor–patient relationship.</span></label>
        </div>
        <p class="formerr" id="formErr" role="alert"></p>
        ${navHTML(i, `<button type="submit" class="btn btn-primary" data-submit>Request my consultation <span class="arrow">→</span></button>`)}`;
    } else {
      inner = `<div class="result" id="resultBox"></div>`;
    }
    const el = cardShell(step, i, inner);
    form.appendChild(el);
    return el;
  });

  function layout() {
    cardsEls.forEach((el, i) => {
      const d = i - cur;
      let tf, op;
      if (d < 0) { tf = `translate3d(0, 0, 520px) rotateX(-4deg)`; op = 0; }
      else if (d === 0) { tf = `translate3d(0,0,0)`; op = 1; }
      else {
        const k = Math.min(d, 4);
        tf = `translate3d(${(d % 2 ? 1 : -1) * k * 18}px, ${-k * 12}px, ${-k * 260}px) rotateZ(${(d % 2 ? 1.6 : -1.4) * Math.min(k, 1)}deg)`;
        op = d > 3 ? 0 : 1 - k * 0.22;
      }
      el.style.transform = tf;
      el.style.opacity = op;
      el.style.filter = d > 0 ? `blur(${Math.min(3, d * 1.1)}px) brightness(${1 - Math.min(d, 3) * 0.18})` : "none";
      el.style.zIndex = 100 - d;
      el.style.pointerEvents = d === 0 ? "auto" : "none";
      el.setAttribute("aria-hidden", d === 0 ? "false" : "true");
      el.inert = d !== 0;
    });
    const qi = Math.min(Math.max(cur, 0), QCOUNT + 1);
    const answered = STEPS[cur].type === "result" ? QCOUNT : Math.max(0, cur - 1);
    bar.style.width = (answered / QCOUNT) * 100 + "%";
    count.textContent = STEPS[cur].type === "result" ? "Done ✓" : `${String(Math.min(Math.max(qi, 0), QCOUNT)).padStart(2, "0")} / ${QCOUNT}`;
    // fit the stage to the active card's height
    requestAnimationFrame(() => { form.style.minHeight = Math.max(cardsEls[cur].offsetHeight + 40, 420) + "px"; });
  }

  function go(n) {
    cur = Math.max(0, Math.min(STEPS.length - 1, n));
    layout();
    const first = cardsEls[cur].querySelector(".opt, input, [data-next]");
    if (first && matchMedia("(pointer: fine)").matches) setTimeout(() => first.focus({ preventScroll: true }), 500);
    track("step_view", { step: STEPS[cur].id });
  }

  // option handling
  cardsEls.forEach((el, i) => {
    const step = STEPS[i];
    el.querySelectorAll(".opt").forEach((b) => b.addEventListener("click", () => {
      if (step.type === "single") {
        el.querySelectorAll(".opt").forEach((x) => { x.classList.remove("sel"); x.setAttribute("aria-checked", "false"); });
        b.classList.add("sel"); b.setAttribute("aria-checked", "true");
        answers[step.id] = b.dataset.v;
        setTimeout(() => go(i + 1), 320);
      } else {
        // "Nothing yet" is exclusive
        const v = b.dataset.v;
        if (v === "Nothing yet") el.querySelectorAll(".opt").forEach((x) => x !== b && (x.classList.remove("sel"), x.setAttribute("aria-checked", "false")));
        else el.querySelector('.opt[data-v="Nothing yet"]')?.classList.remove("sel");
        b.classList.toggle("sel"); b.setAttribute("aria-checked", b.classList.contains("sel"));
        const sel = [...el.querySelectorAll(".opt.sel")].map((x) => x.dataset.v);
        answers[step.id] = sel;
        const nx = el.querySelector("[data-next]");
        nx.disabled = !sel.length; nx.style.opacity = sel.length ? 1 : 0.45;
      }
    }));
    el.querySelector("[data-next]")?.addEventListener("click", () => go(i + 1));
    el.querySelector("[data-back]")?.addEventListener("click", () => go(i - 1));
  });

  // keyboard: A–H picks an option, Enter continues
  form.addEventListener("keydown", (e) => {
    if (e.target.matches("input, select")) return;
    const el = cardsEls[cur];
    const k = KEYS.indexOf(e.key.toUpperCase());
    if (k >= 0 && !e.metaKey && !e.ctrlKey) { const o = el.querySelectorAll(".opt")[k]; if (o) { e.preventDefault(); o.click(); } }
    if (e.key === "Enter") { const n = el.querySelector("[data-next]:not([disabled])"); if (n && e.target.tagName !== "BUTTON") { e.preventDefault(); n.click(); } }
  });

  // scoring: 5 commonly reported signals (educational only, never a diagnosis)
  function score() {
    let s = 0;
    if ((answers.areas || []).length) s++;
    if (["Yes, often", "Sometimes"].includes(answers.pain)) s++;
    if (["Yes, all the time", "Occasionally"].includes(answers.bruising)) s++;
    if (answers.diet === "Barely, even when the rest of me does") s++;
    if (["Puberty", "Pregnancy", "Menopause"].includes(answers.onset)) s++;
    return s;
  }

  function track(name, data) {
    try { window.dataLayer = window.dataLayer || []; window.dataLayer.push({ event: name, ...data }); } catch (e) {}
    try { window.fbq && name === "lead_submit" && window.fbq("track", "Lead"); } catch (e) {}
  }

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const el = cardsEls[cur];
    const v = (id) => document.getElementById(id).value.trim();
    const err = document.getElementById("formErr");
    el.querySelectorAll(".field").forEach((f) => f.classList.remove("err"));
    document.getElementById("consentWrap").classList.remove("err");
    const bad = [];
    if (!v("f_first")) bad.push("f_first");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v("f_email"))) bad.push("f_email");
    if (v("f_phone").replace(/\D/g, "").length < 10) bad.push("f_phone");
    bad.forEach((id) => document.getElementById(id).closest(".field").classList.add("err"));
    if (!document.getElementById("f_consent").checked) document.getElementById("consentWrap").classList.add("err");
    if (bad.length || !document.getElementById("f_consent").checked) {
      err.textContent = bad.length ? "Please check the highlighted fields." : "Please agree to be contacted so we can reach you.";
      return;
    }
    err.textContent = "";
    const btn = el.querySelector("[data-submit]");
    btn.disabled = true; btn.innerHTML = `<span class="spinner"></span> Sending…`;

    const lead = {
      first_name: v("f_first"), last_name: v("f_last"), email: v("f_email"), phone: v("f_phone"),
      contact_pref: v("f_contact"), contact_time: v("f_time"), consent: true,
      answers: { ...answers }, sign_score: score(), sign_score_max: 5,
      utm, referrer: document.referrer || null, page: location.href.split("?")[0],
      source: LEAD_CONFIG.source, submitted_at: new Date().toISOString(),
    };
    let ok = true;
    try {
      if (LEAD_CONFIG.endpoint) {
        const r = await fetch(LEAD_CONFIG.endpoint, { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify(lead) });
        ok = r.ok;
      } else {
        const all = JSON.parse(localStorage.getItem("lipedema_leads") || "[]");
        all.push(lead); localStorage.setItem("lipedema_leads", JSON.stringify(all));
        console.info("[lead captured locally. Set LEAD_CONFIG.endpoint to send it to your CRM]", lead);
      }
    } catch (x) { ok = false; }
    if (!ok) {
      btn.disabled = false; btn.innerHTML = `Request my consultation <span class="arrow">→</span>`;
      err.innerHTML = `Something went wrong sending your request. Please try again, or call <a href="tel:+12122031020">${LEAD_CONFIG.phone}</a>.`;
      return;
    }
    track("lead_submit", { sign_score: lead.sign_score, goal: answers.goal, location: answers.location });
    renderResult(lead);
    go(cur + 1);
  });

  function renderResult(lead) {
    const s = lead.sign_score;
    const msg = s >= 4
      ? "You described several signs that are commonly reported with lipedema. That's worth a specialist conversation."
      : s >= 2
      ? "You described some signs that can be associated with lipedema. A specialist exam is the only way to know."
      : "You described few of the commonly reported signs, but every body is different, and an evaluation can still bring clarity.";
    document.getElementById("resultBox").innerHTML = `
      <p class="qn">Thank you, ${esc(lead.first_name)}</p>
      <h3>You reported <em>${s} of 5</em> commonly described signs.</h3>
      <div class="score">${[0, 1, 2, 3, 4].map((k) => `<i class="${k < s ? "on" : ""}"></i>`).join("")}</div>
      <p>${msg}</p>
      <p>Dr. Shah's team will contact you by <b style="color:var(--text)">${esc(lead.contact_pref.toLowerCase())}</b> to arrange your consultation${answers.location && answers.location !== "Not sure yet" ? ` at <b style="color:var(--text)">${esc(answers.location)}</b>` : ""}.</p>
      <div class="actions">
        ${LEAD_CONFIG.bookingUrl ? `<a class="btn btn-primary" href="${LEAD_CONFIG.bookingUrl}" target="_blank" rel="noopener">Pick a time now <span class="arrow">→</span></a>` : ""}
        <a class="btn ${LEAD_CONFIG.bookingUrl ? "btn-ghost" : "btn-primary"}" href="tel:+12122031020">Call ${LEAD_CONFIG.phone}</a>
      </div>
      <p style="font-size:11.5px;color:var(--text-faint)">This self-check is educational and is not a diagnosis.</p>`;
  }

  layout();
})();
