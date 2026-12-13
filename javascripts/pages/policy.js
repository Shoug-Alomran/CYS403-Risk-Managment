/* Policy & Standards Analysis */
(function () {
  "use strict";
  const H = window.Hub, D = H.D, S = H.state, esc = H.esc;

  const FOUND = [
    { v: "", en: "-- found? --", ar: "-- موجود؟ --" },
    { v: "yes", en: "Found, clear", ar: "موجود وواضح" },
    { v: "partial", en: "Found, partial", ar: "موجود جزئيًا" },
    { v: "no", en: "Not found", ar: "غير موجود" }
  ];
  const BADGE = { yes: "ok", partial: "warn", no: "bad" };
  const get = (id) => {
    const it = S.policy.items[id] || (S.policy.items[id] = {});
    it.std = it.std || {};
    return it;
  };

  function renderTag() {
    const n = D.POLICY_ITEMS.filter((i) => (S.policy.items[i.id] || {}).found).length;
    document.getElementById("pol-tag").textContent = `${n}/${D.POLICY_ITEMS.length} ${H.t("REVIEWED", "تمت مراجعتها")}`;
  }

  function guidanceCard(it, i) {
    const st = S.policy.items[it.id] || { std: {} };
    const std = st.std || {};
    const url = H.safeUrl(st.url);
    return `<article class="card" data-item="${it.id}">
      <div style="display:flex;justify-content:space-between;gap:.5rem">
        <div><div class="item-header">ITEM_${String(i + 1).padStart(2, "0")} // GUIDANCE</div><h3 data-ar-text="${esc(it.ar)}">${esc(it.en)}</h3></div>
        ${st.found ? `<span class="badge ${BADGE[st.found]}">${esc(H.t(FOUND.find((x) => x.v === st.found).en, FOUND.find((x) => x.v === st.found).ar))}</span>` : ""}
      </div>
      <p class="small"><span class="mono muted">LOOK_FOR:</span> ${esc(it.hint)}</p>
      <div class="form-grid">
        <label class="field"><span data-ar-text="موجود؟">Found?</span><select data-f="found">${H.selectOptions(FOUND, st.found || "")}</select></label>
        <label class="field"><span data-ar-text="الرابط">Where (URL)</span><input type="text" data-f="url" value="${esc(st.url || "")}" placeholder="https://…"></label>
        <label class="field span-all"><span data-ar-text="الفجوة مقابل المعايير">Gap vs. standards</span><textarea data-f="gap" rows="2">${esc(st.gap || "")}</textarea></label>
        <div class="field span-all"><span data-ar-text="المعايير المرتبطة">Related standards</span>
          <div class="btn-row" style="text-transform:none;letter-spacing:0">${D.STANDARDS.map((s) =>
            `<label class="inline-check"><input type="checkbox" data-std="${s.id}" ${std[s.id] ? "checked" : ""}> ${esc(s.short)}</label>`).join("")}</div>
        </div>
      </div>
      ${url ? `<div class="card-foot no-print"><a class="btn sm" href="${esc(url)}" target="_blank" rel="noopener noreferrer" data-ar-text="فتح ↗">Open ↗</a></div>` : ""}
    </article>`;
  }

  function renderGuidance() {
    H.mount("#guidance-list", D.POLICY_ITEMS.map(guidanceCard).join(""));
  }

  function renderStandards() {
    H.mount("#standards-list", D.STANDARDS.map((s, i) => {
      const v = S.policy.verified[s.id] || {};
      return `<article class="card" data-std-card="${s.id}">
        <div class="item-header">STD_0${i + 1} // ${esc(s.short)}</div>
        <h3>${esc(s.en)}</h3>
        <dl class="kv-list" style="margin:.75rem 0">
          <dt data-ar-text="الجهة">Issuer</dt><dd>${esc(s.body)}</dd>
          <dt data-ar-text="النطاق">Scope</dt><dd>${esc(s.scope)}</dd>
          <dt data-ar-text="الاستخدام">Use it for</dt><dd>${esc(s.use)}</dd>
        </dl>
        <div class="form-grid">
          <label class="field"><span data-ar-text="الإصدار الذي تحققتم منه">Version you verified</span><input type="text" data-v="version" value="${esc(v.version || "")}" placeholder="e.g. edition / year"></label>
          <label class="inline-check" style="align-self:end;padding-bottom:.5rem"><input type="checkbox" data-v="ok" ${v.ok ? "checked" : ""}> <span data-ar-text="تم التحقق من الموقع الرسمي">Verified on the official site</span></label>
        </div>
        <div class="card-foot"><a class="btn sm" href="${esc(s.url)}" target="_blank" rel="noopener noreferrer" data-ar-text="الموقع الرسمي ↗">Official site ↗</a>
          ${v.ok ? `<span class="badge ok">VERIFIED${v.version ? " · " + esc(v.version) : ""}</span>` : `<span class="badge warn" data-ar-text="لم يتم التحقق">NOT VERIFIED</span>`}</div>
      </article>`;
    }).join(""));
  }

  function renderMatrix() {
    const sym = { yes: "●", partial: "◐", no: "○" };
    H.mount("#matrix-table", `<div class="table-wrap"><table class="data">
      <caption class="sr-only">Customer guidance mapped to standards</caption>
      <thead><tr><th data-ar-text="الإرشاد">Guidance</th><th data-ar-text="الحالة">Status</th>${D.STANDARDS.map((s) => `<th style="text-align:center">${esc(s.short)}</th>`).join("")}<th data-ar-text="الفجوة">Gap</th></tr></thead>
      <tbody>${D.POLICY_ITEMS.map((it) => {
        const st = S.policy.items[it.id] || {};
        const std = st.std || {};
        return `<tr><td class="main">${esc(it.en)}</td>
          <td class="mono nowrap">${st.found ? sym[st.found] + " " + esc(FOUND.find((x) => x.v === st.found).en) : "—"}</td>
          ${D.STANDARDS.map((s) => `<td style="text-align:center" class="mono">${std[s.id] ? "✓" : ""}</td>`).join("")}
          <td class="small">${esc(st.gap || "")}</td></tr>`;
      }).join("")}</tbody></table></div>`);
  }

  document.getElementById("guidance-list").addEventListener("change", (e) => {
    const card = e.target.closest("[data-item]");
    if (!card) return;
    const st = get(card.dataset.item);
    if (e.target.dataset.f) st[e.target.dataset.f] = e.target.value;
    if (e.target.dataset.std) st.std[e.target.dataset.std] = e.target.checked;
    H.save();
    renderTag();
    renderMatrix();
    if (e.target.dataset.f === "found" || e.target.dataset.f === "url") {
      const i = D.POLICY_ITEMS.findIndex((x) => x.id === card.dataset.item);
      const tmp = document.createElement("div");
      tmp.innerHTML = guidanceCard(D.POLICY_ITEMS[i], i);
      const fresh = tmp.firstElementChild;
      card.replaceWith(fresh);
      H.applyLang(fresh);
      const again = fresh.querySelector(`[data-f="${e.target.dataset.f}"]`);
      if (again) again.focus();
    }
  });

  document.getElementById("standards-list").addEventListener("change", (e) => {
    const card = e.target.closest("[data-std-card]");
    if (!card || !e.target.dataset.v) return;
    const v = S.policy.verified[card.dataset.stdCard] || (S.policy.verified[card.dataset.stdCard] = {});
    v[e.target.dataset.v] = e.target.type === "checkbox" ? e.target.checked : e.target.value;
    H.save();
    if (e.target.type === "checkbox") renderStandards();
  });

  function render() { renderTag(); renderGuidance(); renderStandards(); renderMatrix(); }
  render();
  document.addEventListener("hub:lang", render);
  document.addEventListener("hub:external", render);
})();
