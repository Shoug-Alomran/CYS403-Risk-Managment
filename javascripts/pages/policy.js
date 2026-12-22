/* Security policies and guidelines vs. standards */
(function () {
  "use strict";
  const S = window.Site,
    P = S.P,
    esc = S.esc,
    t = S.t;
  const PO = P.policy || {};
  const A_KEYS = ["area", "guidance"];

  function stats() {
    const docs = S.filled(PO.documents, ["title"]).length;
    const rows = S.filled(PO.assessment, A_KEYS);
    const n = (s) =>
      rows.filter((r) => String(r.status).toLowerCase() === s).length;
    const dash = '<span class="muted">—</span>';
    const block = (k, kar, v) =>
      `<div class="data-block" role="listitem"><span class="k" data-ar-text="${kar}">${k}</span><span class="v">${v}</span></div>`;
    S.mount(
      "#stats",
      [
        block("Policies reviewed", "السياسات المُراجعة", docs || dash),
        block("Areas assessed", "المجالات المُقيّمة", rows.length || dash),
        block("Meets", "مستوفى", rows.length ? n("meets") : dash),
        block("Partial", "جزئي", rows.length ? n("partial") : dash),
        block("Gaps", "فجوات", rows.length ? n("gap") : dash),
      ].join(""),
    );
  }

  function summary() {
    S.mount(
      "#policy-summary-text",
      S.prose(
        PO.summary,
        "Overall analysis: does the customer-facing guidance follow the standards, and where does it fall short?",
      ),
    );
    S.section("policy-summary", S.has(PO.summary) || S.showPlaceholders);
  }

  function documents() {
    const list = S.visible(PO.documents, ["title", "url"]);
    S.mount(
      "#doc-cards",
      list
        .map((d) => {
          const url = S.safeUrl(d.url);
          return `<div class="card">
        <div class="icon-tile">${S.SECTION_ICON.policy}</div>
        <h3>${S.text(d.title, "Policy name, e.g. Privacy Policy, Security Tips, Terms of Use")}</h3>
        <p>${S.text(d.notes, "What it covers for customers")}</p>
        ${url ? `<a class="link-arrow" href="${esc(url)}" target="_blank" rel="noopener">${S.tx("Open the policy", "افتح السياسة")} <span aria-hidden="true">↗</span></a>` : S.ph("Link")}
      </div>`;
        })
        .join(""),
    );
    S.section("documents", list.length > 0);
  }

  function standards() {
    const ids = (PO.standards || []).map((x) => String(x).toLowerCase());
    const list = S.STANDARDS.filter((s) => ids.includes(s.id));
    let html = list
      .map(
        (s) => `<div class="card">
      <div class="item-header">${esc(s.short)}</div>
      <h3>${esc(s.en)}</h3>
      <p class="small">${esc(s.scope)}</p>
      <div class="card-foot"><span class="small muted">${esc(s.body)}</span><a class="link-arrow small" href="${esc(s.url)}" target="_blank" rel="noopener" style="margin-inline-start:auto">↗</a></div>
    </div>`,
      )
      .join("");
    if (!list.length && S.showPlaceholders)
      html = `<div class="card" style="grid-column:1/-1">${S.ph('List the standards you used in content.js, e.g. standards: ["ecc", "pdpl"]. Options: ecc (NCA ECC), sama (SAMA CSF), pdpl (PDPL), iso (ISO/IEC 27001), nist (NIST CSF).', true)}</div>`;
    S.mount("#standard-cards", html);
    S.section("standards", Boolean(html));
  }

  function assessment() {
    const list = S.visible(PO.assessment, A_KEYS);
    S.mount(
      "#assessment-body",
      list
        .map(
          (r) => `<tr>
      <td class="main">${S.text(r.area, "Area, e.g. Anti-phishing advice")}</td>
      <td>${S.text(r.guidance, "What the entity tells its customers")}</td>
      <td>${S.text(r.requirement, "What the standard expects (cite the control)")}</td>
      <td>${S.badge(S.STATUS, r.status, "status")}${S.has(r.note) ? `<div class="small" style="margin-top:.4rem">${esc(S.T(r.note))}</div>` : ""}</td>
    </tr>`,
        )
        .join(""),
    );
    S.section("assessment", list.length > 0);
  }

  function render() {
    stats();
    summary();
    documents();
    standards();
    assessment();
    const ids = (PO.standards || []).map((x) => String(x).toLowerCase());
    S.mount(
      "#hero-meta",
      S.STANDARDS.filter((s) => ids.includes(s.id))
        .map((s) => `<span class="status-tag">${esc(s.short)}</span>`)
        .join(""),
    );
  }
  render();
  document.addEventListener("site:lang", render);
})();
