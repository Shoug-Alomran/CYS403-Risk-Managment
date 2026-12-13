/* Home / Overview */
(function () {
  "use strict";
  const H = window.Hub, D = H.D, S = H.state;

  const MODULE_TEXT = {
    company: ["Pick one KSA entity from the nine allowed categories and lock it in.", "اختيار جهة سعودية واحدة من الفئات التسع."],
    rubric: ["Self-score all 12 report and 8 presentation criteria. Live totals /15 and /10.", "تقييم ذاتي لكل المعايير مع مجموع مباشر."],
    team: ["Member names, task assignment matrix and the week-by-week plan to Week 12.", "أسماء الأعضاء وتوزيع المهام والخطة الأسبوعية."],
    report: ["Required sections in order with page targets, guiding questions and Word setup.", "الأقسام المطلوبة بالترتيب مع عدد الصفحات."],
    "risk-plan": ["Risk register by six IS components, auto scoring and a 5x5 heat map.", "سجل المخاطر ومصفوفة الحرارة 5×5."],
    auth: ["Worksheet for login, transaction and confidentiality techniques.", "ورقة عمل لتقنيات المصادقة والسرية."],
    policy: ["Review customer security guidance against NCA ECC, SAMA CSF, PDPL, ISO 27001, NIST CSF.", "مراجعة إرشادات العملاء مقابل المعايير."],
    enhanced: ["Turn top risks into proposals and map them to Confidentiality, Integrity, Availability.", "تحويل أعلى المخاطر إلى مقترحات وربطها بـ CIA."],
    references: ["APA 7 auto-format, 20-30 target counter and 'cited in text?' tracking.", "تنسيق APA 7 وعداد المراجع."],
    presentation: ["Slide plan, rehearsal timer with 10/15 min warnings, and Q&A flashcards.", "خطة الشرائح ومؤقت التدريب وبطاقات الأسئلة."],
    concepts: ["Quick reference cards and a self-check quiz linked to the chapter breakdowns.", "بطاقات مراجعة سريعة واختبار ذاتي."]
  };

  function renderModules() {
    const items = H.NAV.flatMap((n) => n.items ? n.items.map((i) => Object.assign({ group: n.label.replace("/", "") }, i)) : []);
    H.mount("#modules", items.map((p) => {
      const t = MODULE_TEXT[p.id] || ["", ""];
      return `<a class="card hover" href="${H.href(p.path)}">
        <div class="item-header">ITEM_${p.idx} // ${p.group}</div>
        <h3 data-ar-text="${H.esc(p.ar)}">${H.esc(p.en)}</h3>
        <p class="small" style="margin:0" data-ar-text="${H.esc(t[1])}">${H.esc(t[0])}</p>
      </a>`;
    }).join(""));
  }

  function renderProgress() {
    const p = H.progress();
    const pct = Math.round(p.overall * 100);
    document.getElementById("overall-pct").innerHTML = `${pct}<small>%</small>`;
    const m = document.getElementById("overall-meter");
    m.setAttribute("aria-valuenow", pct);
    m.firstElementChild.style.width = pct + "%";
    H.mount("#area-meters", p.areas.map((a) => {
      const v = Math.round(a.v * 100);
      return `<div class="meter-row"><a href="${H.href(a.href)}" data-ar-text="${H.esc(a.ar)}">${H.esc(a.en)}</a>
        <div class="meter" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${v}" aria-label="${H.esc(a.en)}"><span style="width:${v}%"></span></div>
        <span class="pct">${v}%</span></div>`;
    }).join(""));
    return pct;
  }

  /* --- deadlines --- */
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
    return [["D", p.d, "يوم"], ["H", p.h, "ساعة"], ["M", p.m, "دقيقة"], ["S", p.s, "ثانية"]]
      .map(([k, v, ar]) => `<div class="data-block"><span class="k" data-ar-text="${ar}">${k === "D" ? "Days" : k === "H" ? "Hours" : k === "M" ? "Minutes" : "Seconds"}</span><span class="v">${String(v).padStart(2, "0")}</span></div>`).join("");
  }
  function renderCountdowns() {
    H.mount("#cd-submit", cdBlocks(S.meta.deadline));
    H.mount("#cd-pres", cdBlocks(S.meta.presentation));
  }
  document.addEventListener("hub:tick", renderCountdowns);

  /* --- terminal --- */
  function termLines(pct) {
    const real = S.risks.filter((r) => !r.example);
    const cov = D.COMPONENTS.filter((c) => real.some((r) => r.component === c.id)).length;
    const cited = S.refs.filter((r) => r.cited).length;
    const company = H.companyName();
    const cd = H.countdownParts(S.meta.deadline);
    return [
      ["> mounting CYS403_PROJECT/ ...", "ok", " OK"],
      ["> loading rubric ... 12 report + 8 presentation criteria", "ok", " OK"],
      ["> target entity: " + (company || "UNSET"), company ? "ok" : "warn", company ? " LOCKED" : " [choose one]"],
      [`> risk register: ${real.length} risks, components ${cov}/6`, cov === 6 ? "ok" : "warn", cov === 6 ? " OK" : " GAPS"],
      [`> references cited: ${cited} (target 20-30)`, cited >= 20 && S.refs.length <= 30 ? "ok" : "warn", cited >= 20 ? " OK" : " LOW"],
      ["> deadline: " + (!cd ? "UNSET" : cd.past ? "PASSED" : `T-${cd.d}D ${cd.h}H`), cd && !cd.past ? "ok" : "warn", ""],
      ["> plagiarism threshold: 5% ... hard limit", "err", " ENFORCED"],
      [`> overall progress: ${pct}%`, "ok", ""]
    ];
  }

  let typingTimer = null;
  function renderTerminal(pct) {
    const el = document.getElementById("term");
    clearTimeout(typingTimer);
    const lines = termLines(pct);
    const lineHTML = (l) => `${H.esc(l[0])}<span class="${l[1]}">${H.esc(l[2])}</span>\n`;
    if (H.reducedMotion()) {
      el.innerHTML = lines.map(lineHTML).join("") + '<span class="cursor"></span>';
      return;
    }
    let i = 0, c = 0, done = "";
    el.innerHTML = "";
    (function step() {
      if (i >= lines.length) { el.innerHTML = done + '<span class="cursor"></span>'; return; }
      const txt = lines[i][0];
      c += 3;
      if (c >= txt.length) {
        done += lineHTML(lines[i]);
        i++; c = 0;
        el.innerHTML = done + '<span class="cursor"></span>';
        typingTimer = setTimeout(step, 140);
      } else {
        el.innerHTML = done + H.esc(txt.slice(0, c)) + '<span class="cursor"></span>';
        typingTimer = setTimeout(step, 18);
      }
    })();
  }

  function renderAll(animate) {
    renderModules();
    const pct = renderProgress();
    renderCountdowns();
    if (animate) renderTerminal(pct);
  }

  renderAll(true);
  document.addEventListener("hub:lang", () => renderAll(false));
  document.addEventListener("hub:external", () => renderAll(true));
})();
