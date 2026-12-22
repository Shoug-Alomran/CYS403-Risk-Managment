/* Risk Management Plan Workbench */
(function () {
  "use strict";
  const H = window.Hub, D = H.D, S = H.state, esc = H.esc;

  const IMPACT = ["", "Insignificant", "Minor", "Moderate", "Major", "Severe"];
  const LIKELIHOOD = ["", "Rare", "Unlikely", "Possible", "Likely", "Almost certain"];
  const STRATEGIES = [
    { v: "", en: "-- strategy --", ar: "-- الاستراتيجية --" },
    { v: "avoid", en: "Avoid / defend", ar: "تجنب / دفاع" },
    { v: "transfer", en: "Transfer", ar: "نقل" },
    { v: "mitigate", en: "Mitigate", ar: "تخفيف" },
    { v: "accept", en: "Accept", ar: "قبول" }
  ];
  const DECISIONS = [
    { v: "", en: "-- decision --", ar: "-- القرار --" },
    { v: "accept", en: "Accept", ar: "قبول" },
    { v: "transfer", en: "Transfer", ar: "نقل" },
    { v: "avoid", en: "Avoid", ar: "تجنب" },
    { v: "reject", en: "Reject (treat further)", ar: "رفض (معالجة إضافية)" }
  ];
  const label = (list, v) => { const o = list.find((x) => x.v === v); return o && v ? H.t(o.en, o.ar) : "—"; };
  const comp = (id) => D.COMPONENTS.find((c) => c.id === id);

  /* ---------- examples (clearly labelled; deletable) ---------- */
  const EXAMPLES = [
    { component: "people", asset: "Customers' accounts", threat: "Smishing (SMS phishing) impersonating the company to steal OTP codes",
      cause: "Fraud gangs; convincing messages using the company's name", vulnerability: "Customers share OTPs; low security awareness",
      impact: 5, likelihood: 4, strategy: "mitigate", controls: "Awareness campaigns in app and SMS\n'Never share this code' text in every OTP message\nShow amount and beneficiary in the OTP message",
      rImpact: 4, rLikelihood: 2, decision: "accept", cia: { c: true, i: true, a: false } },
    { component: "procedures", asset: "Account recovery process", threat: "Social engineering of call-centre staff to reset a victim's account",
      cause: "Attackers with leaked personal data", vulnerability: "Caller verified only with personal details",
      impact: 4, likelihood: 3, strategy: "mitigate", controls: "Identity verification through the national SSO for recovery\nCall-back to the registered number\nStaff social-engineering training",
      rImpact: 4, rLikelihood: 1, decision: "accept", cia: { c: true, i: true, a: false } },
    { component: "data", asset: "Customer personal data (PII) database", threat: "Data breach and exfiltration",
      cause: "External attacker or malicious insider", vulnerability: "Over-broad access; encryption at rest not disclosed",
      impact: 5, likelihood: 3, strategy: "mitigate", controls: "Encryption at rest with managed keys\nLeast-privilege access reviews\nData loss prevention and PDPL breach-response procedure",
      rImpact: 5, rLikelihood: 1, decision: "accept", cia: { c: true, i: false, a: false } },
    { component: "software", asset: "Mobile app and public API", threat: "Exploitation of a vulnerable third-party library or broken API authorisation",
      cause: "Slow patching; attackers scanning for known CVEs", vulnerability: "Unpatched dependency; missing object-level authorisation checks",
      impact: 4, likelihood: 3, strategy: "mitigate", controls: "Dependency scanning in the build pipeline\nAnnual penetration test and secure code review\nResponsible disclosure programme",
      rImpact: 4, rLikelihood: 2, decision: "accept", cia: { c: true, i: true, a: false } },
    { component: "software", asset: "Legacy web portal (old version)", threat: "Exploitation of an unsupported CMS still online",
      cause: "Vendor no longer releases patches", vulnerability: "End-of-life software exposed to the internet",
      impact: 4, likelihood: 4, strategy: "avoid", controls: "Decommission the legacy portal\nRedirect users to the current platform",
      rImpact: 1, rLikelihood: 1, decision: "accept", cia: { c: true, i: true, a: true } },
    { component: "hardware", asset: "Data-centre servers", threat: "Hardware failure or power outage at the primary site",
      cause: "Equipment ageing; single-site hosting", vulnerability: "No geographically separate recovery site",
      impact: 4, likelihood: 2, strategy: "transfer", controls: "Move hosting to a provider with an availability SLA\nCyber/business-interruption insurance\nTested disaster recovery plan",
      rImpact: 3, rLikelihood: 1, decision: "accept", cia: { c: false, i: false, a: true } },
    { component: "networks", asset: "Public website and API", threat: "Distributed denial-of-service (DDoS) during peak periods",
      cause: "Hacktivists or extortion groups", vulnerability: "Limited traffic-scrubbing capacity",
      impact: 4, likelihood: 3, strategy: "mitigate", controls: "CDN with DDoS protection\nRate limiting and web application firewall\nIncident response runbook for DDoS",
      rImpact: 3, rLikelihood: 2, decision: "accept", cia: { c: false, i: false, a: true } }
  ];

  function nextCode() {
    const n = S.risks.reduce((m, r) => Math.max(m, parseInt(String(r.code || "").replace(/\D/g, ""), 10) || 0), 0) + 1;
    return "R-" + String(n).padStart(2, "0");
  }
  function addExamples() {
    EXAMPLES.forEach((e) => S.risks.push(Object.assign({ id: H.uid("risk"), code: nextCode(), example: true, owner: "" }, JSON.parse(JSON.stringify(e)))));
  }
  if (!S.meta.seeded) { addExamples(); S.meta.seeded = true; H.save(); }

  S.method = S.method || {};

  /* ---------- scoring ---------- */
  const score = (i, l) => (i && l ? Number(i) * Number(l) : 0);
  const inh = (r) => score(r.impact, r.likelihood);
  const res = (r) => score(r.rImpact, r.rLikelihood);
  function lvlBadge(s) {
    const L = D.level(s);
    if (!L) return `<span class="lvl none">—</span>`;
    return `<span class="lvl ${L.id}" title="score ${s}">${s} ${H.t(L.en, L.ar)}</span>`;
  }

  /* ---------- filters ---------- */
  const view = { comp: "all", cell: null, q: "", showIn: true, showRes: true, arrows: true };

  function filtered(ignoreCell) {
    const q = view.q.toLowerCase();
    return S.risks.filter((r) => {
      if (view.comp !== "all" && r.component !== view.comp) return false;
      if (!ignoreCell && view.cell) {
        const [l, i] = view.cell;
        const hit = (Number(r.likelihood) === l && Number(r.impact) === i) || (Number(r.rLikelihood) === l && Number(r.rImpact) === i);
        if (!hit) return false;
      }
      if (q) {
        const hay = [r.code, r.asset, r.threat, r.cause, r.vulnerability, r.controls].join(" ").toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }

  /* ---------- stats & coverage ---------- */
  function renderStats() {
    const all = S.risks;
    const real = all.filter((r) => !r.example);
    const covered = D.COMPONENTS.filter((c) => real.some((r) => r.component === c.id));
    const hi = all.filter((r) => inh(r) >= 10).length;
    const avg = (f) => { const xs = all.map(f).filter(Boolean); return xs.length ? (xs.reduce((a, b) => a + b, 0) / xs.length).toFixed(1) : "—"; };
    document.getElementById("risk-count-tag").textContent = `${all.length} ${H.t("RISKS", "مخاطر")}${all.some((r) => r.example) ? " · " + H.t("INCL. EXAMPLES", "تشمل أمثلة") : ""}`;
    H.mount("#risk-stats", `
      <div class="data-block"><span class="k" data-ar-text="المخاطر">Risks</span><span class="v">${real.length}<small> + ${all.length - real.length} ex.</small></span></div>
      <div class="data-block"><span class="k" data-ar-text="المكونات المغطاة">Components covered</span><span class="v">${covered.length}<small>/6</small></span></div>
      <div class="data-block"><span class="k" data-ar-text="مرتفع أو حرج">High / critical</span><span class="v">${hi}</span></div>
      <div class="data-block"><span class="k" data-ar-text="متوسط الدرجة الأصلية">Avg inherent</span><span class="v">${avg(inh)}</span></div>
      <div class="data-block"><span class="k" data-ar-text="متوسط الدرجة المتبقية">Avg residual</span><span class="v">${avg(res)}</span></div>`);

    const missing = D.COMPONENTS.filter((c) => !real.some((r) => r.component === c.id));
    if (!missing.length) {
      H.mount("#coverage", `<div class="alert-banner info"><span class="tag">COVERAGE_OK</span><p data-ar-text="كل المكونات الستة لديها خطر واحد على الأقل.">All six IS components have at least one of your own risks.</p></div>`);
    } else {
      H.mount("#coverage", `<div class="alert-banner warn" role="status"><span class="tag">COVERAGE_GAP</span><p>
        <span data-ar-text="مكونات بلا مخاطر (الأمثلة لا تُحتسب):">Components with no risk of your own (examples do not count):</span>
        <strong>${missing.map((c) => esc(H.t(c.en, c.ar))).join(", ")}</strong>.
        <span data-ar-text="المعيار 7 يتطلب تصنيف المخاطر حسب المكونات الستة.">Criterion 7 requires risks classified by all six components.</span></p></div>`);
    }
  }

  /* ---------- component filter bar ---------- */
  function renderFilter() {
    const btn = (id, text, ar, n) => `<button type="button" data-comp="${id}" aria-pressed="${view.comp === id}"><span data-ar-text="${esc(ar)}">${esc(text)}</span><span class="count">${n}</span></button>`;
    H.mount("#comp-filter", btn("all", "All", "الكل", S.risks.length) +
      D.COMPONENTS.map((c) => btn(c.id, c.en, c.ar, S.risks.filter((r) => r.component === c.id).length)).join(""));
  }

  /* ---------- heat map ---------- */
  const LVL_VAR = { low: "--lvl-low", medium: "--lvl-med", high: "--lvl-high", critical: "--lvl-crit" };
  function renderHeatmap() {
    const ML = 64, MT = 12, C = 76, W = ML + C * 5 + 12, Hh = MT + C * 5 + 52;
    const cx = (l) => ML + (l - 1) * C + C / 2;
    const cy = (i) => MT + (5 - i) * C + C / 2;
    const list = filtered(true);
    let svg = `<svg viewBox="0 0 ${W} ${Hh}" role="group" aria-label="Risk heat map: likelihood on the horizontal axis, impact on the vertical axis">
      <defs><marker id="arrowhead" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="arrow-head"/></marker></defs>`;
    for (let i = 5; i >= 1; i--) {
      for (let l = 1; l <= 5; l++) {
        const s = i * l, L = D.level(s);
        const n = list.filter((r) => (Number(r.likelihood) === l && Number(r.impact) === i) || (Number(r.rLikelihood) === l && Number(r.rImpact) === i)).length;
        const active = view.cell && view.cell[0] === l && view.cell[1] === i;
        svg += `<rect class="cell${active ? " active" : ""}" x="${ML + (l - 1) * C}" y="${MT + (5 - i) * C}" width="${C}" height="${C}" rx="8" style="fill:var(${LVL_VAR[L.id]});fill-opacity:.34"
          tabindex="0" role="button" data-l="${l}" data-i="${i}" aria-pressed="${!!active}"
          aria-label="Likelihood ${l}, impact ${i}, score ${s}, ${L.en}, ${n} risk markers"><title>L${l} × I${i} = ${s} (${L.en})</title></rect>
          <text x="${ML + (l - 1) * C + 5}" y="${MT + (5 - i) * C + 13}" style="font-size:9.5px;opacity:.75;pointer-events:none">${s}</text>`;
      }
    }
    for (let k = 1; k <= 5; k++) {
      svg += `<text x="${cx(k)}" y="${MT + C * 5 + 18}" text-anchor="middle">${k}</text>`;
      svg += `<text x="${ML - 10}" y="${cy(k) + 4}" text-anchor="end">${k}</text>`;
    }
    svg += `<text x="${ML + C * 2.5}" y="${MT + C * 5 + 40}" text-anchor="middle" style="letter-spacing:.12em">LIKELIHOOD →</text>`;
    svg += `<text transform="translate(16 ${MT + C * 2.5}) rotate(-90)" text-anchor="middle" style="letter-spacing:.12em">IMPACT →</text>`;

    // place markers with per-cell offsets
    const slots = {};
    const OFF = [[0, 0], [-20, -18], [20, -18], [-20, 18], [20, 18], [0, -22], [0, 22], [-24, 0], [24, 0]];
    const pos = (l, i) => {
      const key = l + "-" + i;
      const k = slots[key] = (slots[key] || 0) + 1;
      const o = OFF[(k - 1) % OFF.length];
      const ring = Math.floor((k - 1) / OFF.length) * 6;
      return [cx(l) + o[0] + ring, cy(i) + o[1] + ring];
    };
    const marks = list.map((r) => {
      const hasIn = r.impact && r.likelihood, hasRes = r.rImpact && r.rLikelihood;
      return {
        r,
        p1: hasIn ? pos(Number(r.likelihood), Number(r.impact)) : null,
        p2: hasRes ? pos(Number(r.rLikelihood), Number(r.rImpact)) : null
      };
    });
    const num = (r) => String(r.code || "").replace(/\D/g, "").slice(-2) || "?";
    if (view.arrows && view.showIn && view.showRes) {
      marks.forEach((m) => {
        if (!m.p1 || !m.p2) return;
        const [x1, y1] = m.p1, [x2, y2] = m.p2;
        const d = Math.hypot(x2 - x1, y2 - y1);
        if (d < 22) return;
        const ux = (x2 - x1) / d, uy = (y2 - y1) / d;
        svg += `<line class="arrow" x1="${x1 + ux * 10}" y1="${y1 + uy * 10}" x2="${x2 - ux * 11}" y2="${y2 - uy * 11}" marker-end="url(#arrowhead)"/>`;
      });
    }
    marks.forEach((m) => {
      const t = `${m.r.code} ${m.r.asset}: ${m.r.threat}`;
      if (view.showIn && m.p1) svg += `<g class="pt"><title>${esc(t)} (inherent ${inh(m.r)})</title><circle class="pt-in" cx="${m.p1[0]}" cy="${m.p1[1]}" r="9"/><text class="pt-label" x="${m.p1[0]}" y="${m.p1[1] + 3}" text-anchor="middle">${num(m.r)}</text></g>`;
      if (view.showRes && m.p2) svg += `<g class="pt"><title>${esc(t)} (residual ${res(m.r)})</title><circle class="pt-res" cx="${m.p2[0]}" cy="${m.p2[1]}" r="9"/><text class="pt-label pt-res-label" x="${m.p2[0]}" y="${m.p2[1] + 3}" text-anchor="middle">${num(m.r)}</text></g>`;
    });
    svg += "</svg>";
    document.getElementById("heatmap-svg").innerHTML = svg;

    H.mount("#cell-filter", view.cell ?
      `<div class="item-header" data-ar-text="تصفية الخلية">CELL_FILTER</div><p class="mono small" style="margin:.4rem 0">L${view.cell[0]} × I${view.cell[1]} = ${view.cell[0] * view.cell[1]}</p>
       <button type="button" class="btn sm" id="clear-cell" data-ar-text="إلغاء التصفية">Clear cell filter</button>` : "");
  }

  /* ---------- register table ---------- */
  function renderTable() {
    const list = filtered(false);
    if (!S.risks.length) {
      H.mount("#risk-table", `<div class="empty-state" data-ar-text="السجل فارغ. أضيفوا أول خطر أو استعيدوا الأمثلة.">The register is empty. Add your first risk or restore the examples.</div>`);
      return;
    }
    if (!list.length) {
      H.mount("#risk-table", `<div class="empty-state" data-ar-text="لا توجد مخاطر تطابق التصفية الحالية.">No risks match the current filter.</div>`);
      return;
    }
    const sorted = list.slice().sort((a, b) => inh(b) - inh(a));
    const rows = sorted.map((r) => {
      const c = comp(r.component);
      const cia = ["c", "i", "a"].filter((k) => r.cia && r.cia[k]).map((k) => k.toUpperCase()).join("") || "—";
      const controls = String(r.controls || "").split("\n").filter(Boolean);
      return `<tr data-id="${r.id}">
        <td class="mono main nowrap">${esc(r.code)}${r.example ? `<br><span class="badge example">EXAMPLE</span>` : ""}</td>
        <td class="nowrap">${c ? esc(H.t(c.en, c.ar)) : "—"}</td>
        <td style="min-width:240px"><strong class="main">${esc(r.asset)}</strong><br>${esc(r.threat)}
          ${r.cause ? `<br><span class="small muted">Cause: ${esc(r.cause)}</span>` : ""}
          ${r.vulnerability ? `<br><span class="small muted">Vuln: ${esc(r.vulnerability)}</span>` : ""}</td>
        <td class="mono nowrap">I${r.impact || "-"} × L${r.likelihood || "-"}<br>${lvlBadge(inh(r))}</td>
        <td class="nowrap">${esc(label(STRATEGIES, r.strategy))}</td>
        <td style="min-width:200px">${controls.length ? `<ul style="margin:0;padding-inline-start:1em">${controls.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>` : `<span class="muted">—</span>`}</td>
        <td class="mono nowrap">I${r.rImpact || "-"} × L${r.rLikelihood || "-"}<br>${lvlBadge(res(r))}<br><span class="small">${esc(label(DECISIONS, r.decision))}</span></td>
        <td class="nowrap">${esc(H.memberName(r.owner)) || `<span class="muted">—</span>`}</td>
        <td class="mono">${cia}</td>
        <td class="nowrap no-print">
          <button type="button" class="btn sm" data-edit aria-label="Edit ${esc(r.code)}" data-ar-text="تعديل">Edit</button>
          <button type="button" class="btn sm ghost danger" data-del aria-label="Delete ${esc(r.code)}">✕</button>
        </td></tr>`;
    }).join("");
    H.mount("#risk-table", `<div class="table-wrap"><table class="data">
      <caption class="sr-only">Risk register, sorted by inherent score</caption>
      <thead><tr><th>ID</th><th data-ar-text="المكوّن">Component</th><th data-ar-text="الأصل / التهديد">Asset / threat</th><th data-ar-text="الأصلي">Inherent</th>
      <th data-ar-text="الاستراتيجية">Strategy</th><th data-ar-text="الضوابط">Controls</th><th data-ar-text="المتبقي">Residual</th><th data-ar-text="المسؤول">Owner</th><th>CIA</th><th class="no-print"></th></tr></thead>
      <tbody>${rows}</tbody></table></div>
      <p class="small muted" style="margin-top:.5rem">${list.length} / ${S.risks.length} ${H.t("shown, sorted by inherent score", "معروضة، مرتبة حسب الدرجة")}</p>`);
  }

  /* ---------- methodology checklist ---------- */
  const METHOD_A = [
    "Assess the operation's concept, mission and programs",
    "Understand the context: political, socio-economic, security, environmental, natural",
    "Identify threats per component: list, qualify and quantify; understand their causes",
    "Know own vulnerabilities, weaknesses and strengths",
    "Analyse the current security situation and highlight major issues",
    "Identify, assess and evaluate risks; recommend a control technique for each",
    "Classify risks by the six IS components",
    "Per risk: impact, likelihood, level, compare with the approved matrix, decide, manage (transfer, mitigate, accept, avoid)",
    "Analyse customer security policies and guidelines against security standards"
  ];
  const METHOD_B = [
    "Mitigation measures for threats, causes, weaknesses/strengths, impact and probability",
    "Residual risk assessed against the matrix; decision (avoid, accept, transfer, reject)",
    "Implementation: operational and mitigation options, and selection of the best",
    "Implementation: the security plan",
    "Implementation: resources",
    "Implementation: accountabilities / mandates",
    "Implementation: communication of the plan",
    "Monitor, review and correct",
    "Propose an enhanced security approach for the existing issues",
    "Discuss how it improves the CIA triad"
  ];
  function renderMethod() {
    const li = (txt, id, i) => `<li><label><input type="checkbox" data-m="${id}" ${S.method[id] ? "checked" : ""}><span class="idx">0x${String(i + 1).padStart(2, "0")}</span><span class="txt">${esc(txt)}</span></label></li>`;
    H.mount("#method-a", METHOD_A.map((t, i) => li(t, "a" + i, i)).join(""));
    H.mount("#method-b", METHOD_B.map((t, i) => li(t, "b" + i, i)).join(""));
  }
  document.getElementById("method").addEventListener("change", (e) => {
    if (!e.target.dataset.m) return;
    S.method[e.target.dataset.m] = e.target.checked;
    H.save();
  });

  /* ---------- dialog ---------- */
  const dlg = document.getElementById("risk-dialog");
  const form = document.getElementById("risk-form");
  let editing = null;

  function fillSelects() {
    form.querySelector("#f-component").innerHTML = `<option value="">${esc(H.t("-- component --", "-- المكوّن --"))}</option>` +
      D.COMPONENTS.map((c) => `<option value="${c.id}">${esc(H.t(c.en, c.ar))}</option>`).join("");
    form.querySelectorAll(".sel-i").forEach((s) => { s.innerHTML = `<option value="">—</option>` + [1, 2, 3, 4, 5].map((n) => `<option value="${n}">${n} ${IMPACT[n]}</option>`).join(""); });
    form.querySelectorAll(".sel-l").forEach((s) => { s.innerHTML = `<option value="">—</option>` + [1, 2, 3, 4, 5].map((n) => `<option value="${n}">${n} ${LIKELIHOOD[n]}</option>`).join(""); });
    form.querySelector("#f-strategy").innerHTML = H.selectOptions(STRATEGIES, "");
    form.querySelector("#f-decision").innerHTML = H.selectOptions(DECISIONS, "");
    form.querySelector("#f-owner").innerHTML = H.memberOptions("");
  }

  function updateLive() {
    const f = form.elements;
    const si = score(f.impact.value, f.likelihood.value), sr = score(f.rImpact.value, f.rLikelihood.value);
    document.getElementById("f-inherent").innerHTML = lvlBadge(si);
    document.getElementById("f-residual").innerHTML = lvlBadge(sr);
    const L = D.level(si), R = D.level(sr);
    let hint = "";
    if (L) hint += `Inherent ${L.en}: ${{ low: "accept and monitor is usually enough.", medium: "mitigate if cost-effective or accept with an owner.", high: "mitigate or transfer with a plan.", critical: "avoid or mitigate immediately." }[L.id]} `;
    if (L && R && sr >= si) hint += "Residual is not lower than inherent: check your controls. ";
    if (R && (R.id === "high" || R.id === "critical") && f.decision.value === "accept") hint += "Accepting a high residual risk needs strong justification, or choose Reject and treat further.";
    document.getElementById("f-hint").textContent = hint;
  }

  function openDialog(risk) {
    editing = risk ? risk.id : null;
    fillSelects();
    form.reset();
    const r = risk || {};
    const f = form.elements;
    ["component", "asset", "threat", "cause", "vulnerability", "impact", "likelihood", "strategy", "controls", "rImpact", "rLikelihood", "decision"]
      .forEach((k) => { f[k].value = r[k] == null ? "" : r[k]; });
    f.owner.value = r.owner == null ? "" : r.owner;
    f.cia_c.checked = !!(r.cia && r.cia.c);
    f.cia_i.checked = !!(r.cia && r.cia.i);
    f.cia_a.checked = !!(r.cia && r.cia.a);
    document.getElementById("risk-dialog-title").textContent = risk ? `${H.t("Edit", "تعديل")} ${risk.code}` : `${H.t("New risk", "خطر جديد")} ${nextCode()}`;
    H.applyLang(dlg);
    updateLive();
    dlg.showModal();
    f.component.focus();
  }

  form.addEventListener("input", updateLive);
  form.addEventListener("change", updateLive);
  dlg.addEventListener("click", (e) => { if (e.target.closest("[data-close]")) dlg.close(); });
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const f = form.elements;
    const data = {};
    ["component", "asset", "threat", "cause", "vulnerability", "strategy", "controls", "decision", "owner"].forEach((k) => { data[k] = f[k].value.trim ? f[k].value.trim() : f[k].value; });
    ["impact", "likelihood", "rImpact", "rLikelihood"].forEach((k) => { data[k] = f[k].value ? Number(f[k].value) : ""; });
    data.cia = { c: f.cia_c.checked, i: f.cia_i.checked, a: f.cia_a.checked };
    if (editing) {
      const r = S.risks.find((x) => x.id === editing);
      Object.assign(r, data);
    } else {
      S.risks.push(Object.assign({ id: H.uid("risk"), code: nextCode(), example: false }, data));
    }
    H.save();
    dlg.close();
    renderAll();
    H.toast(H.t("Risk saved", "تم حفظ الخطر"));
  });

  /* ---------- events ---------- */
  document.getElementById("add-risk").addEventListener("click", () => openDialog(null));
  document.getElementById("risk-table").addEventListener("click", (e) => {
    const tr = e.target.closest("tr[data-id]");
    if (!tr) return;
    const r = S.risks.find((x) => x.id === tr.dataset.id);
    if (e.target.closest("[data-edit]")) openDialog(r);
    if (e.target.closest("[data-del]")) {
      if (!confirm(H.t(`Delete ${r.code}?`, `حذف ${r.code}؟`))) return;
      S.risks = S.risks.filter((x) => x.id !== r.id);
      H.state.risks = S.risks;
      H.save(); renderAll();
    }
  });
  document.getElementById("comp-filter").addEventListener("click", (e) => {
    const b = e.target.closest("[data-comp]");
    if (!b) return;
    view.comp = b.dataset.comp;
    renderAll();
  });
  document.getElementById("risk-search").addEventListener("input", (e) => { view.q = e.target.value; renderTable(); renderHeatmap(); });

  const hm = document.getElementById("heatmap-svg");
  const pickCell = (el) => {
    const l = Number(el.dataset.l), i = Number(el.dataset.i);
    view.cell = view.cell && view.cell[0] === l && view.cell[1] === i ? null : [l, i];
    renderHeatmap(); renderTable();
    const again = hm.querySelector(`.cell[data-l="${l}"][data-i="${i}"]`);
    if (again) again.focus();
  };
  hm.addEventListener("click", (e) => { const c = e.target.closest(".cell"); if (c) pickCell(c); });
  hm.addEventListener("keydown", (e) => {
    const c = e.target.closest(".cell");
    if (c && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); pickCell(c); }
  });
  document.getElementById("cell-filter").addEventListener("click", (e) => {
    if (e.target.closest("#clear-cell")) { view.cell = null; renderHeatmap(); renderTable(); }
  });
  [["show-in", "showIn"], ["show-res", "showRes"], ["show-arrows", "arrows"]].forEach(([id, k]) =>
    document.getElementById(id).addEventListener("change", (e) => { view[k] = e.target.checked; renderHeatmap(); }));

  document.getElementById("del-examples").addEventListener("click", () => {
    const n = S.risks.filter((r) => r.example).length;
    if (!n) { H.toast(H.t("No examples to delete", "لا توجد أمثلة")); return; }
    if (!confirm(H.t(`Delete ${n} example risks?`, `حذف ${n} من الأمثلة؟`))) return;
    S.risks = S.risks.filter((r) => !r.example);
    H.state.risks = S.risks;
    H.save(); renderAll();
  });
  document.getElementById("restore-examples").addEventListener("click", () => {
    if (S.risks.some((r) => r.example)) { H.toast(H.t("Examples are already present", "الأمثلة موجودة")); return; }
    addExamples(); H.save(); renderAll();
  });

  document.getElementById("export-csv").addEventListener("click", () => {
    const head = ["ID", "Example", "IS component", "Asset", "Threat", "Cause", "Vulnerability", "Impact", "Likelihood", "Risk score", "Risk level",
      "Control strategy", "Specific controls", "Residual impact", "Residual likelihood", "Residual score", "Residual level", "Residual decision", "Owner", "CIA affected"];
    const rows = S.risks.map((r) => {
      const L = D.level(inh(r)), R = D.level(res(r)), c = comp(r.component);
      return [r.code, r.example ? "yes" : "", c ? c.en : "", r.asset, r.threat, r.cause, r.vulnerability, r.impact, r.likelihood, inh(r) || "", L ? L.en : "",
        (STRATEGIES.find((x) => x.v === r.strategy) || {}).en || "", String(r.controls || "").replace(/\n/g, "; "), r.rImpact, r.rLikelihood, res(r) || "", R ? R.en : "",
        (DECISIONS.find((x) => x.v === r.decision) || {}).en || "", H.memberName(r.owner), ["c", "i", "a"].filter((k) => r.cia && r.cia[k]).map((k) => ({ c: "Confidentiality", i: "Integrity", a: "Availability" })[k]).join(" / ")];
    });
    H.download(`cys403-risk-register-${H.stamp()}.csv`, H.csv([head].concat(rows)), "text/csv;charset=utf-8");
  });

  function renderAll() {
    renderStats();
    renderFilter();
    renderHeatmap();
    renderTable();
  }
  renderAll();
  renderMethod();
  document.addEventListener("hub:lang", () => { renderAll(); renderMethod(); });
  document.addEventListener("hub:external", () => { S.method = S.method || {}; renderAll(); renderMethod(); });
})();
