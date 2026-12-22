/* Enhanced security approach, the CIA triad and implementation */
(function () {
  "use strict";
  const S = window.Site,
    P = S.P,
    esc = S.esc,
    t = S.t;
  const AP = P.approach || {};
  const M_KEYS = ["title", "description"];

  const CIA = [
    {
      key: "C",
      field: "confidentiality",
      en: "Confidentiality",
      ar: "السرية",
      def: "Only authorised people can see the data.",
      hint: "How the proposal keeps customer and business data from unauthorised eyes.",
    },
    {
      key: "I",
      field: "integrity",
      en: "Integrity",
      ar: "السلامة",
      def: "Data and transactions are accurate and cannot be changed without detection.",
      hint: "How the proposal stops tampering with data, transactions and accounts.",
    },
    {
      key: "A",
      field: "availability",
      en: "Availability",
      ar: "التوافر",
      def: "The service and data are there when users need them.",
      hint: "How the proposal keeps the service running and recoverable.",
    },
  ];
  const IMPL = [
    {
      key: "options",
      en: "Options and selection",
      ar: "الخيارات والاختيار",
      hint: "The mitigation options considered and why the chosen one is best.",
    },
    {
      key: "plan",
      en: "Security plan",
      ar: "خطة الأمن",
      hint: "How the plan is rolled out, in what order.",
    },
    {
      key: "resources",
      en: "Resources",
      ar: "الموارد",
      hint: "People, budget and tools needed.",
    },
    {
      key: "accountability",
      en: "Accountability",
      ar: "المسؤوليات",
      hint: "Who owns each decision and control.",
    },
    {
      key: "communication",
      en: "Communication",
      ar: "التواصل",
      hint: "How staff and customers learn about the changes.",
    },
    {
      key: "monitoring",
      en: "Monitoring and review",
      ar: "المراقبة والمراجعة",
      hint: "How progress is measured, reviewed and corrected.",
    },
  ];
  const PRIORITY = {
    high: { en: "High priority", ar: "أولوية عالية", cls: "bad" },
    medium: { en: "Medium priority", ar: "أولوية متوسطة", cls: "warn" },
    low: { en: "Low priority", ar: "أولوية منخفضة", cls: "ok" },
  };

  const ciaOf = (m) =>
    (m.cia || []).map((x) => String(x).toUpperCase().charAt(0));

  function summary() {
    S.mount(
      "#approach-summary-text",
      S.prose(
        AP.summary,
        "The enhanced approach in brief: the main idea and how it answers the issues and risks you found.",
      ),
    );
    S.section("approach-summary", S.has(AP.summary) || S.showPlaceholders);
  }

  function measures() {
    const list = S.visible(AP.measures, M_KEYS);
    S.mount(
      "#measure-cards",
      list
        .map((m, i) => {
          const cia = ciaOf(m);
          return `<article class="card measure">
        <div class="card-top"><span class="issue-no">${String(i + 1).padStart(2, "0")}</span>${S.has(m.priority) ? S.badge(PRIORITY, m.priority) : S.ph("priority")}</div>
        <h3>${S.text(m.title, "Measure, e.g. Enforce app-based MFA")}</h3>
        <p>${S.text(m.description, "What it is, and how it closes the issue")}</p>
        <div class="card-foot">
          <span class="cia-tags">${CIA.map((c) => `<span class="cia-tag${cia.includes(c.key) ? " on" : ""}" title="${esc(c.en)}">${c.key}</span>`).join("")}</span>
          <span class="small muted" style="margin-inline-start:auto">${S.has(m.addresses) ? `${esc(t("Addresses", "يعالج"))} <span class="mono">${esc(S.T(m.addresses))}</span>` : S.ph("Addresses R-0x")}</span>
        </div>
      </article>`;
        })
        .join(""),
    );
    S.section("measures", list.length > 0);
  }

  function cia() {
    const ms = S.filled(AP.measures, M_KEYS);
    const C = AP.cia || {};
    const list = CIA.filter(
      (c) =>
        S.showPlaceholders ||
        S.has(C[c.field]) ||
        ms.some((m) => ciaOf(m).includes(c.key)),
    );
    S.mount(
      "#cia-cards",
      list
        .map((c) => {
          const tagged = ms.filter((m) => ciaOf(m).includes(c.key));
          return `<div class="card cia">
        <div class="cia-letter">${c.key}</div>
        <h3 data-ar-text="${c.ar}">${c.en}</h3>
        <p class="small muted">${esc(c.def)}</p>
        <div class="prose">${S.prose(C[c.field], c.hint)}</div>
        ${tagged.length ? `<div class="card-foot"><ul class="plain-list small">${tagged.map((m) => `<li>${esc(S.T(m.title))}</li>`).join("")}</ul></div>` : ""}
      </div>`;
        })
        .join(""),
    );
    S.section("cia", list.length > 0);
  }

  function implementation() {
    const I = AP.implementation || {};
    const list = IMPL.filter((x) => S.showPlaceholders || S.has(I[x.key]));
    S.mount(
      "#impl-cards",
      list
        .map(
          (x, i) => `<div class="card">
      <div class="item-header">${String(i + 1).padStart(2, "0")}</div>
      <h3 data-ar-text="${x.ar}">${x.en}</h3>
      <div class="prose small">${S.prose(I[x.key], x.hint)}</div></div>`,
        )
        .join(""),
    );
    S.section("implementation", list.length > 0);
  }

  function render() {
    summary();
    measures();
    cia();
    implementation();
    const n = S.filled(AP.measures, M_KEYS).length;
    S.mount(
      "#hero-meta",
      n
        ? `<span class="status-tag">${n} ${esc(t("measures", "إجراءات"))}</span>`
        : "",
    );
  }
  render();
  document.addEventListener("site:lang", render);
})();
