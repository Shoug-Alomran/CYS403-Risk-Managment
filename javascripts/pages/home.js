/* Home: hero heat map, headline numbers, executive summary, top issues and risks, conclusion */
(function () {
  "use strict";
  const S = window.Site,
    P = S.P,
    esc = S.esc,
    t = S.t;
  const ISSUE_KEYS = ["title", "description"];

  function heroMeta() {
    const e = P.entity || {},
      tags = [];
    tags.push(S.has(e.sector) ? esc(S.T(e.sector)) : S.ph("Sector"));
    const web = S.safeUrl(e.website);
    if (web)
      tags.push(
        `<a href="${esc(web)}" target="_blank" rel="noopener">${esc(web.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, ""))}</a>`,
      );
    else if (S.showPlaceholders) tags.push(S.ph("Website"));
    if (S.has(P.course && P.course.semester))
      tags.push(esc(S.T(P.course.semester)));
    S.mount(
      "#hero-meta",
      tags
        .filter(Boolean)
        .map((x) => `<span class="status-tag">${x}</span>`)
        .join(""),
    );
  }

  function actions(target, big) {
    const report = S.safeUrl(P.links && P.links.report),
      slides = S.safeUrl(P.links && P.links.slides);
    const size = big ? " lg" : "";
    const out = [];
    if (report)
      out.push(
        `<a class="btn primary${size}" href="${esc(report)}" target="_blank" rel="noopener">${S.tx("Read the Report", "اقرأ التقرير")} <span class="arrow" aria-hidden="true">→</span></a>`,
      );
    if (slides)
      out.push(
        `<a class="btn${size}" href="${esc(slides)}" target="_blank" rel="noopener">${S.tx("View the Slides", "شاهد العرض")}</a>`,
      );
    return out;
  }

  function heroActions() {
    const out = actions("hero", true);
    if (!out.length)
      out.push(
        `<a class="btn primary lg" href="risk-plan/">${S.tx("Explore the Risk Plan", "استكشف خطة المخاطر")} <span class="arrow" aria-hidden="true">→</span></a>`,
      );
    out.push(
      `<a class="btn lg" href="#issues">${S.tx("Key Findings", "أبرز النتائج")}</a>`,
    );
    S.mount("#hero-actions", out.join(""));
  }

  function visual() {
    const el = document.getElementById("hero-visual");
    const scored = S.risks().filter((r) => S.inherent(r));
    if (!scored.length && !S.showPlaceholders) {
      el.remove();
      document.getElementById("hero-grid").classList.add("single");
      return;
    }
    const list = scored.slice(0, 4);
    const st = S.stats();
    let chips = `<div class="hv-chip tl"><div class="lbl"><span class="dot"></span>${esc(t("Risks assessed", "مخاطر مُقيّمة"))}</div><b>${
      scored.length
        ? `${st.risks} ${esc(t("risks", "خطرًا"))} · ${st.components}/6 ${esc(t("components", "مكونات"))}`
        : esc(t("Scores appear here", "تظهر الدرجات هنا"))
    }</b></div>`;
    const treated = list
      .filter((r) => S.residual(r))
      .sort(
        (a, b) =>
          S.inherent(b) - S.residual(b) - (S.inherent(a) - S.residual(a)),
      );
    if (treated.length) {
      const r = treated[0],
        a = S.level(S.inherent(r)),
        b = S.level(S.residual(r));
      chips += `<div class="hv-chip br"><div class="lbl"><span class="dot red"></span>${esc(t("Risk treated", "خطر مُعالج"))} <span style="margin-inline-start:auto;color:var(--text-2)">−${S.inherent(r) - S.residual(r)} pts</span></div>
        <div>${esc(r.id)} · ${esc(S.T(r.title).toUpperCase().slice(0, 30))}</div>
        <b>${esc(t(a.en, a.ar).toUpperCase())} → ${esc(t(b.en, b.ar).toUpperCase())}</b></div>`;
    }
    el.innerHTML = S.heroHeatmap(list) + chips;
    el.setAttribute(
      "aria-label",
      scored.length
        ? `Risk heat map: the ${list.length} highest risks plotted from their inherent to their residual position.`
        : "Risk heat map, waiting for risk scores.",
    );
  }

  function stats() {
    const st = S.stats();
    const block = (k, kar, v, small) =>
      `<div class="data-block" role="listitem"><span class="k" data-ar-text="${esc(kar)}">${esc(k)}</span><span class="v">${v}${small ? `<small>${small}</small>` : ""}</span></div>`;
    const dash = '<span class="muted">—</span>';
    S.mount(
      "#stats",
      [
        block("Risks assessed", "المخاطر المُقيّمة", st.risks || dash),
        block(
          "High or critical",
          "مرتفعة أو حرجة",
          st.scored ? st.highCrit : dash,
          st.scored ? t("before controls", "قبل الضوابط") : "",
        ),
        block(
          "IS components",
          "مكونات نظام المعلومات",
          st.risks ? st.components : dash,
          st.risks ? "/6" : "",
        ),
        block(
          "Risk reduction",
          "خفض المخاطر",
          st.reduction != null ? st.reduction : dash,
          st.reduction != null ? "%" : "",
        ),
        block("Security issues", "المشكلات الأمنية", st.issues || dash),
        block("References", "المراجع", st.refs || dash),
      ].join(""),
    );
  }

  function summary() {
    const sm = P.summary || {};
    S.mount(
      "#exec",
      S.prose(
        sm.executive,
        "Executive summary: the entity, what you assessed, the most important risks and what you recommend (one or two paragraphs).",
      ),
    );
    const tk = S.visible(
      (sm.takeaways || []).map((x) => ({ x })),
      ["x"],
    );
    S.mount(
      "#takeaways",
      tk
        .map(
          (o, i) =>
            `<li><span class="n">${String(i + 1).padStart(2, "0")}</span><span>${S.text(o.x, "Key takeaway " + (i + 1))}</span></li>`,
        )
        .join(""),
    );
    if (!tk.length)
      document
        .querySelector("#takeaways")
        .closest(".meta-panel")
        .classList.add("hidden");
    S.section(
      "summary",
      S.has(sm.executive) || S.showPlaceholders || tk.length > 0,
    );
  }

  function issueCard(it) {
    const L = S.levelById(it.severity),
      c = S.component(it.component);
    return `<article class="card issue">
      <div class="card-top">${L ? S.lvlTag(L) : S.ph("Severity")}<span class="item-header">${c ? esc(t(c.en, c.ar)) : S.ph("Component")}</span></div>
      <h3>${S.text(it.title, "Issue title")}</h3>
      <p>${S.text(it.description, "What the issue is and why it matters.")}</p>
    </article>`;
  }

  function issues() {
    const list = S.visible(P.findings && P.findings.issues, ISSUE_KEYS).slice(
      0,
      3,
    );
    S.mount("#issue-cards", list.map(issueCard).join(""));
    S.section("issues", list.length > 0);
  }

  function riskRows() {
    let list = S.risks().slice(0, 5);
    if (!list.length && S.showPlaceholders) list = (P.risks || []).slice(0, 3);
    const rows = list.map((r, i) => {
      const a = S.level(S.inherent(r)),
        b = S.level(S.residual(r)),
        c = S.component(r.component);
      return `<div class="board-row">
        <span class="rank">${esc(r.id || String(i + 1).padStart(2, "0"))}</span>
        <span><span class="name">${S.text(r.title, "Risk title")}</span><br><span class="sub">${c ? esc(t(c.en, c.ar)) : ""}</span></span>
        <span class="move">${a ? S.lvlTag(a, S.inherent(r)) : S.ph("score")}<span class="to" aria-label="to">→</span>${b ? S.lvlTag(b, S.residual(r)) : S.ph("residual")}</span>
      </div>`;
    });
    S.mount("#risk-rows", rows.join(""));
    S.section("top-risks", rows.length > 0);
  }

  const EXPLORE = [
    {
      id: "findings",
      en: "The entity, its operating context and the major security issues in its current setup.",
      ar: "الجهة وسياق عملها وأبرز المشكلات الأمنية في وضعها الحالي.",
    },
    {
      id: "risk-plan",
      en: "Risks across people, procedures, data, software, hardware and networks, scored and treated.",
      ar: "المخاطر عبر الأفراد والإجراءات والبيانات والبرمجيات والعتاد والشبكات، مع تقييمها ومعالجتها.",
    },
    {
      id: "authentication",
      en: "How users are verified at login and for transactions, and how their data stays confidential.",
      ar: "كيف يُتحقق من المستخدمين عند الدخول والمعاملات، وكيف تبقى بياناتهم سرية.",
    },
    {
      id: "policy",
      en: "The security guidance given to customers, measured against recognised standards.",
      ar: "الإرشادات الأمنية المقدمة للعملاء مقارنة بالمعايير المعترف بها.",
    },
    {
      id: "approach",
      en: "Proposed measures and how they improve confidentiality, integrity and availability.",
      ar: "الإجراءات المقترحة وكيف تحسّن السرية والسلامة والتوافر.",
    },
    {
      id: "references",
      en: "The sources behind the analysis, in APA style.",
      ar: "المصادر التي بُني عليها التحليل بأسلوب APA.",
    },
  ];

  function explore() {
    S.mount(
      "#explore-cards",
      EXPLORE.map((x, i) => {
        const p = S.pageInfo(x.id);
        return `<a class="card hover" href="${p.path}">
        <div class="icon-tile">${S.SECTION_ICON[x.id]}</div>
        <div class="item-header">${String(i + 1).padStart(2, "0")}</div>
        <h3 data-ar-text="${esc(p.ar)}">${esc(p.en)}</h3>
        <p data-ar-text="${esc(x.ar)}">${esc(x.en)}</p>
        <span class="link-arrow">${S.tx("Read more", "اقرأ المزيد")} <span aria-hidden="true">→</span></span>
      </a>`;
      }).join(""),
    );
  }

  function conclusion() {
    const v = P.summary && P.summary.conclusion;
    S.mount(
      "#conclusion-text",
      S.prose(
        v,
        "Conclusion: what the assessment shows overall, the residual risk the entity is left with, and the most important next step.",
      ),
    );
    S.section("conclusion", S.has(v) || S.showPlaceholders);
  }

  function cta() {
    const out = actions("cta", true);
    if (!out.length && S.showPlaceholders)
      out.push(
        `<span class="btn lg ph-btn">Add the report and slide links in content.js</span>`,
      );
    out.push(
      `<a class="btn lg" href="about/#team">${S.tx("Meet the Team", "تعرّف على الفريق")}</a>`,
    );
    S.mount("#cta-actions", out.join(""));
  }

  function render() {
    heroMeta();
    heroActions();
    visual();
    stats();
    summary();
    issues();
    riskRows();
    explore();
    conclusion();
    cta();
  }
  render();
  document.addEventListener("site:lang", () => {
    // the hero visual may have been removed; only re-render what still exists
    if (document.getElementById("hero-visual")) visual();
    heroMeta();
    heroActions();
    stats();
    summary();
    issues();
    riskRows();
    explore();
    conclusion();
    cta();
  });
})();
