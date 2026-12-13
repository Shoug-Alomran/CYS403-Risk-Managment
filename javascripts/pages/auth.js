/* Authentication & Confidentiality Evaluator */
(function () {
  "use strict";
  const H = window.Hub, D = H.D, S = H.state, esc = H.esc;

  const OBSERVED = [
    { v: "", en: "-- observed? --", ar: "-- ملاحظ؟ --" },
    { v: "yes", en: "Yes, observed", ar: "نعم" },
    { v: "partial", en: "Partly / optional", ar: "جزئيًا / اختياري" },
    { v: "no", en: "Not offered", ar: "غير متوفر" },
    { v: "unknown", en: "Not disclosed", ar: "غير مُفصح عنه" }
  ];
  const STRENGTH = [
    { v: "", en: "-- strength --", ar: "-- القوة --" },
    { v: "strong", en: "Strong", ar: "قوي" },
    { v: "adequate", en: "Adequate", ar: "كافٍ" },
    { v: "weak", en: "Weak", ar: "ضعيف" },
    { v: "absent", en: "Absent", ar: "غير موجود" }
  ];
  const BADGE = { strong: "ok", adequate: "ok", weak: "warn", absent: "bad" };
  const GROUP_COMPONENT = { login: "software", tx: "procedures", conf: "data" };
  const allItems = D.AUTH_GROUPS.flatMap((g) => g.items);
  const get = (id) => S.auth[id] || (S.auth[id] = {});

  function renderStats() {
    const rated = allItems.filter((i) => (S.auth[i.id] || {}).strength);
    const count = (v) => rated.filter((i) => S.auth[i.id].strength === v).length;
    document.getElementById("auth-tag").textContent = `${rated.length}/${allItems.length} ${H.t("RATED", "مُقيَّم")}`;
    H.mount("#auth-stats", `
      <div class="data-block"><span class="k" data-ar-text="مُقيَّم">Rated</span><span class="v">${rated.length}<small>/${allItems.length}</small></span></div>
      <div class="data-block"><span class="k" data-ar-text="قوي">Strong</span><span class="v">${count("strong")}</span></div>
      <div class="data-block"><span class="k" data-ar-text="كافٍ">Adequate</span><span class="v">${count("adequate")}</span></div>
      <div class="data-block"><span class="k" data-ar-text="ضعيف">Weak</span><span class="v">${count("weak")}</span></div>
      <div class="data-block"><span class="k" data-ar-text="غير موجود">Absent</span><span class="v">${count("absent")}</span></div>`);
  }

  function itemCard(g, it, n) {
    const st = S.auth[it.id] || {};
    const url = H.safeUrl(st.evidence);
    return `<article class="card" data-item="${it.id}" data-group="${g.id}">
      <div style="display:flex;justify-content:space-between;gap:.5rem;align-items:flex-start">
        <div><div class="item-header">ITEM_${String(n).padStart(2, "0")} // ${g.id.toUpperCase()}</div><h3>${esc(it.en)}</h3></div>
        ${st.strength ? `<span class="badge ${BADGE[st.strength]}">${esc(H.t(STRENGTH.find((x) => x.v === st.strength).en, STRENGTH.find((x) => x.v === st.strength).ar))}</span>` : ""}
      </div>
      <p class="small">${esc(it.hint)}</p>
      <div class="form-grid">
        <label class="field"><span data-ar-text="ملاحظ؟">Observed?</span><select data-f="observed">${H.selectOptions(OBSERVED, st.observed || "")}</select></label>
        <label class="field"><span data-ar-text="القوة">Strength</span><select data-f="strength">${H.selectOptions(STRENGTH, st.strength || "")}</select></label>
        <label class="field span-all"><span data-ar-text="رابط الدليل">Evidence link</span><input type="text" data-f="evidence" value="${esc(st.evidence || "")}" placeholder="https://… or 'Appendix Fig. A3'"></label>
        <label class="field span-all"><span data-ar-text="نقطة الضعف">Weakness</span><textarea data-f="weakness" rows="2">${esc(st.weakness || "")}</textarea></label>
        <label class="field span-all"><span data-ar-text="التوصية">Recommendation</span><textarea data-f="rec" rows="2">${esc(st.rec || "")}</textarea></label>
      </div>
      <div class="card-foot no-print">
        ${url ? `<a class="btn sm" href="${esc(url)}" target="_blank" rel="noopener noreferrer" data-ar-text="فتح الدليل ↗">Open evidence ↗</a>` : ""}
        <button type="button" class="btn sm" data-send ${st.strength === "weak" || st.strength === "absent" ? "" : "disabled"} title="Enabled for weak or absent items" data-ar-text="إرسال إلى سجل المخاطر">Send to risk register</button>
      </div>
    </article>`;
  }

  function renderGroups() {
    let n = 0;
    H.mount("#groups", D.AUTH_GROUPS.map((g, gi) => `
      <section class="section" id="g-${g.id}" aria-labelledby="h-${g.id}">
        <div class="section-label">0${gi + 1}_${g.id.toUpperCase()}</div>
        <h2 id="h-${g.id}" data-ar-text="${esc(g.ar)}">${esc(g.en)}</h2>
        <div class="grid c2">${g.items.map((it) => itemCard(g, it, ++n)).join("")}</div>
      </section>`).join(""));
  }

  const root = document.getElementById("groups");
  root.addEventListener("change", (e) => {
    const card = e.target.closest("[data-item]");
    const f = e.target.dataset.f;
    if (!card || !f) return;
    get(card.dataset.item)[f] = e.target.value;
    H.save();
    renderStats();
    if (f === "strength" || f === "evidence") {
      const g = D.AUTH_GROUPS.find((x) => x.id === card.dataset.group);
      const it = g.items.find((x) => x.id === card.dataset.item);
      const idx = allItems.indexOf(it) + 1;
      const tmp = document.createElement("div");
      tmp.innerHTML = itemCard(g, it, idx);
      const fresh = tmp.firstElementChild;
      card.replaceWith(fresh);
      H.applyLang(fresh);
      const again = fresh.querySelector(`[data-f="${f}"]`);
      if (again) again.focus();
    }
  });

  root.addEventListener("click", (e) => {
    const b = e.target.closest("[data-send]");
    if (!b) return;
    const card = b.closest("[data-item]");
    const it = allItems.find((x) => x.id === card.dataset.item);
    const st = get(it.id);
    const n = S.risks.reduce((m, r) => Math.max(m, parseInt(String(r.code || "").replace(/\D/g, ""), 10) || 0), 0) + 1;
    S.risks.push({
      id: H.uid("risk"), code: "R-" + String(n).padStart(2, "0"), example: false,
      component: GROUP_COMPONENT[card.dataset.group], asset: it.en,
      threat: st.weakness ? "Exploitation of: " + st.weakness : `Weak or absent ${it.en.toLowerCase()}`,
      cause: "", vulnerability: st.weakness || "", impact: "", likelihood: "", strategy: "mitigate",
      controls: st.rec || "", rImpact: "", rLikelihood: "", decision: "", owner: "",
      cia: { c: card.dataset.group !== "tx", i: card.dataset.group === "tx", a: false }
    });
    H.save();
    H.toast(H.t("Draft risk added. Score it on the workbench.", "أُضيف خطر مبدئي. قيّموه في المنصة."));
  });

  function render() { renderStats(); renderGroups(); }
  render();
  document.addEventListener("hub:lang", render);
  document.addEventListener("hub:external", render);
})();
