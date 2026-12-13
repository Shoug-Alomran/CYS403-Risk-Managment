/* Presentation Prep */
(function () {
  "use strict";
  const H = window.Hub, D = H.D, S = H.state, esc = H.esc;

  /* ================= slide plan ================= */
  const slides = () => S.pres.slides || D.DEFAULT_SLIDES;
  function ensureOwn() {
    if (!S.pres.slides) S.pres.slides = JSON.parse(JSON.stringify(D.DEFAULT_SLIDES));
    return S.pres.slides;
  }
  const crit = (id) => D.PRES_RUBRIC.find((c) => c.id === id);
  const total = () => slides().reduce((a, s) => a + (parseFloat(s.min) || 0), 0);
  const mmss = (sec) => `${String(Math.floor(sec / 60)).padStart(2, "0")}:${String(Math.floor(sec % 60)).padStart(2, "0")}`;
  const minFmt = (m) => mmss(Math.round(m * 60));

  function renderStats() {
    const t = total();
    const ok = t >= 12 && t <= 13;
    const per = H.members().map((name, i) => ({ name, m: slides().filter((s) => String(s.speaker) === String(i)).reduce((a, s) => a + (parseFloat(s.min) || 0), 0) }));
    // Presentation Skills, Slide Creativity and Time Management apply to every slide (cards below);
    // the other five criteria should each have at least one slide.
    const SLIDE_CRIT = ["p1", "p2", "p4", "p5", "p8"];
    const covered = SLIDE_CRIT.filter((id) => slides().some((s) => s.criterion === id)).length;
    H.mount("#slide-stats", `
      <div class="data-block"><span class="k" data-ar-text="الوقت المخطط">Planned time</span><span class="v ${ok ? "" : "accent"}">${minFmt(t)}<small>/12-13m</small></span></div>
      <div class="data-block"><span class="k" data-ar-text="الشرائح">Slides</span><span class="v">${slides().length}</span></div>
      <div class="data-block"><span class="k" data-ar-text="معايير لها شرائح">Slide criteria</span><span class="v">${covered}<small>/5</small></span></div>
      ${per.map((p) => `<div class="data-block"><span class="k">${esc(p.name)}</span><span class="v">${minFmt(p.m)}</span></div>`).join("")}`);
  }

  function renderSlides() {
    const list = slides();
    if (!list.length) {
      H.mount("#slide-table", `<div class="empty-state" data-ar-text="لا توجد شرائح. أضيفوا شريحة أو استعيدوا الخطة المقترحة.">No slides. Add one or restore the suggested plan.</div>`);
      renderStats();
      return;
    }
    let cum = 0;
    H.mount("#slide-table", `<div class="table-wrap"><table class="data">
      <caption class="sr-only">Slide plan</caption>
      <thead><tr><th>#</th><th data-ar-text="الشريحة">Slide</th><th data-ar-text="المعيار">Rubric criterion</th><th data-ar-text="دقائق">Minutes</th><th data-ar-text="التراكمي">Ends at</th><th data-ar-text="المتحدث">Speaker</th><th class="no-print"></th></tr></thead>
      <tbody>${list.map((s, i) => {
        cum += parseFloat(s.min) || 0;
        return `<tr data-i="${i}">
          <td class="mono muted">${String(i + 1).padStart(2, "0")}</td>
          <td style="min-width:240px"><input type="text" data-f="title" value="${esc(s.title)}" aria-label="Slide ${i + 1} title"></td>
          <td><select data-f="criterion" aria-label="Criterion for slide ${i + 1}">${D.PRES_RUBRIC.map((c) => `<option value="${c.id}"${c.id === s.criterion ? " selected" : ""}>${esc(H.t(c.en, c.ar))}</option>`).join("")}</select></td>
          <td style="width:90px"><input type="number" data-f="min" min="0" max="10" step="0.25" value="${esc(s.min)}" aria-label="Minutes for slide ${i + 1}"></td>
          <td class="mono">${minFmt(cum)}</td>
          <td><select data-f="speaker" aria-label="Speaker for slide ${i + 1}">${H.memberOptions(s.speaker)}</select></td>
          <td class="nowrap no-print">
            <button type="button" class="btn sm ghost" data-move="-1" aria-label="Move up" ${i === 0 ? "disabled" : ""}>↑</button>
            <button type="button" class="btn sm ghost" data-move="1" aria-label="Move down" ${i === list.length - 1 ? "disabled" : ""}>↓</button>
            <button type="button" class="btn sm ghost danger" data-del aria-label="Delete slide">✕</button>
          </td></tr>`;
      }).join("")}</tbody>
      <tfoot><tr><td colspan="3" class="right">TOTAL</td><td colspan="4">${minFmt(total())} ${total() < 10 || total() > 15 ? "⚠ outside 10-15" : total() >= 12 && total() <= 13 ? "✓ target" : ""}</td></tr></tfoot>
    </table></div>`);
    renderStats();
  }

  const st = document.getElementById("slide-table");
  st.addEventListener("change", (e) => {
    const tr = e.target.closest("tr[data-i]");
    if (!tr || !e.target.dataset.f) return;
    const list = ensureOwn();
    list[Number(tr.dataset.i)][e.target.dataset.f] = e.target.dataset.f === "min" ? parseFloat(e.target.value) || 0 : e.target.value;
    H.save();
    if (e.target.dataset.f === "title") { renderStats(); return; }
    renderSlides();
  });
  st.addEventListener("click", (e) => {
    const tr = e.target.closest("tr[data-i]");
    if (!tr) return;
    const i = Number(tr.dataset.i);
    const list = ensureOwn();
    const mv = e.target.closest("[data-move]");
    if (mv) {
      const j = i + Number(mv.dataset.move);
      [list[i], list[j]] = [list[j], list[i]];
      H.save(); renderSlides();
      const b = document.querySelector(`#slide-table tr[data-i="${j}"] [data-move="${mv.dataset.move}"]`);
      if (b && !b.disabled) b.focus();
    }
    if (e.target.closest("[data-del]")) {
      list.splice(i, 1); H.save(); renderSlides();
    }
  });
  document.getElementById("add-slide").addEventListener("click", () => {
    ensureOwn().push({ id: H.uid("s"), title: "", criterion: "p2", min: 1 });
    H.save(); renderSlides();
    const inputs = document.querySelectorAll('#slide-table [data-f="title"]');
    if (inputs.length) inputs[inputs.length - 1].focus();
  });
  document.getElementById("reset-slides").addEventListener("click", () => {
    if (!confirm(H.t("Replace the slide plan with the suggested 12.5-minute plan?", "استبدال الخطة بالخطة المقترحة؟"))) return;
    S.pres.slides = null; H.save(); renderSlides();
  });

  /* ================= timer ================= */
  const disp = document.getElementById("timer-display");
  const statusEl = document.getElementById("timer-status");
  const btnStart = document.getElementById("t-start"), btnNext = document.getElementById("t-next"), btnStop = document.getElementById("t-stop");
  let running = false, startedAt = 0, elapsedBefore = 0, raf = null, laps = [], lapStart = 0, warned10 = false, warned15 = false;

  const elapsed = () => elapsedBefore + (running ? (Date.now() - startedAt) / 1000 : 0);

  function beep(freq) {
    if (!document.getElementById("t-beep").checked) return;
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      const ctx = new Ctx();
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.frequency.value = freq; o.connect(g); g.connect(ctx.destination);
      g.gain.setValueAtTime(0.15, ctx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.5);
      o.start(); o.stop(ctx.currentTime + 0.5);
    } catch (e) { /* audio unavailable */ }
  }

  function setAlert(kind, msg) {
    H.mount("#timer-alert", msg ? `<div class="alert-banner ${kind}" role="status"><span class="tag">${kind === "warn" ? "T+10:00" : kind === "info" ? "STATUS" : "T+15:00"}</span><p>${esc(msg)}</p></div>` : "");
  }

  function paint() {
    const e = elapsed();
    disp.textContent = mmss(e);
    disp.classList.toggle("in-window", e >= 600 && e < 900);
    disp.classList.toggle("over", e >= 900);
    document.getElementById("timer-meter").style.width = Math.min(100, (e / 900) * 100) + "%";
    const list = slides();
    const cur = laps.length;
    document.getElementById("timer-slide").textContent = cur < list.length ? `SLIDE ${String(cur + 1).padStart(2, "0")} // ${list[cur].title || ""}` : "Q&A / WRAP-UP";
    if (e >= 600 && !warned10) {
      warned10 = true; beep(660);
      setAlert("warn", H.t("10 minutes: minimum reached. You are inside the 10-15 window; start heading to the conclusion.", "10 دقائق: وصلتم للحد الأدنى. اتجهوا للخاتمة."));
    }
    if (e >= 900 && !warned15) {
      warned15 = true; beep(440); setTimeout(() => beep(440), 300);
      setAlert("", H.t("15 minutes: over the limit. Stop now and go to the conclusion.", "15 دقيقة: تجاوزتم الحد. توقفوا الآن."));
    }
    statusEl.textContent = !running && !e ? "READY" : e < 600 ? (running ? "RUNNING · UNDER 10 MIN" : "PAUSED") : e < 900 ? (running ? "IN WINDOW 10-15" : "PAUSED") : "OVER TIME";
    btnStart.textContent = running ? H.t("Pause", "إيقاف مؤقت") : e > 0 ? H.t("Resume", "استئناف") : H.t("Start", "ابدأ");
    renderLaps();
    if (running) raf = setTimeout(paint, 250);
  }

  function renderLaps() {
    const list = slides();
    if (!laps.length && !running) { H.mount("#lap-table", `<div class="empty-state" data-ar-text="ابدأوا المؤقت واضغطوا الشريحة التالية عند كل انتقال لمقارنة الوقت الفعلي بالمخطط.">Start the timer and press Next slide at each transition to compare actual time with the plan.</div>`); return; }
    const curLap = elapsed() - lapStart;
    const rows = list.map((s, i) => {
      const actual = i < laps.length ? laps[i] : i === laps.length ? curLap : null;
      const plan = (parseFloat(s.min) || 0) * 60;
      const diff = actual == null ? "" : actual - plan;
      return `<tr${i === laps.length && running ? ' style="background:rgba(var(--brand-rgb),.08)"' : ""}><td class="mono muted">${String(i + 1).padStart(2, "0")}</td><td class="main">${esc(s.title || "—")}</td>
        <td class="mono">${mmss(plan)}</td><td class="mono">${actual == null ? "—" : mmss(actual)}</td>
        <td class="mono ${diff > 15 ? "accent" : ""}">${diff === "" ? "" : (diff >= 0 ? "+" : "−") + mmss(Math.abs(diff))}</td></tr>`;
    }).join("");
    document.getElementById("lap-table").innerHTML = `<div class="table-wrap"><table class="data"><thead><tr><th>#</th><th>Slide</th><th>Plan</th><th>Actual</th><th>Δ</th></tr></thead><tbody>${rows}</tbody></table></div>`;
  }

  function start() {
    if (running) { // pause
      elapsedBefore = elapsed(); running = false; clearTimeout(raf);
      btnStart.textContent = H.t("Resume", "استئناف");
      paint(); return;
    }
    running = true; startedAt = Date.now();
    btnStart.textContent = H.t("Pause", "إيقاف مؤقت");
    btnNext.disabled = false; btnStop.disabled = false;
    if (!laps.length && elapsedBefore === 0) setAlert("info", H.t("Rehearsal running. Target: finish between 12 and 13 minutes.", "التدريب جارٍ. الهدف: 12-13 دقيقة."));
    paint();
  }
  function next() {
    const e = elapsed();
    laps.push(e - lapStart);
    lapStart = e;
    paint();
  }
  function reset() {
    running = false; clearTimeout(raf);
    elapsedBefore = 0; laps = []; lapStart = 0; warned10 = warned15 = false;
    btnStart.textContent = H.t("Start", "ابدأ");
    btnNext.disabled = true; btnStop.disabled = true;
    setAlert("", "");
    paint();
  }
  function finish() {
    const e = elapsed();
    if (e < 5) { reset(); return; }
    if (lapStart < e) laps.push(e - lapStart);
    S.pres.rehearsals.unshift({ id: H.uid("reh"), date: new Date().toISOString(), secs: Math.round(e), slides: laps.length });
    S.pres.rehearsals = S.pres.rehearsals.slice(0, 12);
    H.save();
    H.toast(H.t(`Rehearsal logged: ${mmss(e)}`, `تم حفظ التدريب: ${mmss(e)}`));
    reset();
    renderLog();
  }
  btnStart.addEventListener("click", start);
  btnNext.addEventListener("click", next);
  btnStop.addEventListener("click", finish);
  document.getElementById("t-reset").addEventListener("click", reset);
  document.getElementById("timer").addEventListener("keydown", (e) => {
    if (e.target.matches("input, select, textarea")) return;
    if (e.key === " " && e.target.tagName !== "BUTTON") { e.preventDefault(); start(); }
    if ((e.key === "n" || e.key === "N") && running) next();
  });

  function renderLog() {
    const log = S.pres.rehearsals;
    if (!log.length) { H.mount("#rehearsal-log", `<div class="empty-state" data-ar-text="لا توجد تدريبات مسجلة. الهدف: تدريبان على الأقل.">No rehearsals logged yet. Aim for at least two full timed runs.</div>`); return; }
    H.mount("#rehearsal-log", `<div class="table-wrap"><table class="data"><thead><tr><th>#</th><th data-ar-text="التاريخ">Date</th><th data-ar-text="المدة">Duration</th><th data-ar-text="الشرائح">Slides</th><th data-ar-text="النتيجة">Result</th><th class="no-print"></th></tr></thead><tbody>
      ${log.map((r, i) => {
        const ok = r.secs >= 600 && r.secs <= 900;
        return `<tr data-id="${r.id}"><td class="mono muted">${String(log.length - i).padStart(2, "0")}</td><td class="mono">${esc(r.date.slice(0, 16).replace("T", " "))}</td>
          <td class="mono main">${mmss(r.secs)}</td><td class="mono">${r.slides}</td>
          <td>${ok ? `<span class="badge ok">IN WINDOW</span>` : r.secs < 600 ? `<span class="badge warn">TOO SHORT</span>` : `<span class="badge bad">OVER 15</span>`}</td>
          <td class="no-print"><button type="button" class="btn sm ghost danger" data-del aria-label="Delete rehearsal">✕</button></td></tr>`;
      }).join("")}</tbody></table></div>`);
  }
  document.getElementById("rehearsal-log").addEventListener("click", (e) => {
    if (!e.target.closest("[data-del]")) return;
    const id = e.target.closest("tr").dataset.id;
    S.pres.rehearsals = S.pres.rehearsals.filter((r) => r.id !== id);
    H.save(); renderLog();
  });

  /* ================= flashcards ================= */
  const CARDS = [
    { id: "q1", q: "What is the difference between a threat, a vulnerability and a risk?",
      a: ["Threat: a potential cause of harm (e.g. a phishing gang).", "Vulnerability: a weakness the threat can exploit (e.g. customers sharing OTPs).", "Risk: the likelihood that the threat exploits the vulnerability, combined with the impact if it does.", "Give one example from your own register."] },
    { id: "q2", q: "How did you calculate the risk level? Explain your risk matrix.",
      a: ["Risk score = likelihood × impact, each rated 1 to 5.", "Bands: Low 1-4, Medium 5-9, High 10-16, Critical 17-25 (or your instructor's matrix).", "Each band maps to a decision: critical/high must be treated; low can be accepted and monitored.", "Point at the heat map slide."] },
    { id: "q3", q: "Why did you choose to mitigate rather than transfer your top risk?",
      a: ["Name the four strategies: avoid/defend, transfer, mitigate, accept.", "Mitigation reduces likelihood/impact directly; transfer only shifts the financial consequence.", "Reputational and customer-data harm cannot really be transferred.", "Mention cost versus benefit."] },
    { id: "q4", q: "What is residual risk and how did you decide it was acceptable?",
      a: ["Residual risk = the risk remaining after controls are applied.", "Re-score impact and likelihood after the controls.", "Compare with the risk matrix / risk appetite: if it falls in the acceptable band, accept and monitor; otherwise reject and treat further, transfer or avoid."] },
    { id: "q5", q: "Name the six components of an information system and give a risk for each.",
      a: ["People, procedures, data, software, hardware, networks.", "One risk from your register for each (e.g. people: phishing; networks: DDoS).", "This classification is required by rubric criterion 7."] },
    { id: "q6", q: "How does your enhanced approach improve confidentiality, integrity and availability?",
      a: ["C: e.g. app-based MFA and encryption reduce unauthorised disclosure.", "I: e.g. transaction signing and logging stop undetected changes.", "A: e.g. DDoS protection and DR site reduce downtime.", "Use the before/after statements from the CIA board."] },
    { id: "q7", q: "Why is SMS OTP considered weaker than app-based authentication?",
      a: ["SMS can be intercepted via SIM swap or SS7 weaknesses.", "Users can be tricked into reading the code to a fraudster (real-time phishing).", "App push / TOTP / transaction signing bind approval to the device and often to the transaction details."] },
    { id: "q8", q: "What are the authentication factor types, and which does {company} use for login?",
      a: ["Something you know (password/PIN), have (phone, token), are (biometrics).", "MFA = two or more different types.", "State exactly what you observed for {company} and cite the evidence."] },
    { id: "q9", q: "Which standards did you compare {company}'s customer policies against, and why those?",
      a: ["Saudi: NCA ECC, SAMA CSF (if banking/payments), PDPL for personal data.", "International: ISO/IEC 27001/27002, NIST CSF.", "Explain why each applies to this sector, and that you verified current versions on the official sites."] },
    { id: "q10", q: "What is the biggest security issue you found at {company}, and what is your evidence?",
      a: ["Name one issue clearly.", "Cite the source (page, screenshot in the appendix, news report).", "Link it to the risk ID in your register and its treatment."] },
    { id: "q11", q: "On your heat map, what do the arrows show?",
      a: ["Each arrow goes from the inherent position (before controls) to the residual position (after controls).", "Longer arrows toward the low corner = more effective treatment.", "Any risk with no movement needs justification."] },
    { id: "q12", q: "Who is accountable for implementing your plan, and how will it be monitored?",
      a: ["Accountabilities/mandates: e.g. CISO owns the plan, IT ops implements, risk committee approves.", "Resources and communication of the plan to staff and customers.", "Monitor, review and correct: KPIs, periodic reassessment, audits, incident reviews."] },
    { id: "q13", q: "What are the limitations of your analysis?",
      a: ["Based on public information and our own customer accounts only.", "No access to internal architecture, logs or audit reports.", "Ratings are estimates; a real assessment would validate them with the company."] },
    { id: "q14", q: "How does the PDPL affect how {company} handles customer data?",
      a: ["Lawful basis/consent and clear purposes for processing.", "Data subject rights (access, correction, destruction).", "Breach notification and safeguards; compare with what the privacy notice actually says."] },
    { id: "q15", q: "If you could fund only one control, which would it be and why?",
      a: ["Pick the control that reduces the highest risk score most.", "Justify with the residual score and the CIA properties it improves.", "Mention cost and ease of implementation."] }
  ];
  let order = CARDS.map((_, i) => i), pos = 0;
  const card = document.getElementById("flashcard");
  const fill = (s) => s.replace(/\{company\}/g, H.companyName() || H.t("your company", "شركتكم"));

  function renderCard() {
    const c = CARDS[order[pos]];
    card.classList.remove("flipped");
    document.getElementById("fc-idx").textContent = `CARD ${String(pos + 1).padStart(2, "0")} / ${CARDS.length}${S.pres.cards[c.id] ? " · ✓" : ""}`;
    document.getElementById("fc-q").textContent = fill(c.q);
    document.getElementById("fc-a").innerHTML = `<ul>${c.a.map((x) => `<li>${esc(fill(x))}</li>`).join("")}</ul>`;
    const known = !!S.pres.cards[c.id];
    const kb = document.getElementById("fc-known");
    kb.setAttribute("aria-pressed", String(known));
    kb.classList.toggle("primary", known);
    const n = CARDS.filter((x) => S.pres.cards[x.id]).length;
    document.getElementById("fc-score").innerHTML = `${n}<small>/${CARDS.length}</small>`;
    document.getElementById("fc-meter").style.width = (n / CARDS.length) * 100 + "%";
    card.setAttribute("aria-label", "Question: " + fill(c.q));
  }
  const flip = () => {
    card.classList.toggle("flipped");
    const c = CARDS[order[pos]];
    card.setAttribute("aria-label", card.classList.contains("flipped") ? "Answer: " + c.a.map(fill).join(" ") : "Question: " + fill(c.q));
  };
  card.addEventListener("click", flip);
  card.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") { e.preventDefault(); flip(); }
    if (e.key === "ArrowRight") { pos = (pos + 1) % CARDS.length; renderCard(); }
    if (e.key === "ArrowLeft") { pos = (pos - 1 + CARDS.length) % CARDS.length; renderCard(); }
  });
  document.getElementById("fc-flip").addEventListener("click", flip);
  document.getElementById("fc-next").addEventListener("click", () => { pos = (pos + 1) % CARDS.length; renderCard(); });
  document.getElementById("fc-prev").addEventListener("click", () => { pos = (pos - 1 + CARDS.length) % CARDS.length; renderCard(); });
  document.getElementById("fc-shuffle").addEventListener("click", () => {
    for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
    // unknown cards first
    order.sort((a, b) => (S.pres.cards[CARDS[a].id] ? 1 : 0) - (S.pres.cards[CARDS[b].id] ? 1 : 0));
    pos = 0; renderCard();
  });
  document.getElementById("fc-known").addEventListener("click", () => {
    const id = CARDS[order[pos]].id;
    S.pres.cards[id] = !S.pres.cards[id];
    H.save(); renderCard();
  });
  document.getElementById("fc-reset").addEventListener("click", () => { S.pres.cards = {}; H.save(); renderCard(); });

  function renderAll() { renderSlides(); renderLog(); renderCard(); paint(); }
  renderAll();
  document.addEventListener("hub:lang", renderAll);
  document.addEventListener("hub:external", renderAll);
})();
