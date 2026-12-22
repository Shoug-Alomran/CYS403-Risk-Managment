/* About: course facts, scope, team and deliverables */
(function () {
  "use strict";
  const S = window.Site,
    P = S.P,
    esc = S.esc,
    t = S.t;
  const C = P.course || {};

  function facts() {
    const row = (k, kar, v) =>
      `<div class="meta-row"><span class="k" data-ar-text="${kar}">${k}</span><span class="v">${v}</span></div>`;
    S.mount(
      "#course-facts",
      `<div class="meta-head"><span data-ar-text="المقرر">The course</span></div>` +
        row(
          "Course",
          "المقرر",
          "CYS403 · Security Risk Management, Governance and Control",
        ) +
        (S.has(C.institution) || S.showPlaceholders
          ? row("Institution", "الجامعة", S.text(C.institution, "University"))
          : "") +
        (S.has(C.semester) || S.showPlaceholders
          ? row("Semester", "الفصل", S.text(C.semester, "e.g. Fall 2026"))
          : "") +
        (S.has(C.instructor)
          ? row("Instructor", "المحاضر", esc(S.T(C.instructor)))
          : "") +
        row("Group", "المجموعة", esc(t("Four students", "أربعة طلاب"))) +
        row(
          "Entity",
          "الجهة",
          S.text(P.entity && P.entity.name, "Entity name"),
        ),
    );
  }

  function sectors() {
    const mine = S.T(P.entity && P.entity.sector)
      .trim()
      .toLowerCase();
    S.mount(
      "#sectors",
      S.SECTORS.map(
        (s) =>
          `<span class="chip${mine && s.toLowerCase() === mine ? " on" : ""}">${esc(s)}${mine && s.toLowerCase() === mine ? ` · ${esc(S.entity() || t("our choice", "اختيارنا"))}` : ""}</span>`,
      ).join(""),
    );
  }

  function team() {
    const list = S.visible(P.team, ["name"]);
    S.mount(
      "#team-cards",
      list
        .map((m, i) => {
          const name = S.T(m.name).trim();
          const initials = name
            ? name
                .split(/\s+/)
                .map((w) => w[0])
                .slice(0, 2)
                .join("")
                .toUpperCase()
            : String(i + 1);
          return `<div class="card member">
        <div class="avatar" aria-hidden="true">${esc(initials)}</div>
        <h3>${S.text(m.name, "Member name")}</h3>
        <p class="small" style="margin:0">${S.text(m.role, "What they led")}</p>
      </div>`;
        })
        .join(""),
    );
    S.section("team", list.length > 0);
  }

  function deliverables() {
    const report = S.safeUrl(P.links && P.links.report),
      slides = S.safeUrl(P.links && P.links.slides);
    const card = (
      icon,
      en,
      ar,
      desc,
      dar,
      url,
      btnEn,
      btnAr,
    ) => `<div class="card">
      <div class="icon-tile">${icon}</div>
      <h3 data-ar-text="${ar}">${en}</h3>
      <p data-ar-text="${dar}">${desc}</p>
      ${url ? `<a class="btn primary" href="${esc(url)}" target="_blank" rel="noopener">${S.tx(btnEn, btnAr)} <span class="arrow" aria-hidden="true">→</span></a>` : S.ph("Add the link in content.js → links")}
    </div>`;
    S.mount(
      "#deliverables-cards",
      card(
        S.SECTION_ICON.policy,
        "The Report",
        "التقرير",
        "Our findings and analysis in a 15 to 20 page report, with screenshots and diagrams in the appendix.",
        "نتائجنا وتحليلنا في تقرير من 15 إلى 20 صفحة، مع لقطات الشاشة والمخططات في الملحق.",
        report,
        "Read the Report",
        "اقرأ التقرير",
      ) +
        card(
          S.SECTION_ICON["risk-plan"],
          "The Presentation",
          "العرض التقديمي",
          "A 10 to 15 minute presentation of the assessment and our recommendations.",
          "عرض مدته من 10 إلى 15 دقيقة للتقييم وتوصياتنا.",
          slides,
          "View the Slides",
          "شاهد العرض",
        ),
    );
  }

  function render() {
    facts();
    sectors();
    team();
    deliverables();
  }
  render();
  document.addEventListener("site:lang", render);
})();
