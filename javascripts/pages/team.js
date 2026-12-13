/* Team & Timeline */
(function () {
  "use strict";
  const H = window.Hub, D = H.D, S = H.state, esc = H.esc;

  /* Rows of the assignment matrix; each knows where its owner is stored. */
  function rows() {
    const out = [];
    D.REPORT_SECTIONS.forEach((s) => out.push({ group: "REPORT_SECTIONS", key: "sec:" + s.id, en: s.en, ar: s.ar,
      get: () => (S.report.sections[s.id] || {}).owner, set: (v) => { (S.report.sections[s.id] = S.report.sections[s.id] || {}).owner = v; } }));
    D.REPORT_RUBRIC.forEach((c) => out.push({ group: "REPORT_RUBRIC", key: "rr:" + c.id, en: c.en, ar: c.ar,
      get: () => (S.rubric.report[c.id] || {}).owner, set: (v) => { (S.rubric.report[c.id] = S.rubric.report[c.id] || {}).owner = v; } }));
    D.PRES_RUBRIC.forEach((c) => out.push({ group: "PRESENTATION_RUBRIC", key: "pr:" + c.id, en: c.en, ar: c.ar,
      get: () => (S.rubric.pres[c.id] || {}).owner, set: (v) => { (S.rubric.pres[c.id] = S.rubric.pres[c.id] || {}).owner = v; } }));
    return out;
  }

  function workload(i) {
    const own = rows().filter((r) => String(r.get()) === String(i)).length;
    const risks = S.risks.filter((r) => String(r.owner) === String(i)).length;
    const slides = (S.pres.slides || D.DEFAULT_SLIDES).filter((s) => String(s.speaker) === String(i));
    const mins = slides.reduce((a, s) => a + (parseFloat(s.min) || 0), 0);
    return { own, risks, slides: slides.length, mins };
  }

  function renderMembers() {
    H.mount("#member-cards", [0, 1, 2, 3].map((i) => {
      const w = workload(i);
      return `<article class="card" data-m="${i}">
        <div class="item-header">MEMBER_0${i + 1}</div>
        <label class="field" style="margin-top:.5rem"><span data-ar-text="الاسم">Name</span><input type="text" data-f="members" value="${esc(S.team.members[i] || "")}" placeholder="Member ${i + 1}"></label>
        <label class="field" style="margin-top:.5rem"><span data-ar-text="الدور">Role / focus</span><input type="text" data-f="roles" value="${esc(S.team.roles[i] || "")}" placeholder="e.g. risk register lead"></label>
        <div class="meta-panel" style="margin-top:.75rem">
          <div class="meta-row"><span class="k" data-ar-text="مهام">Rows owned</span><span class="v mono">${w.own}</span></div>
          <div class="meta-row"><span class="k" data-ar-text="مخاطر">Risks owned</span><span class="v mono">${w.risks}</span></div>
          <div class="meta-row"><span class="k" data-ar-text="وقت العرض">Talk time</span><span class="v mono">${w.slides} slides · ${w.mins.toFixed(2)} min</span></div>
        </div>
      </article>`;
    }).join(""));
  }

  function renderMatrix() {
    const names = H.members();
    let lastGroup = "";
    const body = rows().map((r) => {
      let head = "";
      if (r.group !== lastGroup) {
        lastGroup = r.group;
        head = `<tr><td colspan="${names.length + 2}" class="mono small accent" style="background:var(--bg-elevated)">// ${r.group}</td></tr>`;
      }
      const cur = r.get();
      return head + `<tr data-key="${r.key}"><td class="main" data-ar-text="${esc(r.ar)}">${esc(r.en)}</td>
        ${names.map((n, i) => `<td style="text-align:center"><input type="radio" name="${r.key}" value="${i}" ${String(cur) === String(i) ? "checked" : ""} aria-label="${esc(n)} owns ${esc(r.en)}"></td>`).join("")}
        <td class="no-print"><button type="button" class="btn sm ghost" data-clear ${cur === undefined || cur === "" ? "disabled" : ""} aria-label="Clear owner">✕</button></td></tr>`;
    }).join("");
    const unassigned = rows().filter((r) => r.get() === undefined || r.get() === "").length;
    H.mount("#assign-table", `
      ${unassigned ? `<div class="alert-banner warn"><span class="tag">UNASSIGNED</span><p>${unassigned} <span data-ar-text="صفوف بلا مسؤول.">rows have no owner.</span></p></div>` : `<div class="alert-banner info"><span class="tag">ALL_ASSIGNED</span><p data-ar-text="كل الصفوف لها مسؤول.">Every row has an owner.</p></div>`}
      <div class="table-wrap"><table class="data"><caption class="sr-only">Task assignment matrix</caption>
      <thead><tr><th data-ar-text="القسم / المعيار">Section / criterion</th>${names.map((n) => `<th style="text-align:center">${esc(n)}</th>`).join("")}<th class="no-print"></th></tr></thead>
      <tbody>${body}</tbody></table></div>`);
  }

  function renderTimeline() {
    H.mount("#timeline-list", D.TIMELINE.map((w) => {
      const done = w.tasks.every((t) => S.team.tasks[t.id]);
      const n = w.tasks.filter((t) => S.team.tasks[t.id]).length;
      return `<div class="tl-week${w.milestone ? " milestone" : ""}${done ? " done" : ""}">
        <div style="display:flex;gap:.75rem;align-items:baseline;flex-wrap:wrap">
          <span class="mono accent">WEEK_${String(w.week).padStart(2, "0")}</span>
          <h3 style="margin:0" data-ar-text="${esc(w.ar)}">${esc(w.en)}</h3>
          <span class="badge ${done ? "ok" : ""}">${n}/${w.tasks.length}</span>
          ${w.week === 12 ? `<span class="badge bad" data-ar-text="موعد نهائي ثابت">HARD DEADLINE</span>` : ""}
        </div>
        <ul class="checklist" style="margin-top:.6rem">${w.tasks.map((t, i) => `<li><label><input type="checkbox" data-task="${t.id}" ${S.team.tasks[t.id] ? "checked" : ""}><span class="idx">0x${String(i + 1).padStart(2, "0")}</span><span class="txt">${esc(t.en)}</span></label></li>`).join("")}</ul>
      </div>`;
    }).join(""));
  }

  document.getElementById("member-cards").addEventListener("change", (e) => {
    const card = e.target.closest("[data-m]");
    if (!card || !e.target.dataset.f) return;
    S.team[e.target.dataset.f][Number(card.dataset.m)] = e.target.value.trim();
    H.save();
    renderMatrix();
  });

  const at = document.getElementById("assign-table");
  at.addEventListener("change", (e) => {
    if (e.target.type !== "radio") return;
    const r = rows().find((x) => x.key === e.target.name);
    r.set(e.target.value);
    H.save();
    renderMembers();
    const name = e.target.name, val = e.target.value;
    renderMatrix();
    const again = at.querySelector(`input[name="${name}"][value="${val}"]`);
    if (again) again.focus();
  });
  at.addEventListener("click", (e) => {
    if (!e.target.closest("[data-clear]")) return;
    const key = e.target.closest("tr").dataset.key;
    rows().find((x) => x.key === key).set("");
    H.save();
    renderMatrix(); renderMembers();
  });

  document.getElementById("timeline-list").addEventListener("change", (e) => {
    if (!e.target.dataset.task) return;
    S.team.tasks[e.target.dataset.task] = e.target.checked;
    H.save();
    renderTimeline();
    const again = document.querySelector(`[data-task="${e.target.dataset.task}"]`);
    if (again) again.focus();
  });

  function render() { renderMembers(); renderMatrix(); renderTimeline(); }
  render();
  document.addEventListener("hub:lang", render);
  document.addEventListener("hub:external", render);
})();
