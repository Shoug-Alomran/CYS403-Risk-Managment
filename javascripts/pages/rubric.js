/* Rubric Tracker */
(function () {
  "use strict";
  const H = window.Hub, D = H.D, S = H.state, esc = H.esc;

  const LINKS = {
    r1: "../report/#sec-intro", r2: "../report/#sec-exec", r3: "../references/", r4: "../report/#formatting",
    r5: "../#deadlines", r6: "../report/#sec-state", r7: "../risk-plan/", r8: "../auth-evaluator/",
    r9: "../policy/", r10: "../enhanced/", r11: "../enhanced/#cia", r12: "../report/#sec-conclusion",
    p1: "../presentation/#slides", p2: "../presentation/#slides", p3: "../presentation/#timer", p4: "../presentation/#qa",
    p5: "../presentation/#slides", p6: "../presentation/#slides", p7: "../presentation/#timer", p8: "../references/"
  };

  function sum(kind, list) {
    return list.reduce((a, c) => {
      const v = S.rubric[kind][c.id] && S.rubric[kind][c.id].score;
      return a + (v ? parseFloat(v) : 0);
    }, 0);
  }

  function table(kind, list, max) {
    const rows = list.map((c, i) => {
      const st = S.rubric[kind][c.id] || {};
      return `<tr data-kind="${kind}" data-id="${c.id}">
        <td class="mono muted">${String(i + 1).padStart(2, "0")}</td>
        <td class="main" style="min-width:170px"><strong data-ar-text="${esc(c.ar)}">${esc(c.en)}</strong></td>
        <td style="min-width:260px">${esc(c.good)}</td>
        ${kind === "report" ? `<td class="small" style="min-width:140px"><a href="${LINKS[c.id]}">${esc(c.section)}</a></td>` :
          `<td class="small"><a href="${LINKS[c.id]}" data-ar-text="فتح">Open</a></td>`}
        <td><select data-f="score" aria-label="Score for ${esc(c.en)}">${H.selectOptions(D.SCORE_LEVELS, st.score || "")}</select></td>
        <td><select data-f="owner" aria-label="Owner for ${esc(c.en)}">${H.memberOptions(st.owner)}</select></td>
        <td><select data-f="status" aria-label="Status for ${esc(c.en)}">${H.selectOptions(D.STATUSES, st.status || "todo")}</select></td>
      </tr>`;
    }).join("");
    const total = sum(kind, list);
    return `<div class="table-wrap"><table class="data">
      <caption class="sr-only">${kind === "report" ? "Report rubric" : "Presentation rubric"}</caption>
      <thead><tr><th>#</th><th data-ar-text="المعيار">Criterion</th><th data-ar-text="ما يبدو عليه الاستيفاء الكافي">What "Adequately" looks like</th>
      <th data-ar-text="${kind === "report" ? "القسم" : "الأداة"}">${kind === "report" ? "Report section" : "Tool"}</th>
      <th data-ar-text="الدرجة">Self-score</th><th data-ar-text="المسؤول">Owner</th><th data-ar-text="الحالة">Status</th></tr></thead>
      <tbody>${rows}</tbody>
      <tfoot><tr><td colspan="4" class="right">TOTAL</td><td colspan="3"><span id="total-${kind}">${total.toFixed(2)}</span> / ${max}</td></tr></tfoot>
    </table></div>`;
  }

  function renderTotals() {
    const r = sum("report", D.REPORT_RUBRIC), p = sum("pres", D.PRES_RUBRIC);
    const scored = D.REPORT_RUBRIC.filter((c) => (S.rubric.report[c.id] || {}).score).length + D.PRES_RUBRIC.filter((c) => (S.rubric.pres[c.id] || {}).score).length;
    const done = D.REPORT_RUBRIC.filter((c) => (S.rubric.report[c.id] || {}).status === "done").length + D.PRES_RUBRIC.filter((c) => (S.rubric.pres[c.id] || {}).status === "done").length;
    H.mount("#totals", `
      <div class="data-block"><span class="k" data-ar-text="التقرير">Report</span><span class="v">${r.toFixed(2)}<small>/15</small></span></div>
      <div class="data-block"><span class="k" data-ar-text="العرض">Presentation</span><span class="v">${p.toFixed(2)}<small>/10</small></span></div>
      <div class="data-block"><span class="k" data-ar-text="المجموع">Combined</span><span class="v">${(r + p).toFixed(2)}<small>/25</small></span></div>
      <div class="data-block"><span class="k" data-ar-text="مُقيَّم">Scored</span><span class="v">${scored}<small>/20</small></span></div>
      <div class="data-block"><span class="k" data-ar-text="مكتمل">Done</span><span class="v">${done}<small>/20</small></span></div>`);
    const tr = document.getElementById("total-report"), tp = document.getElementById("total-pres");
    if (tr) tr.textContent = r.toFixed(2);
    if (tp) tp.textContent = p.toFixed(2);
  }

  function render() {
    H.mount("#report-table", table("report", D.REPORT_RUBRIC, 15));
    H.mount("#pres-table", table("pres", D.PRES_RUBRIC, 10));
    renderTotals();
  }

  document.getElementById("content").addEventListener("change", (e) => {
    const tr = e.target.closest("tr[data-kind]");
    if (!tr || !e.target.dataset.f) return;
    const bucket = S.rubric[tr.dataset.kind];
    bucket[tr.dataset.id] = Object.assign({}, bucket[tr.dataset.id], { [e.target.dataset.f]: e.target.value });
    H.save();
    renderTotals();
  });

  render();
  document.addEventListener("hub:lang", render);
  document.addEventListener("hub:external", render);
})();
