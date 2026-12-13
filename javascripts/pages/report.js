/* Report Builder */
(function () {
  "use strict";
  const H = window.Hub, D = H.D, S = H.state, esc = H.esc;

  const TOOLS = {
    cover: [["../team/", "Team names", "أسماء الفريق"]],
    intro: [["../company/", "Company choice", "اختيار الشركة"]],
    state: [["../company/", "Evidence comparison", "مقارنة الأدلة"], ["../auth-evaluator/", "Auth worksheet", "ورقة المصادقة"]],
    rmp: [["../risk-plan/", "Risk register", "سجل المخاطر"], ["../auth-evaluator/", "Auth evaluator", "مقيّم المصادقة"], ["../policy/", "Policy analysis", "تحليل السياسات"], ["../enhanced/", "Enhanced & CIA", "النهج المحسّن"]],
    refs: [["../references/", "References Manager", "إدارة المراجع"]],
    appendix: [["../risk-plan/#heatmap", "Heat map (print)", "مصفوفة الحرارة"]]
  };

  const secState = (id) => S.report.sections[id] || (S.report.sections[id] = {});
  const pagesOf = (s) => {
    const v = (S.report.sections[s.id] || {}).pages;
    return v === undefined || v === "" ? s.pages : parseFloat(v) || 0;
  };

  function renderBudget() {
    const total = D.REPORT_SECTIONS.filter((s) => s.counts).reduce((a, s) => a + pagesOf(s), 0);
    const done = D.REPORT_SECTIONS.filter((s) => (S.report.sections[s.id] || {}).done).length;
    const ok = total >= 15 && total <= 20;
    const fmt = D.FORMAT_CHECKLIST.filter((x) => S.report.format[x.id]).length;
    H.mount("#budget", `
      <div class="data-block"><span class="k" data-ar-text="مجموع الصفحات">Planned pages</span><span class="v ${ok ? "" : "accent"}">${total}<small> / 15-20</small></span></div>
      <div class="data-block"><span class="k" data-ar-text="الحالة">Page budget</span><span class="v" style="font-size:1.1rem">${ok ? `<span class="badge ok" data-ar-text="ضمن الحد">WITHIN RANGE</span>` : total < 15 ? `<span class="badge bad" data-ar-text="أقل من 15">UNDER 15</span>` : `<span class="badge bad" data-ar-text="أكثر من 20">OVER 20</span>`}</span></div>
      <div class="data-block"><span class="k" data-ar-text="الأقسام المكتملة">Sections done</span><span class="v">${done}<small>/${D.REPORT_SECTIONS.length}</small></span></div>
      <div class="data-block"><span class="k" data-ar-text="التنسيق">Formatting</span><span class="v">${fmt}<small>/${D.FORMAT_CHECKLIST.length}</small></span></div>`);
    document.getElementById("report-status").textContent = `${done}/${D.REPORT_SECTIONS.length} ${H.t("SECTIONS", "أقسام")}`;
  }

  function renderSections() {
    H.mount("#sections", D.REPORT_SECTIONS.map((s, i) => {
      const st = S.report.sections[s.id] || {};
      const tools = (TOOLS[s.id] || []).map((t) => `<a class="btn sm" href="${t[0]}" data-ar-text="${esc(t[2])}">${esc(t[1])}</a>`).join("");
      const sub = s.sub ? `<div class="table-wrap" style="margin:.75rem 0"><table class="data"><thead><tr><th>SUB</th><th data-ar-text="القسم الفرعي">Subsection</th><th class="right" data-ar-text="صفحات">Pages</th></tr></thead><tbody>
        ${s.sub.map((x, j) => `<tr><td class="mono muted">${i + 1}.${j + 1}</td><td class="main">${esc(x.en)}</td><td class="right mono">${x.pages}</td></tr>`).join("")}
        </tbody></table></div>` : "";
      return `<article class="card${st.done ? " selected" : ""}" id="sec-${s.id}" style="margin-bottom:1rem" data-sec="${s.id}">
        <div style="display:flex;justify-content:space-between;gap:1rem;flex-wrap:wrap;align-items:flex-start">
          <div>
            <div class="item-header">IDX_${String(i + 1).padStart(2, "0")} // SECTION ${s.counts ? "" : "// NOT COUNTED"}</div>
            <h3 data-ar-text="${esc(s.ar)}">${esc(s.en)}</h3>
          </div>
          <div class="btn-row">
            <label class="field" style="width:90px"><span data-ar-text="صفحات">Pages</span><input type="number" min="0" max="20" step="0.5" data-f="pages" value="${st.pages !== undefined && st.pages !== "" ? esc(st.pages) : s.pages}" ${s.counts ? "" : "disabled"}></label>
            <label class="field" style="width:150px"><span data-ar-text="المسؤول">Owner</span><select data-f="owner">${H.memberOptions(st.owner)}</select></label>
            <label class="inline-check" style="margin-top:1.2rem"><input type="checkbox" data-f="done" ${st.done ? "checked" : ""}> <span data-ar-text="مكتمل">Done</span></label>
          </div>
        </div>
        <p style="margin:.25rem 0 .75rem"><span class="mono small accent">REQUIRED:</span> ${esc(s.must)}</p>
        ${sub}
        <div class="mono small muted" data-ar-text="أسئلة إرشادية">GUIDING_QUESTIONS</div>
        <ul style="margin-top:.35rem">${s.questions.map((q) => `<li>${esc(q)}</li>`).join("")}</ul>
        ${tools ? `<div class="card-foot"><span class="mono small muted">TOOLS:</span>${tools}</div>` : ""}
      </article>`;
    }).join(""));
  }

  function checklist(sel, list, bucket) {
    H.mount(sel, list.map((x, i) => `<li><label>
      <input type="checkbox" data-bucket="${bucket}" data-id="${x.id}" ${S.report[bucket][x.id] ? "checked" : ""}>
      <span class="idx">0x${String(i + 1).padStart(2, "0")}</span><span class="txt">${esc(x.en)}</span></label></li>`).join(""));
  }

  function render() {
    renderBudget();
    renderSections();
    checklist("#fmt-list", D.FORMAT_CHECKLIST, "format");
    checklist("#sub-list", D.SUBMISSION_CHECKLIST, "submit");
  }

  document.getElementById("sections").addEventListener("change", (e) => {
    const card = e.target.closest("[data-sec]");
    const f = e.target.dataset.f;
    if (!card || !f) return;
    const st = secState(card.dataset.sec);
    if (f === "done") { st.done = e.target.checked; card.classList.toggle("selected", st.done); }
    else st[f] = e.target.value;
    H.save();
    renderBudget();
  });

  ["#fmt-list", "#sub-list"].forEach((sel) => document.querySelector(sel).addEventListener("change", (e) => {
    const t = e.target;
    if (!t.dataset.bucket) return;
    S.report[t.dataset.bucket][t.dataset.id] = t.checked;
    H.save();
    renderBudget();
  }));

  render();
  document.addEventListener("hub:lang", render);
  document.addEventListener("hub:external", render);
})();
