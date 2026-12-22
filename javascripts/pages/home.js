/* Home / Overview */
(function () {
  "use strict";
  const H = window.Hub, D = H.D, S = H.state, esc = H.esc;

  const inh = (r) => (r.impact && r.likelihood ? r.impact * r.likelihood : 0);
  const res = (r) => (r.rImpact && r.rLikelihood ? r.rImpact * r.rLikelihood : 0);
  const lvlName = (s) => { const L = D.level(s); return L ? H.t(L.en, L.ar) : "—"; };

  /* Used for the hero preview until the group has scored its own risks. */
  const DEMO = [
    { code: "R-01", asset: "Smishing to steal OTPs", impact: 5, likelihood: 4, rImpact: 4, rLikelihood: 2 },
    { code: "R-03", asset: "Customer PII breach", impact: 5, likelihood: 3, rImpact: 5, rLikelihood: 1 },
    { code: "R-07", asset: "DDoS on public API", impact: 4, likelihood: 3, rImpact: 3, rLikelihood: 2 },
    { code: "R-05", asset: "Legacy portal exploit", impact: 4, likelihood: 4, rImpact: 1, rLikelihood: 1 }
  ];

  /* ---------------- hero visual: live 5x5 heat map ---------------- */
  function renderVisual() {
    const scored = S.risks.filter((r) => inh(r) && res(r)).sort((a, b) => inh(b) - inh(a));
    const list = (scored.length ? scored : DEMO).slice(0, 4);
    const W = 600, Hh = 500, C = 66, X0 = 150, Y0 = 88;
    const cx = (l) => X0 + (l - 0.5) * C, cy = (i) => Y0 + (5 - i + 0.5) * C;
    const VAR = { low: "--lvl-low", medium: "--lvl-med", high: "--lvl-high", critical: "--lvl-crit" };
    let svg = `<svg viewBox="0 0 ${W} ${Hh}" aria-hidden="true" preserveAspectRatio="xMidYMid meet">`;
    for (let i = 1; i <= 5; i++) for (let l = 1; l <= 5; l++) {
      const L = D.level(i * l);
      svg += `<rect class="hv-cell" x="${X0 + (l - 1) * C + 3}" y="${Y0 + (5 - i) * C + 3}" width="${C - 6}" height="${C - 6}" rx="8" style="fill:var(${VAR[L.id]});fill-opacity:.13"/>`;
    }
    svg += `<text x="${X0}" y="${Y0 + C * 5 + 30}" text-anchor="start" style="font:600 11px var(--font-mono);fill:var(--text-3);letter-spacing:.12em">LIKELIHOOD →</text>`;
    svg += `<text transform="translate(${X0 - 22} ${Y0 + C * 2.5}) rotate(-90)" text-anchor="middle" style="font:600 11px var(--font-mono);fill:var(--text-3);letter-spacing:.12em">IMPACT →</text>`;
    // links first, then nodes
    const jitter = [[0, 0], [10, -8], [-10, 8], [8, 10]];
    list.forEach((r, k) => {
      const [jx, jy] = jitter[k];
      const x1 = cx(r.likelihood) + jx, y1 = cy(r.impact) + jy, x2 = cx(r.rLikelihood) + jx, y2 = cy(r.rImpact) + jy;
      svg += `<line class="hv-link${k === 0 ? " main" : ""}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`;
    });
    list.forEach((r, k) => {
      const [jx, jy] = jitter[k];
      const x1 = cx(r.likelihood) + jx, y1 = cy(r.impact) + jy, x2 = cx(r.rLikelihood) + jx, y2 = cy(r.rImpact) + jy;
      svg += `<circle class="hv-node-res" cx="${x2}" cy="${y2}" r="7"/>`;
      if (k === 0) svg += `<circle class="hv-halo" cx="${x1}" cy="${y1}" r="26"/><circle class="hv-ring" cx="${x1}" cy="${y1}" r="14"/>`;
      svg += `<circle class="hv-node-in" cx="${x1}" cy="${y1}" r="${k === 0 ? 11 : 8}"/><circle cx="${x1}" cy="${y1}" r="${k === 0 ? 4 : 3}" fill="#fff"/>`;
    });
    svg += "</svg>";

    const top = list.slice().sort((a, b) => (inh(b) - res(b)) - (inh(a) - res(a)))[0];
    const count = S.risks.filter((r) => !r.example).length;
    const demo = !scored.length;
    document.getElementById("hero-visual").innerHTML = svg + `
      <div class="hv-chip tl"><div class="lbl"><span class="dot"></span>${demo ? "PREVIEW_DATA" : "RISKS_TRACKED"}</div><b>${demo ? "4 EXAMPLE RISKS" : `${S.risks.length} ACTIVE${count !== S.risks.length ? ` · ${count} OURS` : ""}`}</b></div>
      <div class="hv-chip br"><div class="lbl"><span class="dot red"></span>RISK TREATED <span style="margin-inline-start:auto;color:var(--text-2)">−${inh(top) - res(top)} pts</span></div>
        <div>${esc(top.code)} · ${esc(String(top.asset).toUpperCase().slice(0, 28))}</div>
        <b>${esc(lvlName(inh(top)))} → ${esc(lvlName(res(top)))}</b></div>`;
    document.getElementById("hero-visual").setAttribute("aria-label",
      `Risk heat map preview: ${list.length} ${demo ? "example " : ""}risks plotted from inherent to residual position. Largest reduction: ${top.code}, ${lvlName(inh(top))} to ${lvlName(res(top))}.`);
  }

  /* ---------------- module cards ---------------- */
  const MODULE_TEXT = {
    company: ["Pick one KSA entity from the nine allowed categories, compare public security info and lock it in.", "اختيار جهة سعودية واحدة من الفئات التسع."],
    rubric: ["Self-score all 12 report and 8 presentation criteria with live totals out of 15 and 10.", "تقييم ذاتي لكل المعايير مع مجموع مباشر."],
    team: ["Member names, the task assignment matrix and a week-by-week plan to the Week 12 deadline.", "أسماء الأعضاء وتوزيع المهام والخطة الأسبوعية."],
    report: ["The nine required sections in order, page budget, guiding questions and Word setup.", "الأقسام المطلوبة بالترتيب مع عدد الصفحات."],
    "risk-plan": ["Risk register by the six IS components, automatic scoring and a 5×5 heat map.", "سجل المخاطر ومصفوفة الحرارة 5×5."],
    auth: ["Evaluate login, transaction and data confidentiality techniques with evidence.", "ورقة عمل لتقنيات المصادقة والسرية."],
    policy: ["Review customer security guidance against NCA ECC, SAMA CSF, PDPL, ISO 27001 and NIST CSF.", "مراجعة إرشادات العملاء مقابل المعايير."],
    enhanced: ["Turn top risks into proposals and show how each improves C, I and A.", "تحويل أعلى المخاطر إلى مقترحات وربطها بـ CIA."],
    references: ["APA 7 auto-format, a 20-30 counter and 'cited in text?' tracking.", "تنسيق APA 7 وعداد المراجع."],
    presentation: ["Slide plan, rehearsal timer with 10 and 15 minute warnings, and Q&A flashcards.", "خطة الشرائح ومؤقت التدريب وبطاقات الأسئلة."],
    concepts: ["Reference cards and a self-check quiz linked to the chapter breakdowns.", "بطاقات مراجعة سريعة واختبار ذاتي."]
  };
  const AREA_FOR = { company: "company", rubric: "rubric", team: "timeline", report: "report", "risk-plan": "risk", auth: "auth", policy: "policy", enhanced: "enhanced", references: "refs", presentation: "pres" };

  function renderModules(areas) {
    const byId = Object.fromEntries(areas.map((a) => [a.id, a.v]));
    const items = H.NAV.flatMap((n) => (n.items ? n.items.map((i) => Object.assign({ phase: n.en, phaseAr: n.ar }, i)) : []));
    H.mount("#modules", items.map((p) => {
      const t = MODULE_TEXT[p.id] || ["", ""];
      const v = p.id === "concepts" ? (S.quiz.best || 0) / 12 : byId[AREA_FOR[p.id]] || 0;
      const pct = Math.round(v * 100);
      return `<a class="card hover" href="${H.href(p.path)}">
        <div class="item-header">MODULE ${p.idx}</div>
        <h3 data-ar-text="${esc(p.ar)}">${esc(p.en)}</h3>
        <p class="small" style="margin:0" data-ar-text="${esc(t[1])}">${esc(t[0])}</p>
        <div class="card-meta"><span data-ar-text="${esc(p.phaseAr)}">${esc(p.phase)}</span><span class="sep">·</span><span class="pts">${pct}%</span><span class="sep">·</span><span>${pct >= 100 ? H.t("Done", "مكتمل") : pct > 0 ? H.t("In progress", "قيد التنفيذ") : H.t("Not started", "لم يبدأ")}</span></div>
        <span class="link-arrow" style="margin-top:.8rem"><span data-ar-text="فتح">Open</span> →</span>
      </a>`;
    }).join(""));
  }

  /* ---------------- progress + top risks ---------------- */
  function renderProgress() {
    const p = H.progress();
    const pct = Math.round(p.overall * 100);
    document.getElementById("overall-pct").innerHTML = `${pct}<small>%</small>`;
    document.getElementById("status-pct").textContent = pct + "%";
    const m = document.getElementById("overall-meter");
    m.setAttribute("aria-valuenow", pct);
    m.firstElementChild.style.width = pct + "%";
    H.mount("#area-meters", p.areas.map((a) => {
      const v = Math.round(a.v * 100);
      return `<div class="meter-row"><a href="${H.href(a.href)}" data-ar-text="${esc(a.ar)}">${esc(a.en)}</a>
        <div class="meter" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${v}" aria-label="${esc(a.en)}"><span style="width:${v}%"></span></div>
        <span class="pct">${v}%</span></div>`;
    }).join(""));
    return p.areas;
  }

  function renderTopRisks() {
    const top = S.risks.filter((r) => inh(r)).sort((a, b) => inh(b) - inh(a)).slice(0, 6);
    if (!top.length) {
      H.mount("#top-risks", `<div style="padding:1.25rem"><p style="margin:0"><a href="risk-plan/" data-ar-text="افتحوا منصة المخاطر">Open the risk workbench</a> <span data-ar-text="لتسجيل أول خطر.">to log your first risk.</span></p></div>`);
      return;
    }
    H.mount("#top-risks", top.map((r, i) => {
      const L = D.level(inh(r)), R = D.level(res(r));
      return `<div class="board-row">
        <span class="rank">#${i + 1}</span>
        <span class="name" title="${esc(r.threat || "")}">${esc(r.code)} · ${esc(r.asset)}${r.example ? ` <span class="badge example" style="height:20px">EX</span>` : ""}</span>
        <span class="sub">${R ? `→ ${esc(H.t(R.en, R.ar))}` : H.t("no residual", "بلا متبقٍ")}</span>
        <span class="lvl ${L.id}">${inh(r)} ${esc(H.t(L.en, L.ar))}</span>
      </div>`;
    }).join(""));
  }

  /* ---------------- deadlines ---------------- */
  const dl = document.getElementById("deadline-input");
  const pr = document.getElementById("pres-input");
  dl.value = S.meta.deadline || "";
  pr.value = S.meta.presentation || "";
  dl.addEventListener("change", () => { S.meta.deadline = dl.value; H.save(); renderCountdowns(); });
  pr.addEventListener("change", () => { S.meta.presentation = pr.value; H.save(); renderCountdowns(); });

  function cdBlocks(iso) {
    const p = H.countdownParts(iso);
    if (!p) return `<div class="data-block" style="grid-column:1/-1"><span class="k">STATUS</span><span class="v" style="font-size:1.1rem" data-ar-text="لم يُحدَّد التاريخ">Date not set</span></div>`;
    if (p.past) return `<div class="data-block" style="grid-column:1/-1"><span class="k">STATUS</span><span class="v accent" data-ar-text="انتهى الموعد">Passed</span></div>`;
    return [["Days", p.d, "يوم"], ["Hours", p.h, "ساعة"], ["Minutes", p.m, "دقيقة"], ["Seconds", p.s, "ثانية"]]
      .map(([k, v, ar]) => `<div class="data-block"><span class="k" data-ar-text="${ar}">${k}</span><span class="v">${String(v).padStart(2, "0")}</span></div>`).join("");
  }
  function renderCountdowns() {
    H.mount("#cd-submit", cdBlocks(S.meta.deadline));
    H.mount("#cd-pres", cdBlocks(S.meta.presentation));
  }
  document.addEventListener("hub:tick", renderCountdowns);

  function renderAll() {
    renderVisual();
    const areas = renderProgress();
    renderModules(areas);
    renderTopRisks();
    renderCountdowns();
  }
  renderAll();
  document.addEventListener("hub:lang", renderAll);
  document.addEventListener("hub:theme", renderVisual);
  document.addEventListener("hub:external", renderAll);
})();
