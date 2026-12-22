/* Risk management plan: method, heat map, component view, risk register */
(function () {
  "use strict";
  const S = window.Site,
    P = S.P,
    esc = S.esc,
    t = S.t;
  let filter = "all";

  /* while drafting, show the skeleton rows from content.js; once published, only written risks */
  const rows = () =>
    S.showPlaceholders
      ? (P.risks || []).slice().sort((a, b) => S.inherent(b) - S.inherent(a))
      : S.risks();

  function stats() {
    const st = S.stats();
    const dash = '<span class="muted">—</span>';
    const block = (k, kar, v, small) =>
      `<div class="data-block" role="listitem"><span class="k" data-ar-text="${kar}">${k}</span><span class="v">${v}${small ? `<small>${small}</small>` : ""}</span></div>`;
    const crit = S.risks().filter((r) => S.inherent(r) >= 17).length;
    S.mount(
      "#stats",
      [
        block("Risks", "المخاطر", st.risks || dash),
        block(
          "Critical",
          "حرجة",
          st.scored ? crit : dash,
          st.scored ? t("inherent", "أصلي") : "",
        ),
        block(
          "High or critical",
          "مرتفعة أو حرجة",
          st.scored ? st.highCrit : dash,
        ),
        block(
          "Components covered",
          "المكونات المغطاة",
          st.risks ? st.components : dash,
          st.risks ? "/6" : "",
        ),
        block(
          "Risk reduction",
          "خفض المخاطر",
          st.reduction != null ? st.reduction : dash,
          st.reduction != null ? "%" : "",
        ),
      ].join(""),
    );
    const tags = [
      `<span class="status-tag">5 × 5 ${esc(t("matrix", "مصفوفة"))}</span>`,
    ];
    if (st.risks)
      tags.push(
        `<span class="status-tag">${st.risks} ${esc(t("risks", "مخاطر"))}</span>`,
      );
    S.mount("#hero-meta", tags.join(""));
  }

  function method() {
    S.mount(
      "#levels",
      `<div class="level-scale">${S.LEVELS.map(
        (L) =>
          `<div class="level-row"><span class="lvl ${L.id}">${esc(t(L.en, L.ar).toUpperCase())}</span><span class="mono small">${L.min}–${L.max}</span></div>`,
      ).join("")}</div>`,
    );
    S.mount(
      "#method-notes",
      S.has(P.riskPlanNotes)
        ? `<div class="prose small" style="margin-top:1rem">${S.prose(P.riskPlanNotes)}</div>`
        : S.showPlaceholders
          ? `<div style="margin-top:1rem">${S.ph("Optional: how you rated likelihood and impact for this entity", true)}</div>`
          : "",
    );
    const used = new Set(
      S.risks().map((r) => String(r.strategy).toLowerCase()),
    );
    S.mount(
      "#strategies",
      S.STRATEGIES.map((s) => {
        const n = S.risks().filter(
          (r) => String(r.strategy).toLowerCase() === s.id,
        ).length;
        return `<div class="card strat${used.has(s.id) ? " used" : ""}">
        <div class="strat-head"><h3 data-ar-text="${s.ar}">${s.en}</h3><span class="mono small muted">${n} ${esc(t(n === 1 ? "risk" : "risks", "خطر"))}</span></div>
        <p class="small" style="margin:0">${esc(s.desc)}</p></div>`;
      }).join(""),
    );
  }

  function heatmap() {
    const list = S.risks().filter((r) => S.inherent(r));
    S.mount(
      "#heatmap-svg",
      S.heatmap(list) +
        (list.length || !S.showPlaceholders
          ? ""
          : `<div style="margin-top:1rem">${S.ph("Markers appear when risks have likelihood and impact scores in content.js", true)}</div>`),
    );
    S.mount(
      "#heat-legend",
      `<div class="item-header" data-ar-text="مفتاح المصفوفة">Legend</div>
      ${S.LEVELS.map((L) => `<div class="row"><i style="background:var(--lvl-${L.id === "medium" ? "med" : L.id === "critical" ? "crit" : L.id})"></i>${esc(t(L.en, L.ar))} <span class="mono small muted" style="margin-inline-start:auto">${L.min}–${L.max}</span></div>`).join("")}
      <div class="row"><svg width="16" height="16" aria-hidden="true"><circle cx="8" cy="8" r="7" style="fill:var(--text)"/></svg>${esc(t("Inherent (before controls)", "أصلي (قبل الضوابط)"))}</div>
      <div class="row"><svg width="16" height="16" aria-hidden="true"><circle cx="8" cy="8" r="6.5" style="fill:var(--surface);stroke:var(--text);stroke-width:2"/></svg>${esc(t("Residual (after controls)", "متبقٍ (بعد الضوابط)"))}</div>
      ${list.length ? `<hr style="margin:.6rem 0"><div class="heat-list">${list.map((r) => `<div class="row small"><span class="mono">${esc(r.id)}</span><span>${esc(S.T(r.title))}</span></div>`).join("")}</div>` : ""}`,
    );
    S.section("heatmap", list.length > 0 || S.showPlaceholders);
  }

  function components() {
    const risks = S.risks();
    S.mount(
      "#component-cards",
      S.COMPONENTS.map((c) => {
        const mine = risks.filter(
          (r) => String(r.component).toLowerCase() === c.id,
        );
        const top = mine.reduce((m, r) => Math.max(m, S.inherent(r)), 0);
        const L = S.level(top);
        return `<button type="button" class="card comp${filter === c.id ? " selected" : ""}" data-filter="${c.id}" aria-pressed="${filter === c.id}">
        <div class="comp-head"><h3 data-ar-text="${c.ar}">${c.en}</h3><span class="comp-count">${mine.length}</span></div>
        <p class="small">${esc(c.desc)}</p>
        <div class="comp-foot">${L ? `<span class="small muted">${esc(t("Highest", "الأعلى"))}</span>${S.lvlTag(L, top)}` : `<span class="small muted">${esc(t(mine.length ? "Not scored yet" : "No risks listed", mine.length ? "لم تُقيَّم بعد" : "لا مخاطر"))}</span>`}</div>
      </button>`;
      }).join(""),
    );
  }

  function filters() {
    const all = rows();
    const count = (id) =>
      all.filter((r) => String(r.component).toLowerCase() === id).length;
    const btn = (id, en, ar, n) =>
      `<button type="button" data-filter="${id}" aria-pressed="${filter === id}"><span data-ar-text="${ar}">${en}</span><span class="count">${n}</span></button>`;
    S.mount(
      "#filters",
      btn("all", "All", "الكل", all.length) +
        S.COMPONENTS.map((c) => btn(c.id, c.en, c.ar, count(c.id))).join(""),
    );
  }

  function register() {
    const list = rows().filter(
      (r) => filter === "all" || String(r.component).toLowerCase() === filter,
    );
    const body = list
      .map((r) => {
        const a = S.level(S.inherent(r)),
          b = S.level(S.residual(r)),
          c = S.component(r.component),
          st = S.strategy(r.strategy);
        const controls = (r.controls || []).filter(S.has);
        return `<tr>
        <td class="mono main nowrap">${esc(r.id || "")}</td>
        <td class="risk-cell">
          <div class="main risk-title">${S.text(r.title, "Risk title")}</div>
          <div class="item-header">${c ? esc(t(c.en, c.ar)) : S.ph("component")}</div>
          <dl class="kv-mini">
            <dt data-ar-text="التهديد">Threat</dt><dd>${S.text(r.threat, "Threat")}</dd>
            <dt data-ar-text="الثغرة">Vulnerability</dt><dd>${S.text(r.vulnerability, "Vulnerability")}</dd>
            <dt data-ar-text="الأثر">Consequence</dt><dd>${S.text(r.consequence, "Impact on the operation")}</dd>
          </dl>
        </td>
        <td class="nowrap">${a ? `${S.lvlTag(a, S.inherent(r))}<div class="mono small muted" style="margin-top:.35rem">L${S.num(r.likelihood)} × I${S.num(r.impact)}</div>` : S.ph("L × I")}</td>
        <td>${st ? `<span class="badge">${esc(t(st.en, st.ar))}</span>` : S.ph("strategy")}
          ${controls.length ? `<ul class="controls">${controls.map((x) => `<li>${esc(S.T(x))}</li>`).join("")}</ul>` : `<div style="margin-top:.4rem">${S.ph("controls")}</div>`}</td>
        <td class="nowrap">${b ? `${S.lvlTag(b, S.residual(r))}<div class="mono small muted" style="margin-top:.35rem">L${S.num(r.residualLikelihood)} × I${S.num(r.residualImpact)}</div>` : S.ph("L × I")}</td>
        <td>${S.text(r.decision, "Risk decision")}</td>
      </tr>`;
      })
      .join("");
    S.mount(
      "#register-body",
      body ||
        `<tr><td colspan="6"><div class="empty-state">${esc(t("No risks for this component yet.", "لا توجد مخاطر لهذا المكون بعد."))}</div></td></tr>`,
    );
    S.section("register", rows().length > 0);
    S.section("components", rows().length > 0);
  }

  function setFilter(f) {
    filter = filter === f && f !== "all" ? "all" : f;
    components();
    filters();
    register();
  }
  document.getElementById("content").addEventListener("click", (e) => {
    const b = e.target.closest("[data-filter]");
    if (!b) return;
    setFilter(b.dataset.filter);
    if (b.classList.contains("comp"))
      document.getElementById("register").scrollIntoView();
  });

  function render() {
    stats();
    method();
    heatmap();
    components();
    filters();
    register();
  }
  render();
  document.addEventListener("site:lang", render);
})();
