/* Current security situation: introduction, profile, context, issues, strengths and weaknesses */
(function () {
  "use strict";
  const S = window.Site,
    P = S.P,
    esc = S.esc,
    t = S.t;
  const F = P.findings || {},
    E = P.entity || {};

  const CONTEXT = [
    {
      key: "political",
      en: "Political",
      ar: "سياسي",
      hint: "Regulation, government programmes and policy that shape the entity's security obligations.",
    },
    {
      key: "socioEconomic",
      en: "Socio-economic",
      ar: "اجتماعي واقتصادي",
      hint: "Who the users are, how much they rely on the service, and the money or data at stake.",
    },
    {
      key: "security",
      en: "Security",
      ar: "أمني",
      hint: "The threat landscape: attacks seen against this sector in the Kingdom and the region.",
    },
    {
      key: "environmental",
      en: "Environmental",
      ar: "بيئي",
      hint: "Dependence on hosting, cloud and third-party providers, and the operating environment.",
    },
    {
      key: "natural",
      en: "Natural",
      ar: "طبيعي",
      hint: "Natural hazards (heat, sandstorms, floods, power) that could affect availability.",
    },
  ];

  function heroMeta() {
    const tags = [];
    if (S.has(E.sector)) tags.push(esc(S.T(E.sector)));
    const n = S.filled(F.issues, ["title"]).length;
    if (n) tags.push(`${n} ${esc(t("major issues", "مشكلات رئيسية"))}`);
    S.mount(
      "#hero-meta",
      tags.map((x) => `<span class="status-tag">${x}</span>`).join(""),
    );
  }

  function intro() {
    const v = P.summary && P.summary.introduction;
    S.mount(
      "#intro-text",
      S.prose(
        v,
        "Introduction: the purpose of the assessment, the entity in one paragraph, the scope (which services you looked at) and how the rest of the work is organised.",
      ),
    );
    S.section("intro", S.has(v) || S.showPlaceholders);
  }

  function profile() {
    S.mount(
      "#profile-text",
      S.prose(
        E.description,
        "Company profile: what the entity offers, who uses it, its scale, and why its security matters.",
      ),
    );
    const web = S.safeUrl(E.website);
    const services = (E.services || []).filter(S.has);
    const row = (k, kar, v) =>
      `<div class="meta-row"><span class="k" data-ar-text="${kar}">${k}</span><span class="v">${v}</span></div>`;
    S.mount(
      "#profile-facts",
      `<div class="meta-head"><span data-ar-text="حقائق سريعة">Fact file</span></div>` +
        row("Entity", "الجهة", S.text(E.name, "Name")) +
        row("Sector", "القطاع", S.text(E.sector, "Sector")) +
        row(
          "Website",
          "الموقع",
          web
            ? `<a href="${esc(web)}" target="_blank" rel="noopener">${esc(web.replace(/^https?:\/\//, ""))}</a>`
            : S.ph("https://"),
        ) +
        row(
          "In scope",
          "ضمن النطاق",
          services.length
            ? services.map((s) => esc(S.T(s))).join(", ")
            : S.ph("Services assessed"),
        ) +
        (S.has(E.tagline)
          ? `<div class="meta-row"><span class="v" style="text-align:start;color:var(--text-2)">${esc(S.T(E.tagline))}</span></div>`
          : ""),
    );
    S.section(
      "profile",
      S.has(E.description) || S.has(E.name) || S.showPlaceholders,
    );
  }

  function context() {
    const C = P.context || {};
    const list = CONTEXT.filter((c) => S.showPlaceholders || S.has(C[c.key]));
    S.mount(
      "#context-cards",
      list
        .map(
          (c) => `<div class="card">
      <div class="item-header" data-ar-text="${c.ar}">${c.en}</div>
      <p style="margin:.6rem 0 0">${S.text(C[c.key], c.hint)}</p></div>`,
        )
        .join(""),
    );
    S.section("context", list.length > 0);
  }

  function overview() {
    S.mount(
      "#overview-text",
      S.prose(
        F.overview,
        "The current security situation: what protections are visible today, what is missing, and what public incidents or reports say.",
      ),
    );
    S.section("overview", S.has(F.overview) || S.showPlaceholders);
  }

  function issues() {
    const list = S.visible(F.issues, ["title", "description"]);
    S.mount(
      "#issue-list",
      list
        .map((it, i) => {
          const L = S.levelById(it.severity),
            c = S.component(it.component),
            src = S.safeUrl(it.source);
          return `<article class="card issue">
        <div class="card-top"><span class="issue-no">${String(i + 1).padStart(2, "0")}</span>${L ? S.lvlTag(L) : S.ph("Severity")}<span class="item-header">${c ? esc(t(c.en, c.ar)) : S.ph("Component")}</span></div>
        <h3>${S.text(it.title, "Issue title")}</h3>
        <p>${S.text(it.description, "What the issue is, who it affects and why it matters.")}</p>
        <div class="evidence"><span class="k" data-ar-text="الدليل">Evidence</span><span>${S.text(it.evidence, "What you observed, and where.")}</span></div>
        ${src ? `<a class="link-arrow small" href="${esc(src)}" target="_blank" rel="noopener">${S.tx("Source", "المصدر")} <span aria-hidden="true">↗</span></a>` : S.showPlaceholders ? `<div class="small">${S.ph("Source link")}</div>` : ""}
      </article>`;
        })
        .join(""),
    );
    S.section("issues", list.length > 0);
  }

  function swot() {
    const li = (arr, hint) => {
      const list = S.visible(
        (arr || []).map((x) => ({ x })),
        ["x"],
      );
      return list.map((o) => `<li>${S.text(o.x, hint)}</li>`).join("");
    };
    const s = li(
      F.strengths,
      "A security strength, e.g. a control that works well",
    );
    const w = li(F.weaknesses, "A weakness or gap");
    S.mount("#strengths", s);
    S.mount("#weaknesses", w);
    S.section("swot", Boolean(s || w));
  }

  function render() {
    heroMeta();
    intro();
    profile();
    context();
    overview();
    issues();
    swot();
  }
  render();
  document.addEventListener("site:lang", render);
})();
