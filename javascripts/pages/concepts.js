/* Concept Review */
(function () {
  "use strict";
  const H = window.Hub, D = H.D, S = H.state, esc = H.esc;

  const CARDS = [
    { id: "formula", en: "Risk = Likelihood × Impact", ar: "الخطر = الاحتمالية × الأثر", ch: [5, 6],
      body: ["Likelihood: how probable it is that a threat exploits a vulnerability (1 Rare to 5 Almost certain).",
        "Impact: how bad the consequence is for the organisation (1 Insignificant to 5 Severe).",
        "Score 1-25, placed on a risk matrix to get a level (Low, Medium, High, Critical) that drives the decision."],
      eg: "Smishing to steal OTPs: likelihood 4 × impact 5 = 20, Critical." },
    { id: "tvr", en: "Threat vs vulnerability vs risk", ar: "التهديد مقابل الثغرة مقابل الخطر", ch: [4, 6],
      body: ["Threat: an object, person or event that could cause harm to an asset.",
        "Vulnerability: a weakness that a threat could exploit.",
        "Risk: the chance of loss when a threat exploits a vulnerability, combined with how much it would hurt."],
      eg: "Threat: DDoS group. Vulnerability: no traffic scrubbing. Risk: the app is unavailable during peak hours." },
    { id: "strategies", en: "Risk control strategies", ar: "استراتيجيات التحكم في المخاطر", ch: [7],
      body: ["Avoid / defend: prevent exploitation, or stop the risky activity altogether.",
        "Transfer: shift the risk to another party (insurance, outsourcing, contracts).",
        "Mitigate: reduce the impact or likelihood with controls and planning (e.g. IRP, DRP, BCP).",
        "Accept: an informed decision to do nothing further, documented and monitored."],
      eg: "Retiring a legacy portal is avoidance; cyber insurance is transfer." },
    { id: "residual", en: "Residual risk", ar: "الخطر المتبقي", ch: [7],
      body: ["The risk that remains after controls are applied; it is never zero.",
        "Re-score likelihood and impact after the controls and compare with the risk matrix / risk appetite.",
        "Decision on the residual: accept, transfer, avoid, or reject it and treat further."],
      eg: "Phishing 20 (Critical) → with awareness + transaction-bound OTP → 8 (Medium), accepted with monitoring." },
    { id: "components", en: "Six IS components", ar: "مكونات نظام المعلومات الستة", ch: [4, 6],
      body: ["People: employees, customers, third parties.", "Procedures: business and security processes.",
        "Data: in storage, processing and transmission.", "Software: applications, OS, security components.",
        "Hardware: servers, devices, peripherals.", "Networks: internal networks, internet connections, cloud links."],
      eg: "Classify every risk in the register under exactly one primary component (rubric criterion 7)." },
    { id: "cia", en: "CIA triad", ar: "ثلاثية CIA", ch: [9, 10],
      body: ["Confidentiality: only authorised parties can access information.",
        "Integrity: information and transactions are accurate, complete and not altered without authorisation.",
        "Availability: authorised users can access the service and data when needed."],
      eg: "MFA → C; transaction signing → I; DDoS protection and DRP/BCP → A." },
    { id: "auth", en: "Authentication factors", ar: "عوامل المصادقة", ch: [7, 9],
      body: ["Something you know: password, PIN, security answer.",
        "Something you have: phone (OTP, app push), hardware token, smart card.",
        "Something you are: fingerprint, face.",
        "MFA combines two or more different types; two passwords is not MFA."],
      eg: "Password + Nafath approval on a registered phone = know + have." },
    { id: "plans", en: "Policies, IRP, DRP and BCP", ar: "السياسات وخطط الاستجابة والتعافي والاستمرارية", ch: [9, 10],
      body: ["Policy: management's statement of what must be done; standards and guidelines support it.",
        "IRP: detect, contain and recover from incidents.",
        "DRP: restore IT systems after a disaster.", "BCP: keep critical business functions running."],
      eg: "Your mitigation and 'monitor, review and correct' sections should reference these plans." }
  ];

  const QUIZ = [
    { q: "A risk has likelihood 3 and impact 4. Using this hub's matrix, what is its level?", o: ["Low", "Medium", "High", "Critical"], c: 2, why: "3 × 4 = 12, which falls in the High band (10-16)." },
    { q: "Customers share OTP codes with callers pretending to be the bank. In risk terms, the customers' behaviour is the…", o: ["Threat", "Vulnerability", "Impact", "Control"], c: 1, why: "It is the weakness the threat (the fraudster) exploits." },
    { q: "Buying cyber insurance for a data breach is an example of which control strategy?", o: ["Avoid / defend", "Transfer", "Mitigate", "Accept"], c: 1, why: "The financial consequence is shifted to another party." },
    { q: "A company shuts down an old, unpatchable web portal. Which strategy is this?", o: ["Avoid / defend", "Transfer", "Mitigate", "Accept"], c: 0, why: "Removing the risky activity avoids the risk entirely." },
    { q: "What is residual risk?", o: ["The risk before any controls", "The risk left after controls are applied", "A risk transferred to an insurer", "A risk with zero impact"], c: 1, why: "Residual = what remains after treatment; it is compared with the risk matrix to decide again." },
    { q: "After mitigation a risk is still High. Which residual decision fits best if the organisation's appetite is Medium?", o: ["Accept it", "Reject it and treat further", "Ignore it", "Delete it from the register"], c: 1, why: "Residual above appetite should not be accepted without strong justification; treat further, transfer or avoid." },
    { q: "Which of these is NOT one of the six information system components?", o: ["Procedures", "Networks", "Policies", "Data"], c: 2, why: "The six are people, procedures, data, software, hardware and networks." },
    { q: "Staff being tricked into resetting a customer's account belongs mainly to which component?", o: ["Hardware", "People", "Networks", "Software"], c: 1, why: "The weakness is human (social engineering), so People. A weak verification process could also be Procedures." },
    { q: "Transaction signing that binds an approval code to the amount and beneficiary mainly protects…", o: ["Availability", "Integrity", "Confidentiality only", "None of CIA"], c: 1, why: "It prevents an attacker from altering the transaction without detection." },
    { q: "A DDoS attack mainly threatens…", o: ["Confidentiality", "Integrity", "Availability", "Non-repudiation only"], c: 2, why: "It stops legitimate users reaching the service." },
    { q: "Password + fingerprint is…", o: ["Single-factor", "Two-factor (know + are)", "Two-factor (have + have)", "Not authentication"], c: 1, why: "Two different factor types: something you know and something you are." },
    { q: "Password + security question is…", o: ["Multi-factor", "Single-factor (both 'know')", "Biometric", "Device binding"], c: 1, why: "Both are something you know, so it is still a single factor type." }
  ];

  function renderCards() {
    H.mount("#concept-cards", CARDS.map((c, i) => `
      <article class="card hover" id="c-${c.id}">
        <div class="item-header">CARD_0${i + 1} // CONCEPT</div>
        <h3 data-ar-text="${esc(c.ar)}">${esc(c.en)}</h3>
        <ul>${c.body.map((b) => `<li>${esc(b)}</li>`).join("")}</ul>
        <p class="small" style="margin:0"><span class="mono accent">EXAMPLE:</span> ${esc(c.eg)}</p>
        <div class="card-foot">${c.ch.map((n) => `<a class="btn sm" href="${D.chapterUrl(n)}">${esc(D.CHAPTERS[n].en)} ↗</a>`).join("")}</div>
      </article>`).join(""));
  }

  let answers = {};
  function renderQuiz() {
    const score = Object.keys(answers).filter((k) => answers[k] === QUIZ[k].c).length;
    const done = Object.keys(answers).length;
    if (done === QUIZ.length && score > (S.quiz.best || 0)) { S.quiz.best = score; H.save(); }
    if (done === QUIZ.length) { S.quiz.last = score; H.save(); }
    document.getElementById("quiz-tag").textContent = `BEST ${S.quiz.best || 0}/${QUIZ.length}`;
    H.mount("#quiz-stats", `
      <div class="data-block"><span class="k" data-ar-text="الدرجة">Score</span><span class="v">${score}<small>/${QUIZ.length}</small></span></div>
      <div class="data-block"><span class="k" data-ar-text="مُجاب">Answered</span><span class="v">${done}<small>/${QUIZ.length}</small></span></div>
      <div class="data-block"><span class="k" data-ar-text="الأفضل">Best</span><span class="v">${S.quiz.best || 0}<small>/${QUIZ.length}</small></span></div>`);
    H.mount("#quiz-body", QUIZ.map((x, i) => {
      const a = answers[i];
      return `<div class="card quiz-q" data-q="${i}">
        <div class="item-header">Q_${String(i + 1).padStart(2, "0")}</div>
        <p style="color:var(--text-primary);margin:.25rem 0 0" id="q-${i}">${esc(x.q)}</p>
        <div class="quiz-opts" role="group" aria-labelledby="q-${i}">${x.o.map((o, j) => {
          let cls = "";
          if (a !== undefined) { if (j === x.c) cls = "correct"; else if (j === a) cls = "wrong"; }
          return `<button type="button" data-o="${j}" class="${cls}" ${a !== undefined ? "disabled" : ""}><span class="mono muted">${String.fromCharCode(65 + j)})</span> ${esc(o)}</button>`;
        }).join("")}</div>
        ${a !== undefined ? `<p class="quiz-feedback" role="status"><strong class="${a === x.c ? "" : "accent"}">${a === x.c ? "✓ Correct." : "✕ Not quite."}</strong> ${esc(x.why)}</p>` : ""}
      </div>`;
    }).join(""));
  }

  document.getElementById("quiz-body").addEventListener("click", (e) => {
    const b = e.target.closest("[data-o]");
    if (!b) return;
    const qi = Number(b.closest("[data-q]").dataset.q);
    if (answers[qi] !== undefined) return;
    answers[qi] = Number(b.dataset.o);
    renderQuiz();
    const fb = document.querySelector(`[data-q="${qi}"] .quiz-feedback`);
    if (fb) fb.setAttribute("tabindex", "-1"), fb.focus({ preventScroll: true });
  });
  document.getElementById("quiz-reset").addEventListener("click", () => { answers = {}; renderQuiz(); document.getElementById("quiz").scrollIntoView(); });

  function render() { renderCards(); renderQuiz(); }
  render();
  document.addEventListener("hub:lang", render);
})();
