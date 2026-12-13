/* Enhanced Approach & CIA Triad */
(function () {
  "use strict";
  const H = window.Hub, D = H.D, S = H.state, esc = H.esc;

  const inh = (r) => (r.impact && r.likelihood ? r.impact * r.likelihood : 0);
  const riskById = (id) => S.risks.find((r) => r.id === id);
  const lvl = (s) => { const L = D.level(s); return L ? `<span class="lvl ${L.id}">${s} ${H.t(L.en, L.ar)}</span>` : `<span class="lvl none">—</span>`; };

  function renderTag() {
    document.getElementById("prop-tag").textContent = `${S.proposals.length} ${H.t("PROPOSALS", "مقترحات")}`;
  }

  function renderTop() {
    const top = S.risks.filter((r) => inh(r)).sort((a, b) => inh(b) - inh(a)).slice(0, 8);
    if (!top.length) {
      H.mount("#top-list", `<div class="empty-state"><span data-ar-text="لا توجد مخاطر مُقيّمة بعد.">No scored risks yet.</span> <a href="../risk-plan/" data-ar-text="افتحوا منصة المخاطر">Open the risk workbench</a></div>`);
      return;
    }
    H.mount("#top-list", `<div class="table-wrap"><table class="data">
      <thead><tr><th>ID</th><th data-ar-text="الأصل / التهديد">Asset / threat</th><th data-ar-text="الأصلي">Inherent</th><th>CIA</th><th data-ar-text="المقترحات">Proposals</th><th></th></tr></thead>
      <tbody>${top.map((r) => {
        const n = S.proposals.filter((p) => p.riskId === r.id).length;
        return `<tr data-id="${r.id}"><td class="mono main">${esc(r.code)}${r.example ? ` <span class="badge example">EX</span>` : ""}</td>
          <td><strong class="main">${esc(r.asset)}</strong><br>${esc(r.threat)}</td>
          <td>${lvl(inh(r))}</td>
          <td class="mono">${["c", "i", "a"].filter((k) => r.cia && r.cia[k]).join("").toUpperCase() || "—"}</td>
          <td class="mono">${n}</td>
          <td class="no-print"><button type="button" class="btn sm" data-make data-ar-text="إنشاء مقترح">Create proposal</button></td></tr>`;
      }).join("")}</tbody></table></div>`);
  }

  function propCard(p, i) {
    const r = riskById(p.riskId);
    return `<article class="card" data-prop="${p.id}" style="margin-bottom:1rem">
      <div style="display:flex;justify-content:space-between;gap:.5rem;flex-wrap:wrap">
        <div class="item-header">PROPOSAL_${String(i + 1).padStart(2, "0")} ${r ? "// " + esc(r.code) : ""}</div>
        <button type="button" class="btn sm ghost danger no-print" data-del aria-label="Delete proposal">✕</button>
      </div>
      <div class="form-grid" style="margin-top:.5rem">
        <label class="field span-2"><span data-ar-text="العنوان">Title</span><input type="text" data-f="title" value="${esc(p.title || "")}" placeholder="e.g. App-based MFA with transaction signing"></label>
        <label class="field"><span data-ar-text="الخطر المرتبط">Linked risk</span><select data-f="riskId"><option value="">—</option>${S.risks.map((x) => `<option value="${x.id}"${x.id === p.riskId ? " selected" : ""}>${esc(x.code)} ${esc(String(x.asset).slice(0, 30))}</option>`).join("")}</select></label>
        <label class="field"><span data-ar-text="المسؤول">Owner</span><select data-f="owner">${H.memberOptions(p.owner)}</select></label>
        <label class="field span-all"><span data-ar-text="الوصف">What we propose</span><textarea data-f="desc" rows="2">${esc(p.desc || "")}</textarea></label>
        <div class="field span-all"><span data-ar-text="الخصائص التي يحسّنها">Improves</span>
          <div class="btn-row" style="text-transform:none;letter-spacing:0">
            <label class="inline-check"><input type="checkbox" data-cia="c" ${p.cia && p.cia.c ? "checked" : ""}> Confidentiality</label>
            <label class="inline-check"><input type="checkbox" data-cia="i" ${p.cia && p.cia.i ? "checked" : ""}> Integrity</label>
            <label class="inline-check"><input type="checkbox" data-cia="a" ${p.cia && p.cia.a ? "checked" : ""}> Availability</label>
          </div></div>
        <label class="field"><span data-ar-text="قبل">Before</span><textarea data-f="before" rows="3" placeholder="Current state and its weakness">${esc(p.before || "")}</textarea></label>
        <label class="field"><span data-ar-text="بعد">After</span><textarea data-f="after" rows="3" placeholder="State after the improvement">${esc(p.after || "")}</textarea></label>
      </div>
    </article>`;
  }

  function renderProps() {
    if (!S.proposals.length) {
      H.mount("#prop-list", `<div class="empty-state" data-ar-text="لا توجد مقترحات. أنشئوا واحدًا من أعلى المخاطر أو مقترحًا فارغًا.">No proposals yet. Create one from a top risk or add a blank proposal.</div>`);
      return;
    }
    H.mount("#prop-list", S.proposals.map(propCard).join(""));
  }

  function renderBoard() {
    const cols = [
      { k: "c", en: "Confidentiality", ar: "السرية" },
      { k: "i", en: "Integrity", ar: "السلامة" },
      { k: "a", en: "Availability", ar: "التوافر" }
    ];
    H.mount("#cia-board", cols.map((c) => {
      const items = S.proposals.filter((p) => p.cia && p.cia[c.k]);
      return `<div class="cia-col"><div class="cia-col-head"><h3 data-ar-text="${c.ar}">${c.en}</h3><span class="badge ${items.length ? "ok" : "bad"}">${items.length}</span></div>
        <div class="cia-col-body">${items.length ? items.map((p) => `<div class="cia-item"><b>${esc(p.title || H.t("Untitled proposal", "مقترح بلا عنوان"))}</b>
          ${p.riskId && riskById(p.riskId) ? `<span class="mono small muted">${esc(riskById(p.riskId).code)}</span>` : ""}
          <div class="ba"><span data-ar-text="قبل">Before</span><span>${esc(p.before || "—")}</span><span data-ar-text="بعد">After</span><span>${esc(p.after || "—")}</span></div></div>`).join("")
          : `<div class="empty-state" data-ar-text="لا يوجد مقترح يحسّن هذه الخاصية بعد.">No proposal improves this property yet.</div>`}</div></div>`;
    }).join(""));
  }

  function renderAll() { renderTag(); renderTop(); renderProps(); renderBoard(); }

  function addProposal(risk) {
    S.proposals.push({
      id: H.uid("prop"), riskId: risk ? risk.id : "", owner: risk ? risk.owner : "",
      title: risk ? `Improve: ${risk.threat}` : "",
      desc: risk && risk.controls ? risk.controls.replace(/\n/g, "; ") : "",
      cia: risk && risk.cia ? Object.assign({}, risk.cia) : { c: false, i: false, a: false },
      before: risk ? (risk.vulnerability || "") : "", after: ""
    });
    H.save();
    renderAll();
    const last = document.querySelector("#prop-list [data-prop]:last-child input");
    if (last) { last.focus(); last.scrollIntoView({ block: "center", behavior: H.reducedMotion() ? "auto" : "smooth" }); }
  }

  document.getElementById("top-list").addEventListener("click", (e) => {
    if (!e.target.closest("[data-make]")) return;
    addProposal(riskById(e.target.closest("tr").dataset.id));
  });
  document.getElementById("add-blank").addEventListener("click", () => addProposal(null));

  const list = document.getElementById("prop-list");
  list.addEventListener("change", (e) => {
    const card = e.target.closest("[data-prop]");
    if (!card) return;
    const p = S.proposals.find((x) => x.id === card.dataset.prop);
    if (e.target.dataset.f) p[e.target.dataset.f] = e.target.value;
    if (e.target.dataset.cia) { p.cia = p.cia || {}; p.cia[e.target.dataset.cia] = e.target.checked; }
    H.save();
    renderTag(); renderTop(); renderBoard();
  });
  list.addEventListener("click", (e) => {
    if (!e.target.closest("[data-del]")) return;
    if (!confirm(H.t("Delete this proposal?", "حذف هذا المقترح؟"))) return;
    const id = e.target.closest("[data-prop]").dataset.prop;
    S.proposals = S.proposals.filter((x) => x.id !== id);
    H.save();
    renderAll();
  });

  renderAll();
  document.addEventListener("hub:lang", renderAll);
  document.addEventListener("hub:external", renderAll);
})();
